import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../data/site-texts';
import { IconComponent } from '../../shared/icon/icon.component';

/** Rodapé com assinatura poética e ícones sociais. */
@Component({
  selector: 'app-footer',
  imports: [IconComponent, RouterLink],
  template: `
    <footer>
      <div class="petals" aria-hidden="true">🌸 · 🌸 · 🌸</div>
      <p class="signature">{{ site.footer.signature }}</p>
      <p class="sign">{{ site.footer.sign }}</p>
      <nav class="social" aria-label="Redes">
        @for (s of socials; track s.label) {
          <a class="icon-btn" [href]="s.url" target="_blank" rel="noopener noreferrer" [attr.aria-label]="s.label"><app-icon [name]="s.icon" /></a>
        }
      </nav>
      <p class="small">
        Sakura Muse · {{ year }} ·
        <a routerLink="/admin" class="admin">cuidar do jardim</a>
      </p>
    </footer>
  `,
  styles: `
    @use 'tokens' as *;
    footer {
      position: relative;
      text-align: center;
      padding: 70px 20px 40px;
      border-top: 1px solid rgba(255, 183, 213, 0.1);
      background: linear-gradient(180deg, transparent, rgba(10, 10, 15, 0.8));
      display: grid;
      justify-items: center;
      gap: 14px;
    }
    .petals {
      letter-spacing: 0.4em;
      opacity: 0.7;
    }
    .signature {
      max-width: 560px;
      font-family: $font-poetic;
      font-style: italic;
      font-size: clamp(1.2rem, 3vw, 1.5rem);
      line-height: 1.5;
    }
    .sign {
      font-family: $font-poetic;
      font-style: italic;
      color: $sakura;
      font-size: 1.15rem;
    }
    .social {
      display: flex;
      gap: 8px;
      margin: 8px 0;
    }
    .small {
      font-size: 0.78rem;
      color: var(--text-dim);
    }
    .admin {
      color: inherit;
      text-decoration: none;
      border-bottom: 1px dashed rgba(255, 183, 213, 0.3);
      &:hover {
        color: $sakura;
      }
    }
  `,
})
export class FooterComponent {
  protected site = SITE;
  protected socials = SITE.socials.filter((s) => s.url);
  protected year = new Date().getFullYear();
}
