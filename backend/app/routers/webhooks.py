from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Cliente, Cobro, WebhookLog
from app.schemas import WebhookLogOut
from app.services.pey_service import pey_service
from app.services.sse_manager import sse_broker

router = APIRouter(prefix="/api", tags=["Webhooks y Bitácora"])


def _sanitize_headers(headers: dict[str, str]) -> dict[str, str]:
    allowed = (
        "webhook-id",
        "webhook-timestamp",
        "webhook-signature",
        "content-type",
        "user-agent",
    )
    return {k.lower(): v for k, v in headers.items() if k.lower() in allowed}


def _extract_decimal(value: Any) -> Decimal | None:
    if value is None:
        return None
    try:
        return Decimal(str(value)).quantize(Decimal("0.01"))
    except Exception:
        return None


def _find_matching_charge(db: Session, payload: dict[str, Any]) -> tuple[Cobro | None, Cliente | None]:
    codi_qr_id = payload.get("codiQrId") or payload.get("idc")
    num_ref = payload.get("numRef")
    metadata = payload.get("metadata") if isinstance(payload.get("metadata"), dict) else {}
    ext_meta = (
        metadata.get("externalMetadata")
        if isinstance(metadata.get("externalMetadata"), dict)
        else {}
    )

    cobro: Cobro | None = None

    if codi_qr_id:
        cobro = db.scalar(
            select(Cobro)
            .where(Cobro.pey_codi_qr_id == str(codi_qr_id))
            .order_by(desc(Cobro.created_at))
            .limit(1)
        )

    if not cobro and ext_meta.get("chargeId"):
        try:
            cobro = db.get(Cobro, int(ext_meta["chargeId"]))
        except (ValueError, TypeError):
            pass

    if not cobro and num_ref:
        cobro = db.scalar(
            select(Cobro)
            .where(Cobro.num_ref == str(num_ref))
            .order_by(desc(Cobro.created_at))
            .limit(1)
        )

    if not cobro and ext_meta.get("clientId"):
        try:
            cid = int(ext_meta["clientId"])
            cobro = db.scalar(
                select(Cobro)
                .where(Cobro.cliente_id == cid, Cobro.estatus == "Pendiente")
                .order_by(desc(Cobro.created_at))
                .limit(1)
            )
            if not cobro:
                cliente = db.get(Cliente, cid)
                return None, cliente
        except (ValueError, TypeError):
            pass

    if not cobro and ext_meta.get("accessToken"):
        cliente = db.scalar(
            select(Cliente).where(Cliente.access_token == str(ext_meta["accessToken"]))
        )
        if cliente:
            cobro = db.scalar(
                select(Cobro)
                .where(Cobro.cliente_id == cliente.id, Cobro.estatus == "Pendiente")
                .order_by(desc(Cobro.created_at))
                .limit(1)
            )
            return cobro, cliente

    if cobro:
        return cobro, db.get(Cliente, cobro.cliente_id)

    return None, None


