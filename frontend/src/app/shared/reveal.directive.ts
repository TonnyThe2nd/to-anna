import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Scroll reveal: adiciona a classe `revealed` quando o elemento entra na tela.
 * O estilo da animação está em styles.scss ([appReveal]).
 * Uso: <div appReveal [revealDelay]="120">
 */
@Directive({
  selector: '[appReveal]',
  host: { '[style.--reveal-delay.ms]': 'revealDelay()' },
})
export class RevealDirective {
  readonly revealDelay = input(0);
  private el = inject<ElementRef<HTMLElement>>(ElementRef);
  private destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      if (!('IntersectionObserver' in window)) {
        node.classList.add('revealed');
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              node.classList.add('revealed');
              io.disconnect();
            }
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
      );
      io.observe(node);
      this.destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
