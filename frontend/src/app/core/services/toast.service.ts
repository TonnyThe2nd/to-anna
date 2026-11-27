import { Injectable, signal } from '@angular/core';

export type ToastKind = 'info' | 'success' | 'error';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  text: string;
}

/** Toasts estilizados em sakura — exibidos pelo ToastContainerComponent. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  readonly toasts = signal<Toast[]>([]);

  show(kind: ToastKind, title: string, text = '', ms = 5000): void {
    const id = ++this.seq;
    this.toasts.update((list) => [...list.slice(-3), { id, kind, title, text }]);
    setTimeout(() => this.dismiss(id), ms);
  }

  success(title: string, text = ''): void {
    this.show('success', title, text);
  }

  error(title: string, text = ''): void {
    this.show('error', title, text, 7000);
  }

  info(title: string, text = ''): void {
    this.show('info', title, text);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
