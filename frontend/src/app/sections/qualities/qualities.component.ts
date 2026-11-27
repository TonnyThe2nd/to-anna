import { Component, signal } from '@angular/core';
import { Quality } from '../../core/models';
import { QUALITIES } from '../../data/qualities';
import { RevealDirective } from '../../shared/reveal.directive';
import { QualityModalComponent } from './quality-modal.component';

/** Galeria com as 11 qualidades. Cada card abre um modal com o texto longo. */
@Component({
  selector: 'app-qualities',
  imports: [RevealDirective, QualityModalComponent],
  template: `
    <section class="section" id="qualidades">
      <div class="section-head" appReveal>
        <span class="eyebrow">do meu jeito de te ver</span>
        <h2>O que faz de você, você</h2>
        <p class="lede">Não é uma lista de elogios. É um caderno de observações — cada detalhe seu anotado com o cuidado de quem prestou atenção em você.</p>
      </div>

      <div class="grid">
        @for (q of qualities; track q.id; let i = $index) {
          <button type="button" class="card" appReveal [revealDelay]="(i % 3) * 110" (click)="open.set(q)" [attr.aria-label]="'Ler sobre ' + q.title">
            <span class="num" aria-hidden="true">{{ (i + 1).toString().padStart(2, '0') }}</span>
            <span class="icon" aria-hidden="true">{{ q.icon }}</span>
            <h3>{{ q.title }}</h3>
            <p>{{ q.short }}</p>
            <span class="more">ler com calma →</span>
          </button>
        }
      </div>
    </section>

    @if (open(); as q) {
      <app-quality-modal [quality]="q" (closed)="open.set(null)" />
    }
  `,
  styles: `
    @use 'tokens' as *;
    .grid {
      display: grid;
      gap: 18px;
      grid-template-columns: 1fr;
      @include md {
        grid-template-columns: repeat(2, 1fr);
      }
      @include lg {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    .card {
      position: relative;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 28px 24px 22px;
      border-radius: var(--radius);
      @include glass(0.05);
      overflow: hidden;
      transition:
        transform 0.45s $ease-soft,
        box-shadow 0.45s $ease-soft,
        border-color 0.45s,
        opacity 0.9s $ease-soft;

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        background: radial-gradient(400px 200px at 0% 0%, rgba(255, 183, 213, 0.14), transparent 60%);
        opacity: 0;
        transition: opacity 0.45s;
      }

      &.revealed:hover,
      &.revealed:focus-visible {
        transform: translateY(-8px);
        border-color: rgba(255, 183, 213, 0.45);
        @include glow(0.8);
        &::before {
          opacity: 1;
        }
        .icon {
          transform: scale(1.18) rotate(-8deg);
        }
        .more {
          color: $sakura;
          letter-spacing: 0.12em;
        }
      }
    }
    .num {
      position: absolute;
      right: 20px;
      top: 14px;
      font-family: $font-title;
      font-weight: 900;
      font-size: 2.6rem;
      color: rgba(255, 183, 213, 0.07);
    }
    .icon {
      font-size: 2.1rem;
      width: 58px;
      height: 58px;
      display: grid;
      place-items: center;
      border-radius: 18px;
      background: linear-gradient(135deg, rgba(233, 30, 99, 0.22), rgba(179, 136, 255, 0.18));
      border: 1px solid rgba(255, 183, 213, 0.2);
      transition: transform 0.5s $ease-soft;
      animation: breathe 4s ease-in-out infinite;
    }
    h3 {
      font-size: 1.3rem;
      color: $white;
    }
    p {
      font-family: $font-poetic;
      font-style: italic;
      font-size: 1.12rem;
      line-height: 1.5;
      color: var(--text-dim);
      flex: 1;
    }
    .more {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(255, 183, 213, 0.6);
      transition:
        color 0.3s,
        letter-spacing 0.3s;
    }
    @keyframes breathe {
      50% {
        box-shadow: 0 0 22px rgba(255, 183, 213, 0.25);
      }
    }
  `,
})
export class QualitiesComponent {
  protected qualities = QUALITIES;
  protected open = signal<Quality | null>(null);
}
