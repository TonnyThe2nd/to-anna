import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { PlayerService } from '../../core/player/player.service';

/**
 * Visualizador de áudio em canvas: três ondas rosa/roxo sobrepostas.
 * Usa o AnalyserNode da Web Audio API quando disponível; caso contrário
 * (MP3 sem CORS ou YouTube), gera ondas simuladas no ritmo da reprodução.
 */
@Component({
  selector: 'app-visualizer',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host {
      display: block;
      height: 72px;
    }
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
  `,
})
export class VisualizerComponent {
  private player = inject(PlayerService);
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.run());
  }

  private run(): void {
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const BINS = 128;
    const data = new Uint8Array(new ArrayBuffer(BINS));
    const POINTS = 48;
    const levels = new Float32Array(POINTS); // valores suavizados 0..1
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const sample = (time: number) => {
      const playing = this.player.isPlaying();
      const real = this.player.frequencyData(data);
      for (let i = 0; i < POINTS; i++) {
        let target: number;
        if (real) {
          // Escala logarítmica: graves ocupam menos espaço, médios/agudos mais
          const idx = Math.min(BINS - 1, Math.floor(Math.pow(i / POINTS, 1.6) * BINS * 0.85));
          target = data[idx] / 255;
        } else if (playing) {
          const t = time / 1000;
          target =
            0.28 +
            0.32 * Math.abs(Math.sin(t * 2.1 + i * 0.32)) * (0.6 + 0.4 * Math.sin(t * 0.7 + i * 0.09)) +
            0.18 * Math.abs(Math.sin(t * 5.3 + i * 0.9));
        } else {
          target = 0.06 + 0.03 * Math.sin(time / 900 + i * 0.4); // respiração em repouso
        }
        levels[i] += (target - levels[i]) * (real ? 0.35 : 0.12);
      }
    };

    // Desenha uma onda espelhada usando curvas quadráticas entre os pontos
    const wave = (amp: number, phase: number, colors: [string, string], alpha: number) => {
      const mid = h / 2;
      const step = w / (POINTS - 1);
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, colors[0]);
      grad.addColorStop(1, colors[1]);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      for (let pass = 0; pass < 2; pass++) {
        const dir = pass === 0 ? -1 : 1;
        const range = pass === 0 ? [...Array(POINTS).keys()] : [...Array(POINTS).keys()].reverse();
        let prevX = pass === 0 ? 0 : w;
        let prevY = mid;
        for (const i of range) {
          const env = Math.sin((i / (POINTS - 1)) * Math.PI); // afunila nas pontas
          const v = levels[(i + phase) % POINTS] * amp * env;
          const x = i * step;
          const y = mid + dir * v * (h / 2 - 2);
          ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2);
          prevX = x;
          prevY = y;
        }
        ctx.lineTo(pass === 0 ? w : 0, mid);
      }
      ctx.closePath();
      ctx.fill();
    };

    const frame = (time: number) => {
      sample(time);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      wave(1, 0, ['#b388ff', '#2d1b4e'], 0.45);
      wave(0.8, 5, ['#e91e63', '#b388ff'], 0.5);
      wave(0.55, 11, ['#ffb7d5', '#f8a5c2'], 0.7);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    });
  }
}
