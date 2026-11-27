import { Component, inject, output } from '@angular/core';
import { assetUrl } from '../../core/api';
import { PlayerService } from '../../core/player/player.service';
import { fmtTime } from '../time';

/** Lista de faixas: capa, título, artista, duração; atual com glow + barrinhas animadas. */
@Component({
  selector: 'app-track-list',
  template: `
    <h4>Faixas <span>{{ player.tracks().length }}</span></h4>
    <ol>
      @for (t of player.tracks(); track t.id; let i = $index) {
        <li>
          <button type="button" [class.current]="i === player.index()" (click)="pick(i)" [attr.aria-current]="i === player.index() ? 'true' : null">
            <span class="cover">
              @if (t.coverUrl) {
                <img [src]="cover(t.coverUrl)" alt="" loading="lazy" />
              }
              @if (i === player.index()) {
                <span class="eq" [class.playing]="player.isPlaying()" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
              }
            </span>
            <span class="meta">
              <strong>{{ t.title }}</strong>
              <small>{{ t.artist }}{{ t.source === 'youtube' ? ' · YouTube' : '' }}</small>
            </span>
            <span class="dur">{{ t.durationSec ? fmt(t.durationSec) : '' }}</span>
          </button>
        </li>
      } @empty {
        <li class="empty">Nenhuma faixa ainda — o silêncio também é bonito.</li>
      }
    </ol>
  `,
  styles: `
    @use 'tokens' as *;
    :host {
      display: block;
    }
    h4 {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      color: $sakura;
      margin-bottom: 12px;
      span {
        color: var(--text-dim);
      }
    }
    ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 6px;
    }
    button {
      width: 100%;
      display: grid;
      grid-template-columns: 52px 1fr auto;
      gap: 12px;
      align-items: center;
      padding: 8px 10px 8px 8px;
      text-align: left;
      border-radius: 16px;
      border: 1px solid transparent;
      background: transparent;
      transition:
        background 0.3s,
        border-color 0.3s,
        box-shadow 0.3s;
      &:hover {
        background: rgba(255, 183, 213, 0.07);
      }
      &.current {
        background: linear-gradient(120deg, rgba(233, 30, 99, 0.2), rgba(179, 136, 255, 0.12));
        border-color: rgba(255, 183, 213, 0.35);
        @include glow(0.45);
        strong {
          color: $sakura;
        }
      }
    }
    .cover {
      position: relative;
      width: 52px;
      height: 52px;
      border-radius: 12px;
      overflow: hidden;
      background: linear-gradient(135deg, $purple-700, $magenta);
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
    .eq {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      gap: 3px;
      padding-bottom: 12px;
      background: rgba(10, 10, 15, 0.45);
      i {
        width: 4px;
        height: 6px;
        border-radius: 2px;
        background: $sakura;
        box-shadow: 0 0 6px $sakura;
      }
      &.playing i {
        animation: eq 0.9s ease-in-out infinite;
        &:nth-child(2) {
          animation-delay: -0.3s;
        }
        &:nth-child(3) {
          animation-delay: -0.6s;
        }
        &:nth-child(4) {
          animation-delay: -0.15s;
        }
      }
    }
    .meta {
      display: grid;
      min-width: 0;
      strong {
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: color 0.3s;
      }
      small {
        color: var(--text-dim);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    .dur {
      font-size: 0.8rem;
      color: var(--text-dim);
      font-variant-numeric: tabular-nums;
    }
    .empty {
      font-family: $font-poetic;
      font-style: italic;
      color: var(--text-dim);
      padding: 12px;
    }
    @keyframes eq {
      0%,
      100% {
        height: 6px;
      }
      50% {
        height: 24px;
      }
    }
  `,
})
export class TrackListComponent {
  protected player = inject(PlayerService);
  /** Avisado após escolher uma faixa (o drawer mobile fecha). */
  readonly picked = output<void>();
  protected fmt = fmtTime;
  protected cover = assetUrl;

  pick(i: number): void {
    if (i === this.player.index()) this.player.toggle();
    else this.player.select(i);
    this.picked.emit();
  }
}
