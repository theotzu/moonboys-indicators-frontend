import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { INDICATORS } from "@/lib/indicators";
import { TOOLS } from "@/components/ToolCards";

const DESK_MODULES = [
  "Liquidity",
  "M2",
  "ETF flows",
  "Options",
  "Perps",
  "DeFi",
  "Sentiment",
] as const;

const KICKERS: Record<string, string> = {
  "moon-boys-line": "Flagship indicator",
  "position-desk": "Position sizing",
  "stream-countdown": "Broadcast tool",
  "folder-emoji-icon-pack": "Desktop icons",
};

const ANCHORS: Record<string, string> = {
  "moon-boys-line": "indicators",
  "position-desk": "trading-tools",
  "stream-countdown": "streamer-widgets",
  "folder-emoji-icon-pack": "windows-tools",
};

type CatalogueItem = {
  id: string;
  label: string;
  kicker: string;
  description: string;
  href: string;
  cta: string;
  image: string;
  imageAlt: string;
  tags: string[];
  author?: string;
  external: boolean;
};

const ITEMS: CatalogueItem[] = [
  ...INDICATORS.map((indicator) => ({
    id: indicator.id,
    label: indicator.label,
    kicker: KICKERS[indicator.id] ?? "Indicator",
    description: indicator.description,
    href: indicator.scriptUrl,
    cta: "Add to chart on TradingView →",
    image: indicator.image,
    imageAlt: `${indicator.label} indicator preview`,
    tags: indicator.tags,
    author: indicator.author,
    external: true,
  })),
  ...TOOLS.map((tool) => ({
    id: tool.id,
    label: tool.label,
    kicker: KICKERS[tool.id] ?? "Tool",
    description: tool.description,
    href: tool.href,
    cta: tool.cta,
    image: tool.image,
    imageAlt: tool.imageAlt,
    tags: tool.tags,
    author: tool.author,
    external: tool.href.startsWith("http"),
  })),
];

function tagClass(tag: string) {
  if (tag === "BTC Only") {
    return "border-orange-500/40 text-orange-300 bg-orange-500/10";
  }
  if (tag === "Any Asset") {
    return "border-cyan-500/40 text-cyan-300 bg-cyan-500/10";
  }
  return "border-blue-500/30 text-blue-300/80 bg-blue-500/5";
}

function ProductLink({
  href,
  external,
  className,
  children,
}: {
  href: string;
  external: boolean;
  className: string;
  children: ReactNode;
}) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function DeskArt() {
  return (
    <div className="relative h-full min-h-[220px] overflow-hidden bg-[#070b16]" aria-hidden="true">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_0%,rgba(34,211,238,0.18),transparent_52%),radial-gradient(ellipse_at_100%_100%,rgba(59,130,246,0.24),transparent_48%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.14) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <svg
        className="absolute inset-x-0 bottom-0 h-32 w-full"
        viewBox="0 0 400 140"
        preserveAspectRatio="none"
      >
        <path
          d="M0 108 C 48 108, 62 46, 104 54 S 168 118, 214 78 S 286 22, 334 48 S 372 86, 400 40"
          fill="none"
          stroke="rgb(103 232 249 / 0.85)"
          strokeWidth="2"
        />
        <path
          d="M0 120 C 58 120, 78 78, 132 84 S 196 128, 248 96 S 320 58, 400 72"
          fill="none"
          stroke="rgb(96 165 250 / 0.7)"
          strokeWidth="1.5"
        />
      </svg>
      <div className="relative flex flex-wrap content-start gap-2 p-5">
        {DESK_MODULES.map((name) => (
          <span
            key={name}
            className="rounded-full border border-cyan-300/25 bg-[#0a0e1a]/75 px-2.5 py-1 text-[11px] font-medium tracking-wide text-cyan-100"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

function DeskCard({ variant, className }: { variant: "home" | "full"; className: string }) {
  const Title = variant === "full" ? "h2" : "h3";
  return (
    <Link
      href="/desk"
      id={variant === "full" ? "desk" : undefined}
      className={`group block overflow-hidden rounded-xl border border-cyan-400/35 bg-[#0f1729]/70 transition-colors hover:border-cyan-300/70 hover:bg-[#0f1729] ${className}`}
    >
      <div className="grid md:grid-cols-5">
        <div className="border-b border-blue-500/15 md:col-span-3 md:border-r md:border-b-0">
          <DeskArt />
        </div>
        <div className="flex flex-col justify-center gap-3 p-5 md:col-span-2 md:p-7">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.9)]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Live
            </span>
          </div>
          <Title className="text-2xl font-bold tracking-tight text-white">Moon Boys Desk</Title>
          <p className="text-sm leading-relaxed text-gray-400">
            Live macro liquidity, M2, Spot ETF flows, options, perps, DeFi, and sentiment.
          </p>
          <span className="mt-1 inline-flex items-center justify-center rounded-lg border border-blue-500/40 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-300 transition-colors group-hover:bg-blue-500/20 group-hover:text-blue-200">
            Launch Moon Boys Desk →
          </span>
        </div>
      </div>
    </Link>
  );
}

function ProductCard({ item, variant }: { item: CatalogueItem; variant: "home" | "full" }) {
  return (
    <ProductLink
      href={item.href}
      external={item.external}
      className="group flex flex-col overflow-hidden rounded-xl border border-blue-500/25 bg-[#0f1729]/60 transition-colors hover:border-cyan-400/50 hover:bg-[#0f1729]"
    >
      <article
        id={variant === "full" ? ANCHORS[item.id] : undefined}
        className="flex h-full flex-col scroll-mt-24"
      >
        <div className="relative aspect-video w-full overflow-hidden border-b border-blue-500/15 bg-[#0f1729]">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes={
              variant === "home"
                ? "(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                : "(min-width: 768px) 50vw, 100vw"
            }
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        <div className={`flex flex-1 flex-col gap-2 ${variant === "full" ? "p-5" : "p-4"}`}>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">{item.label}</h3>
            <span className="shrink-0 text-[11px] text-cyan-300/80">{item.kicker}</span>
          </div>
          {variant === "full" && item.author ? (
            <p className="text-xs text-gray-500">by @{item.author}</p>
          ) : null}
          <p
            className={`flex-1 text-xs leading-relaxed text-gray-400 ${
              variant === "home" ? "line-clamp-2" : ""
            }`}
          >
            {item.description}
          </p>
          {variant === "full" ? (
            <div className="flex flex-wrap gap-1">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className={`rounded-full border px-1.5 py-0.5 text-xs whitespace-nowrap ${tagClass(tag)}`}
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
          <span
            className={
              variant === "full"
                ? "mt-2 flex items-center justify-center rounded-lg border border-blue-500/40 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-300 transition-colors group-hover:bg-blue-500/20 group-hover:text-blue-200"
                : "text-xs font-semibold text-cyan-300"
            }
          >
            {item.cta}
          </span>
        </div>
      </article>
    </ProductLink>
  );
}

export function SoftwareCatalogue({ variant }: { variant: "home" | "full" }) {
  const grid =
    variant === "home"
      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      : "grid grid-cols-1 gap-4 md:grid-cols-2";
  const deskSpan = variant === "home" ? "sm:col-span-2 xl:col-span-4" : "md:col-span-2";

  return (
    <div className={grid}>
      <DeskCard variant={variant} className={deskSpan} />
      {ITEMS.map((item) => (
        <ProductCard key={item.id} item={item} variant={variant} />
      ))}
    </div>
  );
}
