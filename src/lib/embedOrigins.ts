export const EMBED_ORIGINS = [
  "https://moon-boys-desk.vercel.app",
  "https://moon-boys-portfolio.vercel.app",
  "https://position-desk.vercel.app",
] as const;

export type EmbedOrigin = (typeof EMBED_ORIGINS)[number];

export function isEmbedOrigin(origin: string): origin is EmbedOrigin {
  return (EMBED_ORIGINS as readonly string[]).includes(origin);
}
