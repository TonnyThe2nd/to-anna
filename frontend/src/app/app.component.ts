import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminKeyDialogComponent } from './shared/admin-key-dialog/admin-key-dialog.component';
import { PetalCursorComponent } from './shared/petal-cursor/petal-cursor.component';
import { SakuraCanvasComponent } from './shared/sakura-canvas/sakura-canvas.component';
import { ToastContainerComponent } from './shared/toast-container/toast-container.component';

/** Casca da aplicação: fundo de pétalas, cursor, toasts e diálogo de admin são globais. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SakuraCanvasComponent, PetalCursorComponent, ToastContainerComponent, AdminKeyDialogComponent],
  template: `
    <app-sakura-canvas />
    <app-petal-cursor />
    <main class="app-main">
      <router-outlet />
    </main>
    <app-toast-container />
    <app-admin-key-dialog />
  `,
  styles: `
    .app-main {
      position: relative;
      z-index: 1;
    }
  `,
})
export class AppComponent {}
