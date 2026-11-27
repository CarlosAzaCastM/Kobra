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
              d="M32 7L41 12L38.2 19.5L32 22L25.8 19.5L23 12L32 7ZM26.4 13L30.2 14.8L27.4 16L26.4 13ZM37.6 13L36.6 16L33.8 14.8L37.6 13Z"
            />
            <path
              fill="#FFFFFF"
              d="M21.5 13.5L11.5 19.5L13.5 36.5L25.5 49L28.5 44.2L19 34.2L17.6 22.4L23.8 18L21.5 13.5Z"
            />
            <path
              fill="#FFFFFF"
              d="M42.5 13.5L52.5 19.5L50.5 36.5L38.5 49L35.5 44.2L45 34.2L46.4 22.4L40.2 18L42.5 13.5Z"
            />
            <path fill="#FFFFFF" d="M27.5 46.5L32 55.5L36.5 46.5L32 49L27.5 46.5Z" />
            <path
              fill="#FFFFFF"
              d="M21 51.5C21 51.5 24.5 57 32 57C39.5 57 43 51.5 43 51.5L39.8 49.6C39.8 49.6 37.2 53.2 32 53.2C26.8 53.2 24.2 49.6 24.2 49.6L21 51.5Z"
            />
            <path
              d="M9 30.5H26.5L31 35L41.5 23.5"
              stroke="#10B981"
              stroke-width="4.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path d="M46 30.5H55" stroke="#10B981" stroke-width="4.4" stroke-linecap="round" />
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
              d="M32 7L41 12L38.2 19.5L32 22L25.8 19.5L23 12L32 7ZM26.4 13L30.2 14.8L27.4 16L26.4 13ZM37.6 13L36.6 16L33.8 14.8L37.6 13Z"
            />
            <path
              fill="#FFFFFF"
              d="M21.5 13.5L11.5 19.5L13.5 36.5L25.5 49L28.5 44.2L19 34.2L17.6 22.4L23.8 18L21.5 13.5Z"
            />
            <path
              fill="#FFFFFF"
              d="M42.5 13.5L52.5 19.5L50.5 36.5L38.5 49L35.5 44.2L45 34.2L46.4 22.4L40.2 18L42.5 13.5Z"
            />
            <path fill="#FFFFFF" d="M27.5 46.5L32 55.5L36.5 46.5L32 49L27.5 46.5Z" />
            <path
              fill="#FFFFFF"
              d="M21 51.5C21 51.5 24.5 57 32 57C39.5 57 43 51.5 43 51.5L39.8 49.6C39.8 49.6 37.2 53.2 32 53.2C26.8 53.2 24.2 49.6 24.2 49.6L21 51.5Z"
            />
            <path
              d="M9 30.5H26.5L31 35L41.5 23.5"
              stroke="#10B981"
              stroke-width="4.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path d="M46 30.5H55" stroke="#10B981" stroke-width="4.4" stroke-linecap="round" />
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
            d="M32 7L41 12L38.2 19.5L32 22L25.8 19.5L23 12L32 7ZM26.4 13L30.2 14.8L27.4 16L26.4 13ZM37.6 13L36.6 16L33.8 14.8L37.6 13Z"
          />
          <path
            fill="currentColor"
            d="M21.5 13.5L11.5 19.5L13.5 36.5L25.5 49L28.5 44.2L19 34.2L17.6 22.4L23.8 18L21.5 13.5Z"
          />
          <path
            fill="currentColor"
            d="M42.5 13.5L52.5 19.5L50.5 36.5L38.5 49L35.5 44.2L45 34.2L46.4 22.4L40.2 18L42.5 13.5Z"
          />
          <path fill="currentColor" d="M27.5 46.5L32 55.5L36.5 46.5L32 49L27.5 46.5Z" />
          <path
            fill="currentColor"
            d="M21 51.5C21 51.5 24.5 57 32 57C39.5 57 43 51.5 43 51.5L39.8 49.6C39.8 49.6 37.2 53.2 32 53.2C26.8 53.2 24.2 49.6 24.2 49.6L21 51.5Z"
          />
          <path
            d="M9 30.5H26.5L31 35L41.5 23.5"
            stroke="currentColor"
            stroke-width="4.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M46 30.5H55" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" />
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
            d="M32 7L41 12L38.2 19.5L32 22L25.8 19.5L23 12L32 7ZM26.4 13L30.2 14.8L27.4 16L26.4 13ZM37.6 13L36.6 16L33.8 14.8L37.6 13Z"
          />
          <path
            fill="#FFFFFF"
            d="M21.5 13.5L11.5 19.5L13.5 36.5L25.5 49L28.5 44.2L19 34.2L17.6 22.4L23.8 18L21.5 13.5Z"
          />
          <path
            fill="#FFFFFF"
            d="M42.5 13.5L52.5 19.5L50.5 36.5L38.5 49L35.5 44.2L45 34.2L46.4 22.4L40.2 18L42.5 13.5Z"
          />
          <path fill="#FFFFFF" d="M27.5 46.5L32 55.5L36.5 46.5L32 49L27.5 46.5Z" />
          <path
            fill="#FFFFFF"
            d="M21 51.5C21 51.5 24.5 57 32 57C39.5 57 43 51.5 43 51.5L39.8 49.6C39.8 49.6 37.2 53.2 32 53.2C26.8 53.2 24.2 49.6 24.2 49.6L21 51.5Z"
          />
          <path
            d="M9 30.5H26.5L31 35L41.5 23.5"
            stroke="#10B981"
            stroke-width="4.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M46 30.5H55" stroke="#10B981" stroke-width="4.4" stroke-linecap="round" />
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
