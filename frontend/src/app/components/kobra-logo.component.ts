import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'kbr-logo',
  standalone: true,
  template: `
    @switch (variant()) {
      @case ('stacked') {
        <div class="inline-flex flex-col items-center gap-2 select-none">
          <svg
            [attr.width]="markPx()"
            [attr.height]="markPx()"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <path
              fill="#FFFFFF"
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M13.5 8.5H19V7.2C19 6.54 19.54 6 20.2 6H29.2C30.19 6 31 6.81 31 7.8V9.6L27.4 11.3L31 13V14.8C31 15.79 30.19 16.6 29.2 16.6H20.2C19.54 16.6 19 16.06 19 15.4V14H14.5C13.95 14 13.5 14.45 13.5 15V19.5H8.3V13.7C8.3 10.83 10.63 8.5 13.5 8.5ZM23.2 8.2H25.4V10.4H23.2V8.2Z"
            />
            <rect x="8.3" y="22.2" width="5.2" height="7.5" rx="1.2" fill="#FFFFFF" />
            <rect x="8.3" y="32.2" width="5.2" height="7.5" rx="1.2" fill="#FFFFFF" />
            <path
              fill="#FFFFFF"
              d="M8.3 42.2H13.5V49.2C13.5 49.75 13.95 50.2 14.5 50.2H21.5V51.4H26C26.55 51.4 27 51.85 27 52.4V54.2C27 54.86 26.46 55.4 25.8 55.4H13.5C10.63 55.4 8.3 53.07 8.3 50.2V42.2Z"
            />
            <path
              fill="#10B981"
              d="M21.2 24.2L28.5 31.8L48.2 8.5H56.2L28.8 41.2L17.2 29.2L21.2 24.2Z"
            />
            <path fill="#FFFFFF" d="M33.5 40.5L39.2 33.8L56.2 55.4H45.8L33.5 40.5Z" />
          </svg>
          <span class="font-sans font-extrabold tracking-tight text-white leading-none" [class]="wordmarkClass()">
            Kobra
          </span>
        </div>
      }
      @case ('horizontal') {
        <div class="inline-flex items-center gap-2.5 select-none">
          <svg
            [attr.width]="markPx()"
            [attr.height]="markPx()"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <path
              fill="#FFFFFF"
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M13.5 8.5H19V7.2C19 6.54 19.54 6 20.2 6H29.2C30.19 6 31 6.81 31 7.8V9.6L27.4 11.3L31 13V14.8C31 15.79 30.19 16.6 29.2 16.6H20.2C19.54 16.6 19 16.06 19 15.4V14H14.5C13.95 14 13.5 14.45 13.5 15V19.5H8.3V13.7C8.3 10.83 10.63 8.5 13.5 8.5ZM23.2 8.2H25.4V10.4H23.2V8.2Z"
            />
            <rect x="8.3" y="22.2" width="5.2" height="7.5" rx="1.2" fill="#FFFFFF" />
            <rect x="8.3" y="32.2" width="5.2" height="7.5" rx="1.2" fill="#FFFFFF" />
            <path
              fill="#FFFFFF"
              d="M8.3 42.2H13.5V49.2C13.5 49.75 13.95 50.2 14.5 50.2H21.5V51.4H26C26.55 51.4 27 51.85 27 52.4V54.2C27 54.86 26.46 55.4 25.8 55.4H13.5C10.63 55.4 8.3 53.07 8.3 50.2V42.2Z"
            />
            <path
              fill="#10B981"
              d="M21.2 24.2L28.5 31.8L48.2 8.5H56.2L28.8 41.2L17.2 29.2L21.2 24.2Z"
            />
            <path fill="#FFFFFF" d="M33.5 40.5L39.2 33.8L56.2 55.4H45.8L33.5 40.5Z" />
          </svg>
          <span class="font-sans font-extrabold tracking-tight text-white leading-none" [class]="wordmarkClass()">
            Kobra
          </span>
        </div>
      }
      @case ('mono') {
        <svg
          [attr.width]="markPx()"
          [attr.height]="markPx()"
          viewBox="0 0 64 64"
          fill="none"
          aria-label="Kobra"
        >
          <path
            fill="currentColor"
            fill-rule="evenodd"
            clip-rule="evenodd"
            d="M13.5 8.5H19V7.2C19 6.54 19.54 6 20.2 6H29.2C30.19 6 31 6.81 31 7.8V9.6L27.4 11.3L31 13V14.8C31 15.79 30.19 16.6 29.2 16.6H20.2C19.54 16.6 19 16.06 19 15.4V14H14.5C13.95 14 13.5 14.45 13.5 15V19.5H8.3V13.7C8.3 10.83 10.63 8.5 13.5 8.5ZM23.2 8.2H25.4V10.4H23.2V8.2Z"
          />
          <rect x="8.3" y="22.2" width="5.2" height="7.5" rx="1.2" fill="currentColor" />
          <rect x="8.3" y="32.2" width="5.2" height="7.5" rx="1.2" fill="currentColor" />
          <path
            fill="currentColor"
            d="M8.3 42.2H13.5V49.2C13.5 49.75 13.95 50.2 14.5 50.2H21.5V51.4H26C26.55 51.4 27 51.85 27 52.4V54.2C27 54.86 26.46 55.4 25.8 55.4H13.5C10.63 55.4 8.3 53.07 8.3 50.2V42.2Z"
          />
          <path
            fill="currentColor"
            d="M21.2 24.2L28.5 31.8L48.2 8.5H56.2L28.8 41.2L17.2 29.2L21.2 24.2Z"
          />
          <path fill="currentColor" d="M33.5 40.5L39.2 33.8L56.2 55.4H45.8L33.5 40.5Z" />
        </svg>
      }
      @default {
        <svg
          [attr.width]="markPx()"
          [attr.height]="markPx()"
          viewBox="0 0 64 64"
          fill="none"
          aria-label="Kobra"
        >
          <path
            fill="#FFFFFF"
            fill-rule="evenodd"
            clip-rule="evenodd"
            d="M13.5 8.5H19V7.2C19 6.54 19.54 6 20.2 6H29.2C30.19 6 31 6.81 31 7.8V9.6L27.4 11.3L31 13V14.8C31 15.79 30.19 16.6 29.2 16.6H20.2C19.54 16.6 19 16.06 19 15.4V14H14.5C13.95 14 13.5 14.45 13.5 15V19.5H8.3V13.7C8.3 10.83 10.63 8.5 13.5 8.5ZM23.2 8.2H25.4V10.4H23.2V8.2Z"
          />
          <rect x="8.3" y="22.2" width="5.2" height="7.5" rx="1.2" fill="#FFFFFF" />
          <rect x="8.3" y="32.2" width="5.2" height="7.5" rx="1.2" fill="#FFFFFF" />
          <path
            fill="#FFFFFF"
            d="M8.3 42.2H13.5V49.2C13.5 49.75 13.95 50.2 14.5 50.2H21.5V51.4H26C26.55 51.4 27 51.85 27 52.4V54.2C27 54.86 26.46 55.4 25.8 55.4H13.5C10.63 55.4 8.3 53.07 8.3 50.2V42.2Z"
          />
          <path
            fill="#10B981"
            d="M21.2 24.2L28.5 31.8L48.2 8.5H56.2L28.8 41.2L17.2 29.2L21.2 24.2Z"
          />
          <path fill="#FFFFFF" d="M33.5 40.5L39.2 33.8L56.2 55.4H45.8L33.5 40.5Z" />
        </svg>
      }
    }
  `,
})
export class KobraLogoComponent {
  readonly variant = input<'mark' | 'horizontal' | 'stacked' | 'mono'>('horizontal');
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  readonly markPx = computed(() => {
    switch (this.size()) {
      case 'sm':
        return this.variant() === 'stacked' ? 36 : 22;
      case 'lg':
        return this.variant() === 'stacked' ? 72 : 40;
      default:
        return this.variant() === 'stacked' ? 52 : 30;
    }
  });

  readonly wordmarkClass = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'text-sm';
      case 'lg':
        return 'text-2xl';
      default:
        return 'text-lg';
    }
  });
}
