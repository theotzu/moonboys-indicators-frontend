"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

// Original collection art, one portrait per visit.
// Files live in public/nft/zero-g/ZeroG_NNNN.png. Update SUPPLY with the set.
const NFT = {
  name: "Zero G Syndicate",
  tagline:
    "A pixel-born brotherhood of outcasts, visionaries, and glitchy gods drifting through the vacuum of forgotten blockchains.",
  description:
    "Each character is a unique fragment of cosmic rebellion — forged in low-orbit, coded in resistance. A lo-fi, high-concept collection of pixelated avatars, blending sci-fi mysticism, underground tech, and street-level lore. No roadmap. No promises. Just drift.",
} as const;

const SUPPLY = 84;
const FALLBACK_ID = 1;

function artPath(id: number) {
  return `/nft/zero-g/ZeroG_${String(id).padStart(4, "0")}.png`;
}

// Chosen once when this module loads in the browser. The server, and anyone
// who prefers reduced motion, keeps #1 so the portrait does not swap.
const clientTokenId = pickClientTokenId();

function pickClientTokenId() {
  if (typeof window === "undefined") return FALLBACK_ID;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return FALLBACK_ID;
  return Math.floor(Math.random() * SUPPLY) + 1;
}

function subscribe() {
  return () => {};
}

export function ZeroGSyndicate({ framed = false }: { framed?: boolean }) {
  const tokenId = useSyncExternalStore(subscribe, () => clientTokenId, () => FALLBACK_ID);

  return (
    <section
      id="zero-g-syndicate"
      aria-labelledby="zero-g-syndicate-heading"
      className={`scroll-mt-[72px] px-6 py-16 ${framed ? "border-t border-line" : ""}`}
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-line-strong bg-elevated">
          <Image
            src={artPath(tokenId)}
            alt={`${NFT.name} #${tokenId}`}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            loading="lazy"
            unoptimized
            className="object-cover [image-rendering:pixelated]"
          />
          <span className="absolute right-3 bottom-3 rounded-md border border-line bg-background/80 px-2 py-1 font-mono text-xs text-foreground backdrop-blur-sm">
            #{tokenId}
          </span>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-btc">
              NFT Collection
            </p>
            <h2 id="zero-g-syndicate-heading" className="mb-3 text-3xl font-bold md:text-4xl">
              Zero G <span className="text-btc">Syndicate</span>
            </h2>
            <p className="text-lg leading-relaxed text-foreground">{NFT.tagline}</p>
          </div>

          <p className="leading-relaxed text-muted">{NFT.description}</p>

          <div className="flex flex-col items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
              Abstract <span aria-hidden="true">→</span>
              <span className="sr-only"> to </span> Base
            </p>
            <p className="text-sm leading-relaxed text-muted">
              Zero G Syndicate launched on Abstract. We&apos;re migrating the collection to Base,
              with an expanded drop on the way.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
