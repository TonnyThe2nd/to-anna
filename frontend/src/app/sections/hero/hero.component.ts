import { Component, DestroyRef, inject, signal } from '@angular/core';
import { SITE } from '../../data/site-texts';
import { IconComponent } from '../../shared/icon/icon.component';

/** Hero: nome, kanji, avatar com moldura anime e subtítulo em máquina de escrever. */
@Component({
  selector: 'app-hero',
  imports: [IconComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent {
  protected site = SITE;
  protected typed = signal('');
  protected avatarFailed = signal(false);
  protected readonly nav = [
    { id: 'qualidades', label: 'Qualidades' },
    { id: 'sinto', label: 'O que sinto' },
    { id: 'player', label: 'Músicas' },
    { id: 'metas', label: 'Metas' },
    { id: 'recado', label: 'Recado' },
  ];

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    document.title = `${SITE.name} · Sakura Muse 🌸`;
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.typed.set(SITE.heroPhrases[0]);
    } else {
      this.type(0, 0, false);
    }
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /**
   * Máquina de escrever: digita a frase, pausa, apaga e passa para a próxima.
   * Velocidade levemente aleatória para parecer digitação humana.
   */
  private type(phrase: number, char: number, deleting: boolean): void {
    const text = SITE.heroPhrases[phrase];
    this.typed.set(text.slice(0, char));

    let delay = deleting ? 22 : 48 + Math.random() * 55;
    let nextPhrase = phrase;
    let nextChar = deleting ? char - 1 : char + 1;
    let nextDeleting = deleting;

    if (!deleting && char === text.length) {
      delay = 2600; // tempo de leitura
      nextDeleting = true;
      nextChar = char;
    } else if (deleting && char === 0) {
      delay = 450;
      nextDeleting = false;
      nextPhrase = (phrase + 1) % SITE.heroPhrases.length;
      nextChar = 0;
    }
    this.timer = setTimeout(() => this.type(nextPhrase, nextChar, nextDeleting), delay);
  }
}
