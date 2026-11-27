import { Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Goal } from '../../core/models';
import { AdminService } from '../../core/services/admin.service';
import { GoalService, StatsService } from '../../core/services/data.services';
import { ToastService } from '../../core/services/toast.service';
import { RevealDirective } from '../../shared/reveal.directive';

/**
 * Contador "Dias que você me inspira" (vindo de /api/stats, com animação de contagem)
 * + checklist de metas (marcar exige a X-Admin-Key — pedida num diálogo).
 */
@Component({
  selector: 'app-goals',
  imports: [RevealDirective, DatePipe],
  template: `
    <section class="section" id="metas">
      <div class="section-head" appReveal>
        <span class="eyebrow">contador & metas</span>
        <h2>Dias que você me inspira</h2>
        <p class="lede">Contados um a um — não como quem espera, mas como quem aproveita.</p>
      </div>

      <div class="layout">
        <div class="counter glass" appReveal>
          @if (stats.stats(); as s) {
            <span class="days">{{ display() }}</span>
            <span class="label">dias de inspiração</span>
            <span class="since">desde {{ s.since_date | date: 'dd/MM/yyyy' }}</span>
            <div class="mini">
              <div><strong>{{ s.total_goals_done }}</strong><span>metas cumpridas</span></div>
              <div><strong>{{ s.total_tracks }}</strong><span>músicas</span></div>
              <div><strong>{{ s.total_messages }}</strong><span>recados</span></div>
            </div>
          } @else {
            <div class="skeleton" style="width: 60%; height: 90px; margin: 0 auto"></div>
            <div class="skeleton" style="width: 40%; height: 16px; margin: 18px auto 0"></div>
          }
        </div>

        <div class="goals" appReveal [revealDelay]="120">
          <div class="progress-head">
            <h3>Metas que eu carrego</h3>
            <span>{{ doneCount() }}/{{ goals.goals().length }}</span>
          </div>
          <div class="bar" aria-hidden="true"><div class="bar-fill" [style.width.%]="percent()"></div></div>

          @if (goals.loading() && !goals.goals().length) {
            @for (i of [0, 1, 2, 3]; track i) {
              <div class="skeleton" style="height: 74px; margin-top: 12px"></div>
            }
          }

          <ul>
            @for (g of goals.goals(); track g.id) {
              <li [class.done]="g.done">
                <label>
                  <input type="checkbox" [checked]="g.done" (click)="$event.preventDefault(); toggle(g)" />
                  <span class="check" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  </span>
                  <span class="text">
                    <strong>{{ g.title }}</strong>
                    @if (g.description) {
                      <small>{{ g.description }}</small>
                    }
                  </span>
                </label>
              </li>
            }
          </ul>
          <p class="note">Marcar uma meta exige a chave de quem cuida do jardim 🔑</p>
        </div>
      </div>
    </section>
  `,
  styles: `
    @use 'tokens' as *;
    .layout {
      display: grid;
      gap: 24px;
      @include lg {
        grid-template-columns: 0.85fr 1.15fr;
        align-items: start;
      }
    }
    .counter {
      text-align: center;
      padding: 44px 24px;
      display: grid;
      gap: 6px;
      position: relative;
      overflow: hidden;
      &::before {
        content: '花';
        position: absolute;
        font-family: $font-title;
        font-size: 16rem;
        line-height: 1;
        right: -30px;
        bottom: -50px;
        color: rgba(255, 183, 213, 0.04);
      }
    }
    .days {
      font-family: $font-title;
      font-weight: 900;
      font-size: clamp(4.5rem, 16vw, 7.5rem);
      line-height: 1;
      background: linear-gradient(135deg, $white, $sakura 40%, $magenta);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      filter: drop-shadow(0 0 28px rgba(233, 30, 99, 0.35));
      font-variant-numeric: tabular-nums;
    }
    .label {
      font-family: $font-poetic;
      font-style: italic;
      font-size: 1.5rem;
      color: $sakura;
    }
    .since {
      font-size: 0.85rem;
      color: var(--text-dim);
      letter-spacing: 0.1em;
    }
    .mini {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 26px;
      div {
        display: grid;
        padding: 12px 6px;
        border-radius: 14px;
        background: rgba(10, 10, 15, 0.35);
      }
      strong {
        font-family: $font-title;
        font-size: 1.5rem;
        color: $white;
      }
      span {
        font-size: 0.72rem;
        color: var(--text-dim);
      }
    }
    .goals {
      padding: 28px 22px;
      border-radius: var(--radius);
      @include glass(0.04);
    }
    .progress-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      h3 {
        font-size: 1.3rem;
      }
      span {
        font-family: $font-title;
        color: $sakura;
      }
    }
    .bar {
      height: 6px;
      border-radius: 6px;
      background: rgba(45, 27, 78, 0.9);
      margin: 14px 0 8px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: linear-gradient(90deg, $lilac, $magenta, $sakura);
      box-shadow: 0 0 12px $magenta;
      transition: width 0.8s $ease-soft;
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 10px;
    }
    li label {
      display: flex;
      gap: 14px;
      align-items: flex-start;
      padding: 16px;
      border-radius: 16px;
      border: 1px solid rgba(255, 183, 213, 0.1);
      background: rgba(10, 10, 15, 0.3);
      transition:
        border-color 0.3s,
        background 0.3s;
      &:hover {
        border-color: rgba(255, 183, 213, 0.35);
      }
    }
    input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
    }
    input:focus-visible + .check {
      outline: 2px solid $sakura;
      outline-offset: 3px;
    }
    .check {
      flex: none;
      width: 28px;
      height: 28px;
      border-radius: 9px;
      border: 2px solid rgba(255, 183, 213, 0.5);
      display: grid;
      place-items: center;
      transition:
        background 0.35s $ease-soft,
        transform 0.35s $ease-soft,
        box-shadow 0.35s;
      svg {
        width: 18px;
        height: 18px;
        fill: none;
        stroke: $white;
        stroke-width: 3;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 24;
        stroke-dashoffset: 24;
        transition: stroke-dashoffset 0.45s $ease-soft 0.1s;
      }
    }
    .text {
      display: grid;
      gap: 4px;
      strong {
        font-weight: 600;
        transition: color 0.3s;
      }
      small {
        font-family: $font-poetic;
        font-style: italic;
        font-size: 1.02rem;
        line-height: 1.45;
        color: var(--text-dim);
      }
    }
    li.done {
      label {
        border-color: rgba(255, 183, 213, 0.3);
        background: rgba(233, 30, 99, 0.07);
      }
      .check {
        background: linear-gradient(135deg, $magenta, $lilac);
        border-color: transparent;
        transform: scale(1.08);
        box-shadow: 0 0 16px rgba(233, 30, 99, 0.55);
        animation: pop 0.45s $ease-soft;
        svg {
          stroke-dashoffset: 0;
        }
      }
      strong {
        color: $sakura;
      }
    }
    .note {
      margin-top: 14px;
      font-size: 0.78rem;
      color: var(--text-dim);
      text-align: center;
    }
    @keyframes pop {
      40% {
        transform: scale(1.3) rotate(-8deg);
      }
    }
  `,
})
export class GoalsComponent {
  protected goals = inject(GoalService);
  protected stats = inject(StatsService);
  private admin = inject(AdminService);
  private toast = inject(ToastService);

  protected display = signal(0);
  protected doneCount = computed(() => this.goals.goals().filter((g) => g.done).length);
  protected percent = computed(() => {
    const total = this.goals.goals().length;
    return total ? (this.doneCount() / total) * 100 : 0;
  });

  private raf = 0;

  constructor() {
    void this.goals.load();
    void this.stats.load();
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.raf));

    // Anima o número de 0 até days_inspired (easeOutExpo)
    effect(() => {
      const target = this.stats.stats()?.days_inspired ?? 0;
      cancelAnimationFrame(this.raf);
      const from = untracked(() => this.display());
      const start = performance.now();
      const dur = 2200;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        this.display.set(Math.round(from + (target - from) * eased));
        if (t < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    });
  }

  async toggle(goal: Goal): Promise<void> {
    if (!(await this.admin.ensureKey())) return;
    try {
      await this.goals.toggle(goal);
      if (!goal.done) this.toast.success('Meta cumprida 🌸', `“${goal.title}” — um passo a mais na direção certa.`);
      void this.stats.load();
    } catch {
      /* interceptor já avisou */
    }
  }
}
