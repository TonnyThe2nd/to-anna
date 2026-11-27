import { Component, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../../core/services/data.services';
import { ToastService } from '../../core/services/toast.service';
import { SITE } from '../../data/site-texts';
import { PetalBurstComponent } from '../../shared/petal-burst/petal-burst.component';
import { RevealDirective } from '../../shared/reveal.directive';

/**
 * "Me deixa um recado": abre o WhatsApp com a mensagem já escrita para SITE.whatsappNumber,
 * dispara a explosão de pétalas e mostra uma resposta poética (data/content.json).
 */
@Component({
  selector: 'app-message-form',
  imports: [FormsModule, RevealDirective, PetalBurstComponent],
  template: `
    <section class="section" id="recado">
      <div class="section-head" appReveal>
        <span class="eyebrow">deixe um recado</span>
        <h2>Me deixa um recado</h2>
        <p class="lede">Se quiser me responder, é aqui. Escreve com calma — eu vou ler com o mesmo cuidado com que você escrever.</p>
      </div>

      <div class="card glass" appReveal>
        <app-petal-burst #burst />

        @if (reply(); as r) {
          <div class="thanks">
            <span class="flower" aria-hidden="true">🌸</span>
            <h3>Recado a caminho</h3>
            <p>{{ r }}</p>
            <button type="button" class="btn-glow ghost" (click)="reset()">escrever outro</button>
          </div>
        } @else {
          <form #f="ngForm" (ngSubmit)="submit()" novalidate>
            <div class="field">
              <label for="mf-name">Seu nome</label>
              <input id="mf-name" name="name" [(ngModel)]="name" required maxlength="60" autocomplete="given-name" placeholder="como você gostaria de assinar" />
            </div>
            <div class="field">
              <label for="mf-msg">Mensagem</label>
              <textarea id="mf-msg" name="message" [(ngModel)]="message" required minlength="2" maxlength="1000" placeholder="o que o seu coração quer deixar dito…"></textarea>
              <span class="hint">{{ message().length }}/1000</span>
            </div>
            <button type="submit" class="btn-glow" [disabled]="!name().trim() || message().trim().length < 2">
              enviar pelo WhatsApp 🌸
            </button>
          </form>
        }
      </div>
    </section>
  `,
  styles: `
    @use 'tokens' as *;
    .card {
      position: relative;
      max-width: 640px;
      margin: 0 auto;
      padding: clamp(26px, 5vw, 40px);
    }
    form {
      display: grid;
      gap: 18px;
    }
    .hint {
      justify-self: end;
    }
    .thanks {
      text-align: center;
      display: grid;
      justify-items: center;
      gap: 14px;
      animation: bloom 0.9s $ease-soft both;
      .flower {
        font-size: 3.4rem;
        animation: spin-in 1.2s $ease-soft both;
      }
      h3 {
        color: $sakura;
        font-size: 1.6rem;
      }
      p {
        font-family: $font-poetic;
        font-style: italic;
        font-size: 1.3rem;
        line-height: 1.55;
        max-width: 480px;
      }
    }
    @keyframes bloom {
      from {
        opacity: 0;
        transform: scale(0.9);
      }
    }
    @keyframes spin-in {
      from {
        transform: rotate(-180deg) scale(0);
      }
    }
  `,
})
export class MessageFormComponent {
  private content = inject(ContentService);
  private toast = inject(ToastService);
  private burst = viewChild.required<PetalBurstComponent>('burst');

  protected name = signal('');
  protected message = signal('');
  protected reply = signal<string | null>(null);

  async submit(): Promise<void> {
    const name = this.name().trim();
    const message = this.message().trim();
    if (!name || message.length < 2) return;

    const number = SITE.whatsappNumber.replace(/\D/g, '');
    if (!number) {
      this.toast.error('WhatsApp não configurado', 'Defina whatsappNumber em src/app/data/site-texts.ts.');
      return;
    }

    // Abre o WhatsApp de forma síncrona (dentro do clique), senão o navegador bloqueia o pop-up
    const text = `🌸 Recado de ${name}, pelo Sakura Muse:

${message}`;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

    this.burst().fire();
    this.name.set('');
    this.message.set('');
    const c = await this.content.get();
    this.reply.set(this.content.pick(c.messageReplies, SITE.messageFallbackReply).replace('{nome}', name));
  }

  reset(): void {
    this.reply.set(null);
  }
}
