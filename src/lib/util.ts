/** Resolve caminhos de /public mesmo quando o site roda em uma subpasta. */
export const arquivo = (caminho: string) =>
  /^https?:/.test(caminho) ? caminho : import.meta.env.BASE_URL.replace(/\/$/, '') + caminho;

export const menosMovimento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const linkWhatsapp = (numero: string, texto: string) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const suave = (a: number, b: number, v: number) => {
  const t = limitar((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
