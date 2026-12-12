import type { NewsItem, RelatedToolHref } from "@/lib/newsPresent";

export type RelatedToolLink = {
  href: RelatedToolHref;
  label: string;
};

const M2_RE = /\b(m2|liquidity|money supply)\b/i;
const DESK_RE = /\b(fed|cpi|rates?|yields?|macro|etfs?)\b/i;
const PORTFOLIO_RE = /\b(btc|bitcoin|eth|ethereum|portfolio|stocks?|holdings|earnings)\b/i;

/** At most one contextual tool link for a story. An explicit relatedTool wins. */
export function relatedToolFor(item: NewsItem): RelatedToolLink | null {
  if (item.relatedTool) return item.relatedTool;
  const text = `${item.headline}\n${item.body ?? ""}`;
  if (M2_RE.test(text)) {
    return { href: "/desk/m2", label: "Track M2 & macro on Desk →" };
  }
  if (DESK_RE.test(text)) {
    return { href: "/desk", label: "Track macro on Desk →" };
  }
  if (PORTFOLIO_RE.test(text)) {
    return { href: "/portfolio", label: "Track in Portfolio →" };
  }
  return null;
}
