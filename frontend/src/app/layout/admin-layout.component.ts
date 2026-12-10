import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { RealtimeService } from '../services/realtime.service';

@Component({
  selector: 'kbr-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent implements OnInit {
  readonly realtime = inject(RealtimeService);

  ngOnInit(): void {
    this.realtime.connectGlobal();
  }
}
