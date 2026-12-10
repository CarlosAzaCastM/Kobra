<p align="center">
  <img src="frontend/public/brand/kobra-app-icon.svg" alt="Kobra" width="120" />
</p>

<h1 align="center">Kobra</h1>

<p align="center">
  <strong>CRM operativo de cobranza automatizada y reactivación instantánea de accesos vía CoDi® (0% comisión) para negocios de membresías.</strong>
</p>

<p align="center">
  Hackatón México 2026 · Equipo <strong>Aguascracks</strong>
</p>

---

## Demo en Producción (24/7)

- **Aplicación principal (Landing y flujo en vivo):** [https://kobra-production-d1c54b09.up.railway.app/](https://kobra-production-d1c54b09.up.railway.app/)
- **Resumen general (KPIs y pagos recibidos):** [https://kobra-production-d1c54b09.up.railway.app/dashboard](https://kobra-production-d1c54b09.up.railway.app/dashboard)
- **Gestión de clientes y cobros:** [https://kobra-production-d1c54b09.up.railway.app/clientes](https://kobra-production-d1c54b09.up.railway.app/clientes)
- **Pase móvil de miembro ($1.00 MXN):** [https://kobra-production-d1c54b09.up.railway.app/mi-acceso/kbr-sofia-demo01](https://kobra-production-d1c54b09.up.railway.app/mi-acceso/kbr-sofia-demo01)
- **Bitácora criptográfica de webhooks:** [https://kobra-production-d1c54b09.up.railway.app/bitacora](https://kobra-production-d1c54b09.up.railway.app/bitacora)

---

## Problema y Solución

Los negocios basados en suscripciones (gimnasios, academias, coworkings y consultorios) pierden horas validando capturas de transferencia por WhatsApp y sufren fugas de ingreso porque el cobro está desconectado del control de acceso.

**Kobra** cierra ese ciclo en una sola plataforma:
1. **Acoplamiento Cobro-Acceso:** Si la `fecha_corte` vence sin pago conciliado, el miembro pasa a `Vencido` y su credencial móvil muestra `ACCESO BLOQUEADO`.
2. **Emisión de cobro CoDi® en un clic:** El backend solicita un código QR oficial de Banxico mediante la **API de pey** (`POST https://api.pey.mx/codi/qr`) y lo proyecta de inmediato en el pase del cliente.
3. **Conciliación criptográfica sin confianza en el frontend:** Ningún acceso se habilita desde el navegador. Únicamente el webhook firmado (`POST /api/webhooks/pey`) —verificado sobre el cuerpo crudo con **Standard Webhooks (HMAC-SHA256)** e idempotencia por `transactionId` y `codiQrId`— marca el pago como `Pagado`, suma 30 días de vigencia y registra el folio real de rastreo de Banxico.
4. **Reactivación en tiempo real:** Mediante **Server-Sent Events (SSE)**, el pase móvil cambia automáticamente de rojo (`ACCESO BLOQUEADO`) a verde (`ACCESO ACTIVO`) en menos de un segundo sin recargar la página.

---

## Guía de Prueba para Evaluadores (Flujo Real de $1.00 MXN)

La demostración opera en **producción real** contra `https://api.pey.mx` y se puede repetir cuantas veces se desee:

1. Abre [https://kobra-production-d1c54b09.up.railway.app/](https://kobra-production-d1c54b09.up.railway.app/).
2. En el panel **Vista de recepción** (miembro precargado **Sofía Ramírez · $1.00 MXN**):
   - Haz clic en **1. Marcar membresía vencida** (el pase móvil a la derecha cambia de inmediato a rojo `ACCESO BLOQUEADO`).
   - Haz clic en **2. Generar código QR CoDi®** (se emite un código QR oficial de Banxico válido por 30 minutos).
3. Opcionalmente abre el pase en pantalla completa o celular en `/mi-acceso/kbr-sofia-demo01` *(si el código anterior expiró, la misma pantalla incluye el botón **Generar código QR CoDi®** y **Guardar imagen QR** en PNG para leer desde galería bancaria)*.
4. Desde cualquier app bancaria mexicana (BBVA, Banorte, Santander, Citibanamex, HSBC, etc.), entra a **CoDi® → Pagar con QR**, escanea el código y autoriza **$1.00 MXN** ($0.00 comisión).
5. En segundos observarás:
   - El pase cambia automáticamente a verde **`ACCESO ACTIVO`** con el QR de entrada, vigencia extendida +30 días y el **Folio bancario** de Banxico.
   - En [`/dashboard`](https://kobra-production-d1c54b09.up.railway.app/dashboard) se actualizan los KPIs, el total cobrado ($0 comisión) y la actividad reciente.
   - En [`/bitacora`](https://kobra-production-d1c54b09.up.railway.app/bitacora) queda auditado el evento `codi.qr.payment_received` con firma **`Válida`**, **`HTTP 200`**, encabezados y payload JSON inspeccionable.

---

## Stack Tecnológico y Arquitectura

- **Backend (`backend/`):** Python 3.12 · FastAPI · SQLAlchemy 2.0 · PostgreSQL (con fallback SQLite para pruebas locales) · `httpx` · `standardwebhooks` · Server-Sent Events (SSE).
- **Frontend (`frontend/`):** Angular 19 (standalone components + Signals) · Tailwind CSS · identidad vectorial SVG modular.
- **Integración Financiera (`api.pey.mx`):**
  - `POST https://api.pey.mx/codi/qr` para generar códigos QR CoDi® en producción.
  - `POST /api/webhooks/pey` para recibir y validar eventos `codi.qr.payment_received` con firma Standard Webhooks (`webhook-id`, `webhook-timestamp`, `webhook-signature`), rechazando firmas inválidas con `HTTP 401` y registrando cada intento en `webhook_logs`.
- **Despliegue Unificado (`Railway`):** Contenedor Docker (`backend/Dockerfile`) que sirve tanto la API REST/SSE (`/api/*`) como el bundle de producción de Angular (`backend/static/`) bajo un único dominio HTTPS con PostgreSQL administrado.

---

## Vistas del MVP

| Ruta | Descripción |
| :--- | :--- |
| `/` | Presentación del producto, vista interactiva de recepción + pase móvil con cobros CoDi® reales y evidencia del último pago verificado. |
| `/dashboard` | Resumen general con KPIs (`Clientes activos`, `Vencidos / Por cobrar`, `Total cobrado · $0 comisión CoDi`), pagos recibidos y actividad reciente. |
| `/clientes` | Buscador, filtros por estatus, enlace copiable al pase móvil, acción **Marcar vencido** y **Cobrar CoDi** con modal QR oficial. |
| `/mi-acceso/:token` | Credencial digital mobile-first con guía de pago CoDi®, botón **Guardar imagen QR (PNG)**, auto-renovación de QR vencido y desbloqueo automático al confirmarse el pago vía webhook. |
| `/bitacora` | Auditoría técnica de cada notificación bancaria recibida (`Válida` / `Inválida`, código HTTP e inspector de encabezados y payload JSON). |

---

## Arranque Rápido en Local

### Requisitos previos
- **Python 3.12+**
- **Node.js 20+** y **npm**
- Base de datos **PostgreSQL** (opcional en local; si no se define `DATABASE_URL`, utiliza SQLite automáticamente)

### 1. Clonar el repositorio
```bash
git clone https://github.com/CarlosAzaCastM/Kobra.git
cd Kobra
```

### 2. Configurar y levantar el Backend (`FastAPI`)
1. Crea `backend/.env` a partir de `backend/.env.example`:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
   Variables requeridas para operar con cobros reales:
   ```env
   DATABASE_URL=postgresql://usuario:password@host:5432/kobra
   PEY_API_URL=https://api.pey.mx
   PEY_API_KEY=sk_live_...
   PEY_WEBHOOK_SECRET=whsec_...
   FRONTEND_URL=http://localhost:4200
   ```
   > **Seguridad:** `backend/.env` está protegido en `.gitignore` y nunca debe subirse al repositorio.

2. Instala dependencias y levanta el servidor:
   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   Healthcheck en `http://localhost:8000/api/health` y documentación OpenAPI en `http://localhost:8000/docs`.

### 3. Levantar el Frontend (`Angular`)
En una segunda terminal:
```powershell
cd frontend
npm install
npm start
```
Abre **`http://localhost:4200`**.

---

## Pruebas

### Pruebas unitarias de seguridad criptográfica, idempotencia y SSE (Backend)
```powershell
cd backend
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```
Valida rechazo `HTTP 401` ante firmas alteradas, conciliación `HTTP 200` con firma Standard Webhooks válida, idempotencia ante reintentos duplicados, registro en `actividad_crm` y suscripción/publicación SSE.

### Compilar Frontend para producción
```powershell
cd frontend
npm run build
```

---

## Identidad Visual

La arquitectura modular del logotipo vectorial (isotipo, versiones horizontal/vertical para tema claro y oscuro, icono móvil/escritorio y favicon), la tipografía (`Plus Jakarta Sans` y `JetBrains Mono`) y la paleta cromática oficial están documentadas en [`BRAND.md`](BRAND.md).
