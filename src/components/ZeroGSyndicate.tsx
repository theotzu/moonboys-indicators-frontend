"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type TransitionEvent } from "react";

// Original collection art. Files live in public/nft/zero-g/ZeroG_NNNN.png.
const NFT = {
  name: "Zero G Syndicate",
  tagline:
    "A pixel-born brotherhood of outcasts, visionaries, and glitchy gods drifting through the vacuum of forgotten blockchains.",
  description:
    "Each character is a unique fragment of cosmic rebellion — forged in low-orbit, coded in resistance. A lo-fi, high-concept collection of pixelated avatars, blending sci-fi mysticism, underground tech, and street-level lore. No roadmap. No promises. Just drift.",
} as const;

// marketplaceUrl from the Dec 11 removal of NFTSection.
const OPENSEA_URL = "https://opensea.io/collection/zero-g-syndicate";

const SUPPLY = 84;
const FALLBACK_ID = 1;
const HOLD_MS = 10_000;
const FADE_MS = 1100;

type Fade = { from: number; to: number; on: boolean };

function artPath(id: number) {
  return `/nft/zero-g/ZeroG_${String(id).padStart(4, "0")}.png`;
}

function shuffledDeck() {
  const ids = Array.from({ length: SUPPLY }, (_, index) => index + 1);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = ids[i];
    ids[i] = ids[j];
    ids[j] = swap;
  }
  return ids;
}

function reshuffleAfter(lastId: number) {
  const deck = shuffledDeck();
  if (deck[0] === lastId) {
    const j = 1 + Math.floor(Math.random() * (deck.length - 1));
    const swap = deck[0];
    deck[0] = deck[j];
    deck[j] = swap;
  }
  return deck;
}

type Session = { reduced: boolean; deck: number[]; index: number };

function createClientSession(): Session {
  if (typeof window === "undefined") return { reduced: true, deck: [FALLBACK_ID], index: 0 };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { reduced: true, deck: [FALLBACK_ID], index: 0 };
  }
  return { reduced: false, deck: shuffledDeck(), index: 0 };
}

// One shuffle per page load. The server render stays on #1.
const clientSession = createClientSession();

