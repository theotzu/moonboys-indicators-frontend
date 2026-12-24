"use client";

import { useState } from "react";
import { walletAppLinks } from "@/lib/mobileWallet";

const secondaryClass =
  "inline-flex w-full items-center justify-center rounded-lg border border-line bg-control px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-control-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc";

/** Rendered only after a tap, so `window` is always available. */
export function OpenInWallet({ primaryClass }: { primaryClass: string }) {
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const links = walletAppLinks(window.location.origin, window.location.pathname);

  async function copy() {
    try {
      await navigator.clipboard.writeText(links.page);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <div className="mt-3 flex flex-col gap-2" role="group" aria-label="Open in a wallet app">
      <p role="status" className="text-sm text-foreground">
        Open this page in your wallet app to mint.
      </p>
      <a href={links.metaMask} className={primaryClass}>
        Open in MetaMask
      </a>
      <a href={links.coinbase} className={secondaryClass}>
        Open in Coinbase Wallet
      </a>
      <button type="button" onClick={() => void copy()} className={secondaryClass}>
        {copied === "copied" ? "Link copied" : "Copy link for another wallet"}
      </button>
      {copied === "copied" ? (
        <p className="text-xs text-muted">Paste it into the browser inside your wallet app.</p>
      ) : null}
      {copied === "failed" ? (
        <p className="select-all break-all text-xs text-muted">{links.page}</p>
      ) : null}
    </div>
  );
}
