/**
 * Resolve um arquivo de public/data/ contra o base href do site,
 * para funcionar tanto em localhost quanto em /<repo>/ no GitHub Pages.
 */
export function dataUrl(file: string): string {
  return assetUrl(`data/${file}`);
}

/**
 * Resolve URLs relativas (ex.: "covers/x.svg") contra o base href.
 * URLs absolutas (https:, data:, blob:) passam direto.
 */
export function assetUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  return new URL(url.replace(/^\//, ''), document.baseURI).toString();
}
