import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { TimelineService } from '../../core/services/data.services';
import { SITE } from '../../data/site-texts';
import { RevealDirective } from '../../shared/reveal.directive';

/**
 * "O que eu sinto": timeline vertical com scroll reveal.
 * A linha central roxa vai se preenchendo conforme a rolagem e uma pétala
 * desce junto, marcando o ponto de leitura.
 */
@Component({
  selector: 'app-timeline',
  imports: [RevealDirective],
  template: `
    <section class="section" id="sinto">
      <div class="section-head" appReveal>
        <span class="eyebrow">o que eu sinto</span>
        <h2>O que você desperta em mim</h2>
        <p class="lede anchor">“{{ anchor }}”</p>
      </div>

      <div class="timeline" #track [style.--progress]="progress()">
        <div class="line" aria-hidden="true">
          <div class="fill"></div>
          <span class="petal-marker">🌸</span>
          @for (i of [0, 1, 2, 3]; track i) {
            <span class="drift" [style.--d]="i"></span>
          }
        </div>

        @if (svc.loading() && !svc.moments().length) {
          @for (i of [0, 1, 2]; track i) {
            <div class="item" [class.right]="i % 2 === 1">
              <div class="card skel">
                <div class="skeleton" style="height: 22px; width: 40%"></div>
                <div class="skeleton" style="height: 14px; margin-top: 16px"></div>
                <div class="skeleton" style="height: 14px; margin-top: 8px; width: 85%"></div>
              </div>
            </div>
          }
        }

        @for (m of svc.moments(); track m.id; let odd = $odd) {
          <div class="item" [class.right]="odd" appReveal>
            <span class="dot" aria-hidden="true">{{ m.number }}</span>
            <article class="card">
              <span class="number">{{ m.number.toString().padStart(2, '0') }}</span>
              <h3>{{ m.title }}</h3>
              <p>{{ m.text }}</p>
            </article>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    @use 'tokens' as *;
    .anchor {
      color: $sakura !important;
      font-size: clamp(1.3rem, 3vw, 1.7rem) !important;
    }
    .timeline {
      position: relative;
      max-width: 1000px;
      margin: 0 auto;
      display: grid;
      gap: 34px;
      padding-left: 46px;
      @include md {
        padding-left: 0;
      }
    }
    .line {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 18px;
      width: 4px;
      border-radius: 4px;
      background: rgba(45, 27, 78, 0.9);
      @include md {
        left: 50%;
        transform: translateX(-50%);
      }
    }
    .fill {
      position: absolute;
      inset: 0 0 auto 0;
      height: calc(var(--progress, 0) * 100%);
      border-radius: inherit;
      background: linear-gradient(180deg, $lilac, $magenta, $sakura);
      box-shadow: 0 0 16px rgba(233, 30, 99, 0.6);
    }
    .petal-marker {
      position: absolute;
      left: 50%;
      top: calc(var(--progress, 0) * 100%);
      transform: translate(-50%, -50%) rotate(calc(var(--progress, 0) * 720deg));
      font-size: 1.3rem;
      filter: drop-shadow(0 0 10px rgba(255, 183, 213, 0.9));
    }
    .drift {
      position: absolute;
      left: 50%;
      top: calc(var(--progress, 0) * 100%);
      width: 8px;
      height: 10px;
      border-radius: 80% 0 80% 0;
      background: $sakura;
      opacity: 0;
      animation: drift 3.2s linear infinite;
      animation-delay: calc(var(--d) * -0.8s);
    }
    .item {
      position: relative;
      @include md {
        width: calc(50% - 40px);
        &.right {
          margin-left: auto;
        }
      }
    }
    .dot {
      position: absolute;
      top: 22px;
      left: -46px;
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      font-family: $font-title;
      font-weight: 900;
      background: $purple-900;
      border: 2px solid $sakura;
      color: $sakura;
      box-shadow: 0 0 18px rgba(255, 183, 213, 0.45);
      z-index: 1;
      @include md {
        left: auto;
        right: -60px;
      }
    }
    .item.right .dot {
      @include md {
        right: auto;
        left: -60px;
      }
    }
    .card {
      position: relative;
      padding: 26px 24px;
      border-radius: var(--radius);
      @include glass(0.05);
      transition:
        transform 0.4s $ease-soft,
        box-shadow 0.4s;
      &:hover {
        transform: translateY(-4px);
        @include glow(0.5);
      }
    }
    .number {
      position: absolute;
      right: 18px;
      top: 8px;
      font-family: $font-title;
      font-weight: 900;
      font-size: 3rem;
      color: rgba(179, 136, 255, 0.1);
    }
    h3 {
      font-size: 1.45rem;
      color: $sakura;
      margin-bottom: 10px;
    }
    p {
      font-family: $font-poetic;
      font-size: 1.2rem;
      line-height: 1.6;
      color: rgba(245, 245, 247, 0.86);
    }
    @keyframes drift {
      0% {
        opacity: 0;
        transform: translate(-50%, -30px) rotate(0);
      }
      20% {
        opacity: 0.9;
      }
      100% {
        opacity: 0;
        transform: translate(calc(-50% + 26px), 90px) rotate(260deg);
      }
    }
  `,
})
export class TimelineComponent {
  protected svc = inject(TimelineService);
  protected anchor = SITE.timelineAnchor;
  protected progress = signal(0);
  private track = viewChild.required<ElementRef<HTMLElement>>('track');

  constructor() {
    void this.svc.load();
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let ticking = false;
      // Progresso = quanto da timeline já passou pelo meio da tela
      const update = () => {
        ticking = false;
        const r = this.track().nativeElement.getBoundingClientRect();
        const mid = window.innerHeight * 0.55;
        const p = (mid - r.top) / Math.max(1, r.height);
        this.progress.set(Math.max(0, Math.min(1, p)));
      };
      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      });
    });
  }
}
