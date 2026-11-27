import { Component, signal } from '@angular/core';

interface BurstPetal {
  id: number;
  dx: number;
  dy: number;
  rot: number;
  delay: number;
  size: number;
  hue: number;
}

/**
 * Explosão de pétalas (usada na confirmação do formulário).
 * Chame `fire()` pelo template reference: <app-petal-burst #burst /> → burst.fire()
 */
@Component({
  selector: 'app-petal-burst',
  template: `
    @for (p of petals(); track p.id) {
      <span
        class="p"
        [style.--dx.px]="p.dx"
        [style.--dy.px]="p.dy"
        [style.--rot.deg]="p.rot"
        [style.--size.px]="p.size"
        [style.--hue]="p.hue"
        [style.animation-delay.ms]="p.delay"
      ></span>
    }
  `,
  styles: `
    :host {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 0;
      height: 0;
      pointer-events: none;
      z-index: 5;
    }
    .p {
      position: absolute;
      width: var(--size);
      height: calc(var(--size) * 1.3);
      margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
      border-radius: 80% 0 80% 0;
      background: linear-gradient(135deg, hsl(var(--hue) 100% 92%), hsl(calc(var(--hue) - 10) 85% 70%));
      box-shadow: 0 0 10px rgba(255, 183, 213, 0.6);
      animation: burst 1.6s cubic-bezier(0.15, 0.75, 0.3, 1) forwards;
      opacity: 0;
    }
    @keyframes burst {
      0% {
        opacity: 1;
        transform: translate(0, 0) rotate(0) scale(0.4);
      }
      70% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        transform: translate(var(--dx), calc(var(--dy) + 80px)) rotate(var(--rot)) scale(1);
      }
    }
  `,
})
export class PetalBurstComponent {
  protected petals = signal<BurstPetal[]>([]);
  private seq = 0;

  fire(count = 42): void {
    const batch: BurstPetal[] = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 90 + Math.random() * 220;
      return {
        id: ++this.seq,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist * 0.8,
        rot: (Math.random() - 0.5) * 720,
        delay: Math.random() * 180,
        size: 8 + Math.random() * 10,
        hue: 330 + Math.random() * 25,
      };
    });
    this.petals.set(batch);
    setTimeout(() => this.petals.set([]), 2000);
  }
}
