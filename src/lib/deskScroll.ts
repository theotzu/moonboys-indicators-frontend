/**
 * Scroll the moonboyspod.com page to a Desk section inside the cross-origin iframe.
 *
 * The Desk iframe is grown to its content height, so the parent page scrolls and
 * the iframe does not. A hash change inside the frame (`#etf`) never moves this
 * page. The Desk posts the section and its document position instead:
 *
 *   { type: "moonboys-desk-scroll", id: "<section id>", top: <px> }
 *
 * `id` is a section id from moon-boys-desk `public/sections.js` (a top tab or a
 * Sections sidebar link). `top` is CSS pixels from the top of the Desk document
 * to the top of that element (`getBoundingClientRect().top + scrollY` in the
 * frame). The parent accepts this only from the Desk iframe, then scrolls so
 * the section sits just below the fixed site header.
 *
 * A parent URL hash (`/desk#etf`) is forwarded onto the iframe src so the Desk
 * can run its own hash landing and post this message. The parent location is
 * never sent to the Vercel host.
 */

export const DESK_SCROLL_MESSAGE = "moonboys-desk-scroll";

/** Same ceiling as the viewport slice and the height poster. */
const MAX_TOP_PX = 100_000;

/**
 * Hash targets. Nav tabs use every section that has a `nav` label, including
 * the shells (`cycles`, `tools`). The sidebar links the rest (`halvings`,
 * `returns`, `averages`, `dxy`, `compounding`, `ranking`).
 */
const DESK_SECTION_IDS = [
  "quick",
  "live",
  "bubbles",
  "market",
  "onchain",
  "cycles",
  "halvings",
  "returns",
  "averages",
  "dxy",
  "tools",
  "compounding",
  "ranking",
  "liquidity",
  "options",
  "perps",
  "etf",
  "defi",
  "news",
] as const;

export type DeskSectionId = (typeof DESK_SECTION_IDS)[number];

const DESK_SECTION_ID_SET: ReadonlySet<string> = new Set(DESK_SECTION_IDS);

export function isDeskSectionId(id: string): id is DeskSectionId {
  return DESK_SECTION_ID_SET.has(id);
}

/** `#etf` from a parent or frame URL. Anything else is not a Desk section. */
export function deskSectionFromHash(hash: string): DeskSectionId | null {
  if (!hash || hash === "#") return null;
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw || raw.includes("&") || raw.includes("?")) return null;
  let id = raw;
  try {
    id = decodeURIComponent(raw);
  } catch {
    return null;
  }
  return isDeskSectionId(id) ? id : null;
}

export type DeskScrollRequest = {
  id: DeskSectionId;
  top: number;
};

/**
 * `top` is required. The section lives in a cross-origin frame, so the id
 * alone does not say how far down the parent page it is.
 */
export function parseDeskScrollMessage(data: unknown): DeskScrollRequest | null {
  if (!data || typeof data !== "object") return null;
  const record = data as { type?: unknown; id?: unknown; top?: unknown };
  if (record.type !== DESK_SCROLL_MESSAGE) return null;
  if (typeof record.id !== "string" || !isDeskSectionId(record.id)) return null;
  if (typeof record.top !== "number" || !Number.isFinite(record.top)) return null;
  if (record.top < 0 || record.top > MAX_TOP_PX) return null;
  return { id: record.id, top: record.top };
}

/**
 * Parent scroll position that places the section flush under the fixed header.
 * `iframeTop` is the iframe's top in parent document coordinates.
 * `sectionTop` is the Desk message's `top`.
 * `headerBottom` is the site header's bottom edge in the viewport.
 */
export function scrollTopForDeskSection({
  iframeTop,
  sectionTop,
  headerBottom,
}: {
  iframeTop: number;
  sectionTop: number;
  headerBottom: number;
}): number {
  const header = Number.isFinite(headerBottom) ? Math.max(0, headerBottom) : 0;
  const top = iframeTop + sectionTop - header;
  if (!Number.isFinite(top)) return 0;
  return Math.max(0, top);
}

/** Keep the embed URL and add the section hash. Does not touch the parent page. */
export function deskFrameSrc(src: string, id: string | null): string {
  if (!id || !isDeskSectionId(id)) return src;
  const base = src.split("#")[0];
  return `${base}#${id}`;
}
