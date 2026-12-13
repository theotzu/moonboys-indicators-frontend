"use client";

import Image from "next/image";
import { useState } from "react";
import { ZERO_G_PREVIEWS, type ZeroGPiece } from "@/lib/zeroGSyndicate";

const pixelArt = { imageRendering: "pixelated" } as const;

function pieceLabel(piece: ZeroGPiece): string {
  const detail = piece.note ? `${piece.tier}, ${piece.note}` : piece.tier;
  return `${piece.token} ${piece.name}, ${detail}`;
}

export function ZeroGPreview({ priority = false }: { priority?: boolean }) {
  const [selectedId, setSelectedId] = useState(ZERO_G_PREVIEWS[0].id);
  const selected = ZERO_G_PREVIEWS.find((piece) => piece.id === selectedId) ?? ZERO_G_PREVIEWS[0];

  return (
    <div>
      <figure className="overflow-hidden rounded-lg border border-line bg-elevated">
        <Image
          src={selected.src}
          alt={selected.alt}
          width={1024}
          height={1024}
          unoptimized
          {...(priority ? { priority: true } : { loading: "eager" as const })}
          sizes="(min-width: 1024px) 520px, 100vw"
          className="aspect-square h-auto w-full"
          style={pixelArt}
        />
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-line px-4 py-3">
          <p className="text-sm font-semibold text-foreground">
            {selected.token}
            <span className="text-muted"> · </span>
            {selected.name}
          </p>
          <p className="text-xs font-medium tracking-wide text-faint">
            {selected.tier}
            {selected.note ? ` · ${selected.note}` : ""}
          </p>
        </figcaption>
      </figure>

      <div role="group" aria-label="Remaster previews" className="mt-3 grid grid-cols-4 gap-2">
        {ZERO_G_PREVIEWS.map((piece) => {
          const active = piece.id === selected.id;
          return (
            <button
              key={piece.id}
              type="button"
              aria-pressed={active}
              aria-label={pieceLabel(piece)}
              onClick={() => setSelectedId(piece.id)}
              className={`overflow-hidden rounded-lg border text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc ${
                active
                  ? "border-btc bg-btc/14"
                  : "border-line bg-elevated hover:bg-control"
              }`}
            >
              <span className="block overflow-hidden border-b border-line">
                <Image
                  src={piece.src}
                  alt=""
                  width={1024}
                  height={1024}
                  unoptimized
                  loading="eager"
                  className="aspect-square h-auto w-full"
                  style={pixelArt}
                />
              </span>
              <span className="block px-1.5 py-1.5">
                <span className="block text-[11px] font-semibold leading-none text-foreground">
                  {piece.token}
                </span>
                <span className="mt-1 block text-[10px] leading-none text-faint">{piece.tier}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
