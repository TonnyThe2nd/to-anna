import { Injectable, computed, signal } from '@angular/core';

const STORAGE_KEY = 'sakura-muse.admin-key';

function readStored(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

/**
 * Guarda a X-Admin-Key (localStorage) e controla o diálogo que a solicita.
 * `requestKey()` abre o AdminKeyDialogComponent e resolve com a chave digitada (ou null).
 */
@Injectable({ providedIn: 'root' })
export class AdminService {
  readonly key = signal(readStored());
  readonly hasKey = computed(() => this.key().length > 0);

  /** Estado do diálogo — lido pelo AdminKeyDialogComponent. */
  readonly dialogOpen = signal(false);
  private pending: ((value: string | null) => void) | null = null;

  setKey(value: string): void {
    const v = value.trim();
    this.key.set(v);
    try {
      if (v) localStorage.setItem(STORAGE_KEY, v);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* navegação privada: mantém só em memória */
    }
  }

  clear(): void {
    this.setKey('');
  }

  /** Abre o diálogo e espera o usuário informar a chave. */
  requestKey(): Promise<string | null> {
    if (this.hasKey()) return Promise.resolve(this.key());
    this.pending?.(null);
    this.dialogOpen.set(true);
    return new Promise((resolve) => (this.pending = resolve));
  }

  /** Chamado pelo diálogo ao confirmar/cancelar. */
  resolveDialog(value: string | null): void {
    if (value) this.setKey(value);
    this.dialogOpen.set(false);
    this.pending?.(value ? this.key() : null);
    this.pending = null;
  }

  /** Garante a chave antes de uma ação protegida. Retorna false se o usuário desistiu. */
  async ensureKey(): Promise<boolean> {
    return (await this.requestKey()) !== null;
  }
}
