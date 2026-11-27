import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';

/**
 * Halo rosa suave que segue o cursor de pétala (definido no styles.scss).
 * Só aparece em dispositivos com mouse; no touch não faz nada.
 */
@Component({
  selector: 'app-petal-cursor',
  template: `<div #halo class="halo" aria-hidden="true"></div>`,
  styles: `
    .halo {
      position: fixed;
      left: 0;
      top: 0;
      width: 34px;
      height: 34px;
      margin: -17px 0 0 -17px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      background: radial-gradient(circle, rgba(255, 183, 213, 0.35), rgba(233, 30, 99, 0.08) 60%, transparent 70%);
      mix-blend-mode: screen;
      opacity: 0;
      transition:
        opacity 0.3s,
        width 0.25s,
        height 0.25s,
        margin 0.25s;
      will-change: transform;
    }
    .halo.visible {
      opacity: 1;
    }
    .halo.hover {
      width: 56px;
      height: 56px;
      margin: -28px 0 0 -28px;
    }
  `,
})
export class PetalCursorComponent {
  private halo = viewChild.required<ElementRef<HTMLDivElement>>('halo');
  private destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (!matchMedia('(pointer: fine)').matches) return;
      const el = this.halo().nativeElement;
      let x = 0;
      let y = 0;
      let cx = 0;
      let cy = 0;
      let raf = 0;

      const loop = () => {
        // Interpolação: o halo "flutua" atrás do cursor
        cx += (x - cx) * 0.18;
        cy += (y - cy) * 0.18;
        el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        raf = requestAnimationFrame(loop);
      };
      const move = (e: PointerEvent) => {
        x = e.clientX;
        y = e.clientY;
        el.classList.add('visible');
        const t = e.target as HTMLElement | null;
        el.classList.toggle('hover', !!t?.closest('a,button,[role=button],input,label'));
      };
      const leave = () => el.classList.remove('visible');

      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerleave', leave);
      raf = requestAnimationFrame(loop);
      this.destroyRef.onDestroy(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', move);
        document.removeEventListener('pointerleave', leave);
      });
    });
  }
}
