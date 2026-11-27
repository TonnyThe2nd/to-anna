import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

/** Pilha de toasts sakura no canto da tela. */
@Component({
  selector: 'app-toast-container',
  template: `
    <div class="stack" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="t.kind" role="status">
          <span class="petal" aria-hidden="true">{{ t.kind === 'error' ? '🥀' : t.kind === 'success' ? '🌸' : '💮' }}</span>
          <div class="body">
            <strong>{{ t.title }}</strong>
            @if (t.text) {
              <p>{{ t.text }}</p>
            }
          </div>
          <button class="x" (click)="toast.dismiss(t.id)" aria-label="Fechar aviso">×</button>
        </div>
      }
    </div>
  `,
  styles: `
    @use 'tokens' as *;
    .stack {
      position: fixed;
      z-index: 1000;
      right: 16px;
      bottom: 16px;
      left: 16px;
      display: grid;
      gap: 10px;
      justify-items: end;
      pointer-events: none;
    }
    .toast {
      pointer-events: auto;
      display: flex;
      gap: 12px;
      align-items: flex-start;
      width: min(400px, 100%);
      padding: 14px 14px 14px 16px;
      border-radius: 18px;
      @include glass(0.08);
      background: rgba(26, 11, 46, 0.88);
      border-left: 3px solid $sakura;
      animation: toast-in 0.5s $ease-soft both;
    }
    .toast.error {
      border-left-color: $magenta;
    }
    .toast.success {
      border-left-color: $lilac;
    }
    .petal {
      font-size: 1.3rem;
      line-height: 1.2;
    }
    .body {
      flex: 1;
    }
    strong {
      font-family: $font-title;
      color: $sakura;
    }
    p {
      font-size: 0.88rem;
      color: var(--text-dim);
      margin-top: 2px;
    }
    .x {
      border: 0;
      background: none;
      color: var(--text-dim);
      font-size: 1.3rem;
      line-height: 1;
    }
    @keyframes toast-in {
      from {
        opacity: 0;
        transform: translateY(16px) scale(0.96);
      }
    }
  `,
})
export class ToastContainerComponent {
  protected toast = inject(ToastService);
}
