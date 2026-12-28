"use client";

import { useEffect, useState } from "react";
import { ZERO_G_OPENSEA_COLLECTION, ZERO_G_X_URL } from "@/lib/zeroGSyndicate";

export const ZERO_G_MINT_SHARE_URL = "https://moonboyspod.com/mint";

const SHARE_TEXT =
  "Zero G Syndicate is sold out on Base. 444 / 444. The free mint is closed.";

const shareButtonClass =
  "inline-flex items-center justify-center rounded-lg border border-line bg-control px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-control-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc";

export function zeroGShareIntent(text: string): string {
  const params = new URLSearchParams({
    text,
    url: ZERO_G_MINT_SHARE_URL,
  });
  return `https://twitter.com/intent/tweet?${params.toString()}`;
}

export function ZeroGShare() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(ZERO_G_MINT_SHARE_URL);
      setCopied(true);
      return;
    } catch {
      // Fall through to the selection fallback.
    }

    try {
      const area = document.createElement("textarea");
      area.value = ZERO_G_MINT_SHARE_URL;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (ok) setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => void copyLink()} className={shareButtonClass}>
        {copied ? "Copied!" : "Copy Link"}
      </button>
      <a
        href={zeroGShareIntent(SHARE_TEXT)}
        target="_blank"
        rel="noopener noreferrer"
        className={shareButtonClass}
      >
        Share on X
      </a>
      <a
        href={ZERO_G_X_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={shareButtonClass}
      >
        Follow @zerogsyndicate
      </a>
      <a
        href={ZERO_G_OPENSEA_COLLECTION}
        target="_blank"
        rel="noopener noreferrer"
        className={shareButtonClass}
      >
        View on OpenSea
      </a>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied!" : ""}
      </span>
    </div>
  );
}
