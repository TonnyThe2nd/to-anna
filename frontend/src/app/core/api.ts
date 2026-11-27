import { environment } from '../../environments/environment';

/** Monta a URL completa de um endpoint da API. */
export const api = (path: string): string => `${environment.apiUrl.replace(/\/$/, '')}${path}`;

/**
 * Rotas que exigem X-Admin-Key. O interceptor só injeta a chave nelas,
 * evitando enviar o segredo em requisições públicas.
 */
const PROTECTED: { method: string; pattern: RegExp }[] = [
  { method: 'POST', pattern: /\/api\/tracks\/?$/ },
  { method: 'DELETE', pattern: /\/api\/tracks\/[^/]+$/ },
  { method: 'POST', pattern: /\/api\/quotes\/?$/ },
  { method: 'GET', pattern: /\/api\/messages\/?$/ },
  { method: 'POST', pattern: /\/api\/goals\/?$/ },
  { method: 'PATCH', pattern: /\/api\/goals\/[^/]+$/ },
  { method: 'DELETE', pattern: /\/api\/goals\/[^/]+$/ },
  { method: 'POST', pattern: /\/api\/stats\/tick$/ },
];

export function isProtectedRoute(method: string, url: string): boolean {
  const path = url.split('?')[0];
  return PROTECTED.some((r) => r.method === method.toUpperCase() && r.pattern.test(path));
}

/**
 * Resolve URLs relativas (ex.: "covers/x.svg" vindas do back) contra o base href,
 * para funcionarem tanto em localhost quanto em /sakura-muse/ no GitHub Pages.
 */
export function assetUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  return new URL(url.replace(/^\//, ''), document.baseURI).toString();
}
