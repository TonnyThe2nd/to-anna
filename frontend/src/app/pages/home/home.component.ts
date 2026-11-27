import { Component } from '@angular/core';
import { PlayerComponent } from '../../player/player.component';
import { FooterComponent } from '../../sections/footer/footer.component';
import { GoalsComponent } from '../../sections/goals/goals.component';
import { HeroComponent } from '../../sections/hero/hero.component';
import { MessageFormComponent } from '../../sections/message-form/message-form.component';
import { QualitiesComponent } from '../../sections/qualities/qualities.component';
import { QuotesComponent } from '../../sections/quotes/quotes.component';
import { TimelineComponent } from '../../sections/timeline/timeline.component';

/** Página única com todas as seções, na ordem da narrativa. */
@Component({
  selector: 'app-home',
  imports: [
    HeroComponent,
    QualitiesComponent,
    TimelineComponent,
    PlayerComponent,
    GoalsComponent,
    QuotesComponent,
    MessageFormComponent,
    FooterComponent,
  ],
  template: `
    <app-hero />
    <app-qualities />
    <app-timeline />
    <app-player />
    <app-goals />
    <app-quotes />
    <app-message-form />
    <app-footer />
  `,
})
export class HomeComponent {}
