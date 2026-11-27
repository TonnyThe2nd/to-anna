import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { QuoteService } from '../../core/services/data.services';
import { RevealDirective } from '../../shared/reveal.directive';

const ROTATE_MS = 12000;

/** Frases rotativas vindas de data/quotes.json — troca a cada ~12s com fade + zoom. */
@Component({
  selector: 'app-quotes',
  imports: [RevealDirective],
  template: `
    <section class="section" id="frases">
      <div class="stage glass" appReveal (mouseenter)="paused.set(true)" (mouseleave)="paused.set(false)">
        <span class="mark open" aria-hidden="true">“</span>
        <span class="mark close" aria-hidden="true">”</span>

        @if (current(); as q) {
          <!-- O @for com track pela key recria o nó e reinicia a animação a cada troca -->
          @for (k of [key()]; track k) {
            <blockquote class="quote" aria-live="polite">{{ q.text }}</blockquote>
          }
        } @else {
          <div class="skeleton" style="height: 28px; width: 80%; margin: 0 auto"></div>
          <div class="skeleton" style="height: 28px; width: 60%; margin: 14px auto 0"></div>
        }

        <div class="dots" role="tablist" aria-label="Escolher frase">
          @for (q of svc.quotes(); track q.id; let i = $index) {
            <button type="button" role="tab" [class.on]="i === index()" [attr.aria-selected]="i === index()" [attr.aria-label]="'Frase ' + (i + 1)" (click)="go(i)"></button>
          }
        </div>
        <div class="timer" [class.paused]="paused()" aria-hidden="true">
          @for (k of [key()]; track k) {
            <span [style.animation-duration.ms]="rotateMs"></span>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    @use 'tokens' as *;
    .stage {
      position: relative;
      max-width: 900px;
      margin: 0 auto;
      padding: clamp(56px, 9vw, 90px) clamp(26px, 7vw, 80px) 40px;
      text-align: center;
      overflow: hidden;
      background:
        radial-gradient(600px 300px at 50% 0%, rgba(233, 30, 99, 0.16), transparent 70%),
        linear-gradient(160deg, rgba(45, 27, 78, 0.65), rgba(26, 11, 46, 0.65));
    }
    .mark {
      position: absolute;
      font-family: $font-poetic;
      font-size: clamp(8rem, 20vw, 13rem);
      line-height: 1;
      background: linear-gradient(135deg, $sakura, $magenta);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      opacity: 0.55;
      filter: drop-shadow(0 0 22px rgba(233, 30, 99, 0.45));
      &.open {
        left: 14px;
        top: -18px;
      }
      &.close {
        right: 14px;
        bottom: -90px;
      }
    }
    .quote {
      margin: 0;
      min-height: 4.4em;
      display: grid;
      place-items: center;
      font-family: $font-poetic;
      font-style: italic;
      font-weight: 500;
      font-size: clamp(1.45rem, 3.8vw, 2.25rem);
      line-height: 1.4;
      color: $white;
      text-shadow: 0 0 30px rgba(255, 183, 213, 0.25);
      animation: quote-in 1.1s $ease-soft both;
    }
    .dots {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-top: 30px;
      flex-wrap: wrap;
      button {
        width: 9px;
        height: 9px;
        padding: 0;
        border-radius: 50%;
        border: 0;
        background: rgba(255, 183, 213, 0.25);
        transition:
          width 0.4s $ease-soft,
          background 0.3s;
        &.on {
          width: 28px;
          border-radius: 6px;
          background: $sakura;
          box-shadow: 0 0 10px $sakura;
        }
      }
    }
    .timer {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      span {
        display: block;
        height: 100%;
        background: linear-gradient(90deg, $magenta, $sakura);
        transform-origin: left;
        animation: timer linear both;
      }
      &.paused span {
        animation-play-state: paused;
      }
    }
    @keyframes quote-in {
      from {
        opacity: 0;
        transform: scale(0.94);
        filter: blur(6px);
      }
      to {
        opacity: 1;
        transform: scale(1.02);
        filter: none;
      }
    }
    @keyframes timer {
      from {
        transform: scaleX(0);
      }
      to {
        transform: scaleX(1);
      }
    }
  `,
})
export class QuotesComponent {
  protected svc = inject(QuoteService);
  protected rotateMs = ROTATE_MS;
  protected index = signal(0);
  protected key = signal(0);
  protected paused = signal(false);
  protected current = computed(() => this.svc.quotes()[this.index()] ?? null);

  private elapsed = 0;

  constructor() {
    void this.svc.load();
    // Relógio de 250ms que respeita a pausa no hover
    const id = setInterval(() => {
      if (this.paused() || this.svc.quotes().length < 2 || document.hidden) return;
      this.elapsed += 250;
      if (this.elapsed >= ROTATE_MS) this.go(this.index() + 1);
    }, 250);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  go(i: number): void {
    const n = this.svc.quotes().length;
    if (!n) return;
    this.index.set(((i % n) + n) % n);
    this.key.update((k) => k + 1);
    this.elapsed = 0;
  }
}
