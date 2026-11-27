import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  angle: number;
  spin: number;
  sway: number;
  swaySpeed: number;
  hue: number;
  alpha: number;
}

/**
 * Pétalas de sakura caindo em <canvas> fixo no fundo da página.
 * - Quantidade proporcional à área da tela (menos no celular).
 * - Pausa quando a aba fica oculta; respeita prefers-reduced-motion.
 */
@Component({
  selector: 'app-sakura-canvas',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
    }
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
  `,
})
export class SakuraCanvasComponent {
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.start());
  }

  private start(): void {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let petals: Petal[] = [];
    let raf = 0;

    const spawn = (initial: boolean): Petal => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : -20 - Math.random() * 80,
      size: 6 + Math.random() * 9,
      speedY: 0.35 + Math.random() * 0.9,
      speedX: -0.2 + Math.random() * 0.6,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.02,
      hue: 330 + Math.random() * 25,
      alpha: 0.45 + Math.random() * 0.45,
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(70, (w * h) / 26000)) * (reduced ? 0.3 : 1);
      while (petals.length < target) petals.push(spawn(true));
      petals = petals.slice(0, Math.max(6, Math.round(target)));
    };

    // Desenha uma pétala estilizada (formato de gota com fenda na ponta)
    const drawPetal = (p: Petal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      // "achatamento" simula a pétala girando em 3D
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.sway * 1.7)));
      const s = p.size;
      const grad = ctx.createLinearGradient(0, -s, 0, s);
      grad.addColorStop(0, `hsla(${p.hue}, 100%, 92%, ${p.alpha})`);
      grad.addColorStop(1, `hsla(${p.hue - 8}, 85%, 72%, ${p.alpha})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(s * 0.9, s * 0.4, s * 0.7, -s * 0.8, s * 0.18, -s);
      ctx.lineTo(0, -s * 0.72);
      ctx.lineTo(-s * 0.18, -s);
      ctx.bezierCurveTo(-s * 0.7, -s * 0.8, -s * 0.9, s * 0.4, 0, s);
      ctx.fill();
      ctx.restore();
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.sway += p.swaySpeed;
        p.x += p.speedX + Math.sin(p.sway) * 0.6;
        p.y += p.speedY;
        p.angle += p.spin;
        if (p.y > h + 30 || p.x < -40 || p.x > w + 40) petals[i] = spawn(false);
        drawPetal(p);
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    });
  }
}
