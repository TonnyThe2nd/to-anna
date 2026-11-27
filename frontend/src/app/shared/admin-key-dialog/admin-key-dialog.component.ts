import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';

/** Diálogo que pede a X-Admin-Key antes de ações protegidas. */
@Component({
  selector: 'app-admin-key-dialog',
  imports: [FormsModule],
  template: `
    @if (admin.dialogOpen()) {
      <div class="backdrop" (click)="cancel()">
        <form class="dialog glass" (click)="$event.stopPropagation()" (ngSubmit)="confirm()" role="dialog" aria-modal="true" aria-labelledby="akd-title">
          <span class="kanji" aria-hidden="true">鍵</span>
          <h3 id="akd-title">Chave do jardim</h3>
          <p>Essa ação é reservada a quem cuida deste lugar. Digite a chave de administração.</p>
          <div class="field">
            <label for="akd-input">X-Admin-Key</label>
            <input #input id="akd-input" type="password" name="key" autocomplete="off" [(ngModel)]="value" required />
          </div>
          <div class="actions">
            <button type="button" class="btn-glow ghost" (click)="cancel()">Agora não</button>
            <button type="submit" class="btn-glow" [disabled]="!value().trim()">Entrar</button>
          </div>
        </form>
      </div>
    }
  `,
  styles: `
    @use 'tokens' as *;
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 1100;
      display: grid;
      place-items: center;
      padding: 16px;
      background: rgba(10, 10, 15, 0.7);
      backdrop-filter: blur(6px);
      animation: fade 0.3s both;
    }
    .dialog {
      position: relative;
      width: min(420px, 100%);
      padding: 32px 28px 26px;
      display: grid;
      gap: 16px;
      background: rgba(26, 11, 46, 0.92);
      animation: pop 0.45s $ease-soft both;
    }
    .kanji {
      position: absolute;
      right: 20px;
      top: 8px;
      font-size: 4rem;
      font-family: $font-title;
      color: rgba(255, 183, 213, 0.08);
    }
    h3 {
      color: $sakura;
      font-size: 1.5rem;
    }
    p {
      color: var(--text-dim);
      font-size: 0.92rem;
    }
    .actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      flex-wrap: wrap;
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
    @keyframes pop {
      from {
        opacity: 0;
        transform: translateY(20px) scale(0.96);
      }
    }
  `,
  host: { '(document:keydown.escape)': 'admin.dialogOpen() && cancel()' },
})
export class AdminKeyDialogComponent {
  protected admin = inject(AdminService);
  protected value = signal('');
  private input = viewChild<ElementRef<HTMLInputElement>>('input');

  constructor() {
    // Foca o campo quando o diálogo abre
    effect(() => {
      const el = this.input();
      if (el) queueMicrotask(() => el.nativeElement.focus());
    });
  }

  confirm(): void {
    const v = this.value().trim();
    if (!v) return;
    this.admin.resolveDialog(v);
    this.value.set('');
  }

  cancel(): void {
    this.admin.resolveDialog(null);
    this.value.set('');
  }
}
