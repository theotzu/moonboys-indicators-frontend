"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ZERO_G_PREVIEWS, type ZeroGPiece } from "@/lib/zeroGSyndicate";

/** How long each edition holds before the next one fades in. */
const ROTATE_MS = 5000;

const pixelArt = { imageRendering: "pixelated" } as const;

function pieceLabel(piece: ZeroGPiece): string {
  const detail = piece.note ? `${piece.tier}, ${piece.note}` : piece.tier;
  return `${piece.token} ${piece.name}, ${detail}`;
}

/**
 * Edition gallery. The large image slowly crossfades through the previews,
 * pauses while hovered or focused, and stays on an edition once one is picked.
 */
export function ZeroGPreview({ priority = false }: { priority?: boolean }) {
  const [selectedId, setSelectedId] = useState(ZERO_G_PREVIEWS[0].id);
  const [previousId, setPreviousId] = useState(ZERO_G_PREVIEWS[0].id);
  const [paused, setPaused] = useState(false);
  const [picked, setPicked] = useState(false);
  const selected = ZERO_G_PREVIEWS.find((piece) => piece.id === selectedId) ?? ZERO_G_PREVIEWS[0];

  useEffect(() => {
    if (paused || picked) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const index = ZERO_G_PREVIEWS.findIndex((piece) => piece.id === selectedId);
      setPreviousId(selectedId);
      setSelectedId(ZERO_G_PREVIEWS[(index + 1) % ZERO_G_PREVIEWS.length].id);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [paused, picked, selectedId]);

  function pick(id: string) {
    setPicked(true);
    if (id === selectedId) return;
    setPreviousId(selectedId);
    setSelectedId(id);
  }

  return (
    <div
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setPaused(true);
      }}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <figure className="overflow-hidden rounded-lg border border-line bg-elevated">
        <div className="relative aspect-square">
          {ZERO_G_PREVIEWS.map((piece, index) => {
            const active = piece.id === selected.id;
            const underneath = !active && piece.id === previousId;
            return (
              <Image
                key={piece.id}
                src={piece.src}
                alt={active ? piece.alt : ""}
                aria-hidden={!active}
                fill
                unoptimized
                {...(priority && index === 0 ? { priority: true } : { loading: "eager" as const })}
                sizes="(min-width: 1024px) 520px, 100vw"
                className={`transition-opacity duration-[1500ms] ease-in-out motion-reduce:transition-none ${
                  active || underneath ? "opacity-100" : "opacity-0"
                }`}
                style={{ ...pixelArt, zIndex: active ? 2 : underneath ? 1 : 0 }}
              />
            );
          })}
        </div>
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

      <div role="group" aria-label="Collection previews" className="mt-3 grid grid-cols-4 gap-2">
        {ZERO_G_PREVIEWS.map((piece) => {
          const active = piece.id === selected.id;
          return (
            <button
              key={piece.id}
              type="button"
              aria-pressed={active}
              aria-label={pieceLabel(piece)}
              onClick={() => pick(piece.id)}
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
                  width={512}
                  height={512}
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