function subscribeReduced(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function Portrait({
  id,
  opacity,
  fade,
  drift,
  paused,
  above,
  alt,
  onTransitionEnd,
}: {
  id: number;
  opacity: number;
  fade: boolean;
  drift: boolean;
  paused: boolean;
  above?: boolean;
  alt: string;
  onTransitionEnd?: (event: TransitionEvent<HTMLImageElement>) => void;
}) {
  return (
    <Image
      src={artPath(id)}
      alt={alt}
      fill
      sizes="(min-width: 768px) 50vw, 100vw"
      loading="lazy"
      unoptimized
      onTransitionEnd={onTransitionEnd}
      className={`object-cover [image-rendering:pixelated] ${
        fade ? "transition-opacity duration-[1100ms] ease-in-out motion-reduce:transition-none" : ""
      } ${drift ? "zero-g-drift" : ""} ${paused ? "zero-g-paused" : ""}`}
      style={{ opacity, zIndex: above ? 2 : 1 }}
    />
  );
}

export function ZeroGSyndicate({ framed = false }: { framed?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const shownRef = useRef(clientSession.deck[clientSession.index]);
  const indexRef = useRef(clientSession.index);
  const fadingRef = useRef(false);
  const queuedRef = useRef<number[] | null>(null);
  const preloaderRef = useRef<HTMLImageElement | null>(null);

  const initialId = useSyncExternalStore(
    () => () => {},
    () => clientSession.deck[clientSession.index] ?? FALLBACK_ID,
    () => FALLBACK_ID,
  );
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const tabVisible = useSyncExternalStore(
    subscribeVisibility,
    () => !document.hidden,
    () => true,
  );

  const [inView, setInView] = useState(false);
  const [shownId, setShownId] = useState<number | null>(null);
  const [fade, setFade] = useState<Fade | null>(null);
  const [hold, setHold] = useState(0);

  const playing = inView && tabVisible && !reduced;
  const baseId = fade?.from ?? shownId ?? initialId;
  const labelId = fade?.on ? fade.to : baseId;

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) return;
    const nextIndex = indexRef.current + 1;
    const upcoming =
      nextIndex < clientSession.deck.length
        ? clientSession.deck[nextIndex]
        : (queuedRef.current ??
            (queuedRef.current = reshuffleAfter(shownRef.current)))[0];
    const img = preloaderRef.current ?? new window.Image();
    preloaderRef.current = img;
    const src = artPath(upcoming);
    if (!img.src.endsWith(src)) img.src = src;
  }, [reduced, hold, initialId]);

  useEffect(() => {
    if (reduced || !playing) return;

    let alive = true;
    let fallback = 0;
    const timer = window.setTimeout(() => {
      if (!alive || fadingRef.current) return;
      const from = shownRef.current;
      let to: number;
      const nextIndex = indexRef.current + 1;
      if (nextIndex < clientSession.deck.length) {
        to = clientSession.deck[nextIndex];
        indexRef.current = nextIndex;
        clientSession.index = nextIndex;
      } else {
        const fresh = queuedRef.current ?? reshuffleAfter(from);
        queuedRef.current = null;
        clientSession.deck = fresh;
        clientSession.index = 0;
        indexRef.current = 0;
        to = fresh[0];
      }
      fadingRef.current = true;
      setFade({ from, to, on: false });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!alive) return;
          setFade((current) => (current && current.to === to ? { ...current, on: true } : current));
        });
      });
      fallback = window.setTimeout(() => {
        if (!alive || !fadingRef.current) return;
        fadingRef.current = false;
        shownRef.current = to;
        setShownId(to);
        setFade(null);
        setHold((count) => count + 1);
      }, FADE_MS + 200);
    }, HOLD_MS);

    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
    };
  }, [reduced, playing, hold]);

  function finishFade(event: TransitionEvent<HTMLImageElement>) {
    if (event.propertyName !== "opacity" || !fadingRef.current) return;
    const to = fade?.to;
    if (to == null) return;
    fadingRef.current = false;
    shownRef.current = to;
    setShownId(to);
    setFade(null);
    setHold((count) => count + 1);
  }

  return (
    <section
      ref={sectionRef}
      id="zero-g-syndicate"
      aria-labelledby="zero-g-syndicate-heading"
      className={`scroll-mt-[72px] px-6 py-16 ${framed ? "border-t border-line" : ""}`}
    >
      <style>{`
        @keyframes zero-g-drift {
          from { transform: scale(1); }
          to { transform: scale(1.03); }
        }
        .zero-g-drift {
          animation: zero-g-drift ${HOLD_MS + FADE_MS}ms linear forwards;
        }
        .zero-g-paused { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .zero-g-drift { animation: none; }
        }
      `}</style>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-line-strong bg-elevated transition-[border-color,box-shadow] duration-300 hover:border-[#f7931a] hover:shadow-[0_0_28px_rgba(247,147,26,0.35)] focus-within:border-[#f7931a] focus-within:shadow-[0_0_28px_rgba(247,147,26,0.35)]">
          <Portrait
            key={baseId}
            id={baseId}
            opacity={fade?.on ? 0 : 1}
            fade={fade != null}
            drift={!reduced}
            paused={!playing}
            alt={fade?.on ? "" : `${NFT.name} #${baseId}`}
          />
          {fade ? (
            <Portrait
              key={fade.to}
              id={fade.to}
              opacity={fade.on ? 1 : 0}
              fade
              drift={!reduced}
              paused={!playing}
              above
              alt={fade.on ? `${NFT.name} #${fade.to}` : ""}
              onTransitionEnd={finishFade}
            />
          ) : null}
          <span className="pointer-events-none absolute right-3 bottom-3 z-20 rounded-md border border-line bg-background/80 px-2 py-1 font-mono text-xs text-foreground backdrop-blur-sm">
            #{labelId}
          </span>
          <a
            href={OPENSEA_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Zero G Syndicate on OpenSea"
            className="absolute inset-0 z-30 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc"
          />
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
          <a
            href={OPENSEA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-faint transition-colors hover:text-btc-hover"
          >
            View on OpenSea
          </a>
        </div>
      </div>
    </section>
  );
}