@router.post("/webhooks/pey")
async def receive_pey_webhook(
    request: Request, db: Session = Depends(get_db)
) -> dict[str, Any]:
    raw_body = await request.body()
    headers = dict(request.headers)
    sanitized_headers = _sanitize_headers(headers)
    webhook_id = sanitized_headers.get("webhook-id")

    try:
        parsed_payload: dict[str, Any] = json.loads(raw_body.decode("utf-8"))
        if not isinstance(parsed_payload, dict):
            parsed_payload = {"raw": parsed_payload}
    except Exception:
        parsed_payload = {"raw": raw_body.decode("utf-8", errors="replace")}

    metadata = (
        parsed_payload.get("metadata")
        if isinstance(parsed_payload.get("metadata"), dict)
        else {}
    )
    event_type = parsed_payload.get("type")
    amount = _extract_decimal(parsed_payload.get("amount"))
    folio_rastreo = (
        metadata.get("trackingKey")
        or parsed_payload.get("trackingKey")
        or parsed_payload.get("transactionId")
        or parsed_payload.get("codiQrId")
    )
    transaction_id = parsed_payload.get("transactionId")

    # 1. Mandatory cryptographic Standard Webhooks signature verification
    is_valid, verify_error = pey_service.verify_webhook_signature(raw_body, headers)

    if not is_valid:
        log_entry = WebhookLog(
            webhook_id=webhook_id,
            event_type=str(event_type) if event_type else None,
            monto=amount,
            folio_rastreo=str(folio_rastreo) if folio_rastreo else None,
            firma_valida=False,
            http_status=status.HTTP_401_UNAUTHORIZED,
            error_detail=(verify_error or "Firma inválida")[:255],
            headers_json=sanitized_headers,
            payload_json=parsed_payload,
        )
        db.add(log_entry)
        db.commit()
        db.refresh(log_entry)

        sse_broker.publish(
            "webhook_recibido",
            {
                "log_id": log_entry.id,
                "firma_valida": False,
                "http_status": 401,
                "event_type": log_entry.event_type,
                "cliente_nombre": "Solicitud no autorizada",
                "monto": str(amount) if amount is not None else None,
                "folio_rastreo": log_entry.folio_rastreo,
                "created_at": log_entry.created_at.isoformat(),
            },
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=verify_error or "Firma criptográfica de webhook inválida",
        )

    # 2. Idempotency check (avoid double-processing retried webhooks)
    if transaction_id:
        already_paid = db.scalar(
            select(Cobro).where(Cobro.pey_transaction_id == str(transaction_id))
        )
        if already_paid:
            cliente = db.get(Cliente, already_paid.cliente_id)
            log_entry = WebhookLog(
                webhook_id=webhook_id,
                event_type=str(event_type) if event_type else "codi.qr.payment_received",
                cliente_id=cliente.id if cliente else None,
                cliente_nombre=cliente.nombre if cliente else None,
                cobro_id=already_paid.id,
                monto=amount or already_paid.monto,
                folio_rastreo=str(folio_rastreo or already_paid.folio_rastreo or ""),
                firma_valida=True,
                http_status=status.HTTP_200_OK,
                error_detail="Evento duplicado ignorado por idempotencia",
                headers_json=sanitized_headers,
                payload_json=parsed_payload,
            )
            db.add(log_entry)
            db.commit()
            return {"status": "already_processed", "transactionId": transaction_id}

    # 3. Reconcile payment & reactivate member pass (ONLY here via verified webhook!)
    cobro, cliente = _find_matching_charge(db, parsed_payload)
    paid_timestamp = parsed_payload.get("datePaid")
    if isinstance(paid_timestamp, (int, float)):
        paid_at = datetime.fromtimestamp(paid_timestamp, tz=timezone.utc)
    else:
        paid_at = datetime.now(timezone.utc)

    is_payment_event = event_type in (
        "codi.qr.payment_received",
        "codi.pn.payment_received",
        None,
    )

    if is_payment_event and cliente:
        if cobro:
            cobro.estatus = "Pagado"
            cobro.paid_at = paid_at
            cobro.folio_rastreo = str(folio_rastreo) if folio_rastreo else cobro.num_ref
            if transaction_id:
                cobro.pey_transaction_id = str(transaction_id)
            if amount is not None:
                cobro.monto = amount
        else:
            cobro = Cobro(
                cliente_id=cliente.id,
                monto=amount or cliente.monto,
                concepto=str(parsed_payload.get("concept") or f"Pago CoDi {cliente.plan_servicio}")[:200],
                estatus="Pagado",
                pey_codi_qr_id=str(parsed_payload.get("codiQrId")) if parsed_payload.get("codiQrId") else None,
                pey_transaction_id=str(transaction_id) if transaction_id else None,
                num_ref=str(parsed_payload.get("numRef")) if parsed_payload.get("numRef") else None,
                folio_rastreo=str(folio_rastreo) if folio_rastreo else None,
                paid_at=paid_at,
            )
            db.add(cobro)
            db.flush()

        # Reactivate access immediately for 30 days
        cliente.estatus = "Activo"
        cliente.fecha_corte = date.today() + timedelta(days=30)

    log_entry = WebhookLog(
        webhook_id=webhook_id,
        event_type=str(event_type or "codi.qr.payment_received"),
        cliente_id=cliente.id if cliente else None,
        cliente_nombre=cliente.nombre if cliente else "Cobro sin cliente asociado",
        cobro_id=cobro.id if cobro else None,
        monto=amount or (cobro.monto if cobro else None),
        folio_rastreo=str(folio_rastreo) if folio_rastreo else None,
        firma_valida=True,
        http_status=status.HTTP_200_OK,
        headers_json=sanitized_headers,
        payload_json=parsed_payload,
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)

    # 4. Broadcast instant real-time SSE event (< 1s to Dashboard + Mobile Pass + Bitácora)
    if is_payment_event and cliente:
        sse_broker.publish(
            "pago_conciliado",
            {
                "log_id": log_entry.id,
                "cliente_id": cliente.id,
                "cliente_nombre": cliente.nombre,
                "access_token": cliente.access_token,
                "estatus": cliente.estatus,
                "fecha_corte": cliente.fecha_corte.isoformat(),
                "monto": str(log_entry.monto or cliente.monto),
                "folio_rastreo": log_entry.folio_rastreo,
                "webhook_verificado": True,
                "event_type": log_entry.event_type,
                "paid_at": paid_at.isoformat(),
            },
            token=cliente.access_token,
        )
    else:
        sse_broker.publish(
            "webhook_recibido",
            {
                "log_id": log_entry.id,
                "firma_valida": True,
                "http_status": 200,
                "event_type": log_entry.event_type,
                "cliente_nombre": log_entry.cliente_nombre,
                "monto": str(log_entry.monto) if log_entry.monto is not None else None,
                "folio_rastreo": log_entry.folio_rastreo,
                "created_at": log_entry.created_at.isoformat(),
            },
        )

    return {
        "status": "ok",
        "conciliado": bool(is_payment_event and cliente),
        "cliente_id": cliente.id if cliente else None,
        "folio_rastreo": log_entry.folio_rastreo,
    }


@router.get("/bitacora", response_model=list[WebhookLogOut])
def get_bitacora(db: Session = Depends(get_db)) -> list[WebhookLogOut]:
    logs = db.scalars(
        select(WebhookLog).order_by(desc(WebhookLog.created_at)).limit(100)
    ).all()
    return [WebhookLogOut.model_validate(item) for item in logs]
