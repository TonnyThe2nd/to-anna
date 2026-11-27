import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, output, viewChild } from '@angular/core';
import { Quality } from '../../core/models';
import { IconComponent } from '../../shared/icon/icon.component';

/** Modal com o texto longo e poético de uma qualidade. Fecha com ESC, clique fora ou botão. */
@Component({
  selector: 'app-quality-modal',
  imports: [IconComponent],
  template: `
    <div class="backdrop" (click)="closed.emit()">
      <article class="modal" role="dialog" aria-modal="true" [attr.aria-labelledby]="'qm-' + quality().id" (click)="$event.stopPropagation()">
        <button type="button" class="x icon-btn" (click)="closed.emit()" aria-label="Fechar"><app-icon name="close" /></button>
        <div class="head">
          <span class="icon" aria-hidden="true">{{ quality().icon }}</span>
          <h3 [id]="'qm-' + quality().id">{{ quality().title }}</h3>
          <p class="short">{{ quality().short }}</p>
        </div>
        <div class="body">
          @for (para of quality().long; track $index) {
            <p [style.animation-delay.ms]="200 + $index * 140">{{ para }}</p>
          }
        </div>
        <footer>
          <button #closeBtn type="button" class="btn-glow" (click)="closed.emit()">fechar com carinho 🌸</button>
        </footer>
      </article>
    </div>
  `,
  styles: `
    @use 'tokens' as *;
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 900;
      display: grid;
      place-items: center;
      padding: 16px;
      background: radial-gradient(circle at 50% 40%, rgba(45, 27, 78, 0.75), rgba(10, 10, 15, 0.92));
      backdrop-filter: blur(8px);
      animation: fade 0.35s both;
    }
    .modal {
      position: relative;
      width: min(720px, 100%);
      max-height: calc(100svh - 32px);
      overflow-y: auto;
      padding: clamp(28px, 5vw, 48px);
      border-radius: 28px;
      @include glass(0.07);
      background: linear-gradient(160deg, rgba(45, 27, 78, 0.96), rgba(26, 11, 46, 0.97));
      border-color: rgba(255, 183, 213, 0.28);
      box-shadow:
        0 30px 100px rgba(0, 0, 0, 0.6),
        0 0 60px rgba(233, 30, 99, 0.18);
      animation: rise 0.55s $ease-soft both;
    }
    .x {
      position: absolute;
      right: 14px;
      top: 14px;
    }
    .head {
      text-align: center;
      display: grid;
      justify-items: center;
      gap: 10px;
      padding-bottom: 22px;
      margin-bottom: 22px;
      border-bottom: 1px solid rgba(255, 183, 213, 0.14);
    }
    .icon {
      font-size: 3rem;
      filter: drop-shadow(0 0 16px rgba(255, 183, 213, 0.6));
      animation: bob 3s ease-in-out infinite;
    }
    h3 {
      font-size: clamp(1.8rem, 5vw, 2.4rem);
      background: linear-gradient(120deg, $white, $sakura, $lilac);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .short {
      font-family: $font-poetic;
      font-style: italic;
      font-size: 1.2rem;
      color: $sakura;
      max-width: 560px;
    }
    .body {
      display: grid;
      gap: 18px;
      p {
        font-family: $font-poetic;
        font-size: clamp(1.15rem, 2.4vw, 1.32rem);
        line-height: 1.7;
        color: rgba(245, 245, 247, 0.9);
        animation: para 0.7s $ease-soft both;
      }
      p:first-child::first-letter {
        float: left;
        font-family: $font-title;
        font-size: 3.4em;
        line-height: 0.85;
        padding: 6px 10px 0 0;
        color: $sakura;
        text-shadow: 0 0 18px rgba(255, 183, 213, 0.5);
      }
    }
    footer {
      display: flex;
      justify-content: center;
      margin-top: 30px;
      .btn-glow {
        animation: pulse 2.6s ease-in-out infinite;
      }
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(40px) scale(0.95);
      }
    }
    @keyframes para {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
    }
    @keyframes bob {
      50% {
        transform: translateY(-6px);
      }
    }
    @keyframes pulse {
      50% {
        box-shadow:
          0 0 22px rgba(255, 183, 213, 0.5),
          0 0 50px rgba(233, 30, 99, 0.3);
      }
    }
  `,
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class QualityModalComponent {
  readonly quality = input.required<Quality>();
  readonly closed = output<void>();
  private closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  constructor() {
    // Trava a rolagem da página enquanto o modal está aberto e devolve o foco ao fechar
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    afterNextRender(() => this.closeBtn()?.nativeElement.focus({ preventScroll: true }));
    inject(DestroyRef).onDestroy(() => {
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    });
  }
}
