import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { INDICATORS } from "@/lib/indicators";
import { TOOLS } from "@/components/ToolCards";

const DESK_MODULES = ["Liquidity", "M2", "ETF flows", "Options", "Perps", "DeFi", "Sentiment"] as const;
const PORTFOLIO_MODULES = ["Crypto", "Stocks", "On-chain", "USD", "CAD"] as const;

type StoreProduct = {
  id: string;
  title: string;
  description: string;
  href: string;
  external: boolean;
  preview: "desk" | "portfolio" | "image";
  image?: string;
  imageAlt?: string;
};

function tool(id: string) {
  const match = TOOLS.find((entry) => entry.id === id);
  if (!match) throw new Error(`Missing tool ${id}`);
  return match;
}

function indicator(id: string) {
  const match = INDICATORS.find((entry) => entry.id === id);
  if (!match) throw new Error(`Missing indicator ${id}`);
  return match;
}

const line = indicator("moon-boys-line");
const positionDesk = tool("position-desk");
const countdown = tool("stream-countdown");
const iconPack = tool("folder-emoji-icon-pack");

const MARKET: StoreProduct[] = [
  {
    id: "desk",
    title: "Moon Boys Desk",
    description: "Live macro, ETF flows, options, perps, and sentiment.",
    href: "/desk",
    external: false,
    preview: "desk",
  },
  {
    id: "portfolio",
    title: "Moon Boys Portfolio",
    description: "Crypto, stocks, and on-chain holdings in USD or CAD.",
    href: "/portfolio",
    external: false,
    preview: "portfolio",
  },
  {
    id: line.id,
    title: line.label,
    description: "44, 125, and 200-day trend bands for any asset.",
    href: line.scriptUrl,
    external: true,
    preview: "image",
    image: line.image,
    imageAlt: `${line.label} preview`,
  },
  {
    id: positionDesk.id,
    title: positionDesk.label,
    description: "Spot and leverage trades marked against live prices.",
    href: positionDesk.href,
    external: true,
    preview: "image",
    image: positionDesk.image,
    imageAlt: positionDesk.imageAlt,
  },
];

const CREATOR: StoreProduct[] = [
  {
    id: countdown.id,
    title: countdown.label,
    description: "A stream-starting-soon overlay for OBS.",
    href: countdown.href,
    external: true,
    preview: "image",
    image: countdown.image,
    imageAlt: countdown.imageAlt,
  },
  {
    id: iconPack.id,
    title: iconPack.label,
    description: "43 folder icons for Windows, with apply and undo.",
    href: iconPack.href,
    external: false,
    preview: "image",
    image: iconPack.image,
    imageAlt: iconPack.imageAlt,
  },
];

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
    <div className="absolute inset-0 overflow-hidden bg-[#070b16]" aria-hidden="true">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_0%,rgba(34,211,238,0.18),transparent_52%),radial-gradient(ellipse_at_100%_100%,rgba(59,130,246,0.24),transparent_48%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.14) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <svg className="absolute inset-x-0 bottom-0 h-24 w-full" viewBox="0 0 400 140" preserveAspectRatio="none">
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
      <div className="relative flex flex-wrap content-start gap-2 p-4">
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

function PortfolioArt() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#070b16]" aria-hidden="true">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_0%,rgba(34,211,238,0.16),transparent_50%),radial-gradient(ellipse_at_0%_100%,rgba(59,130,246,0.22),transparent_46%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.14) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div className="relative flex h-full flex-col justify-between gap-4 p-4">
        <div className="flex flex-wrap content-start gap-2">
          {PORTFOLIO_MODULES.map((name) => (
            <span
              key={name}
              className="rounded-full border border-cyan-300/25 bg-[#0a0e1a]/75 px-2.5 py-1 text-[11px] font-medium tracking-wide text-cyan-100"
            >
              {name}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex h-2 overflow-hidden rounded-full bg-white/5">
            <span className="w-[46%] bg-cyan-300/80" />
            <span className="w-[32%] bg-blue-400/80" />
            <span className="w-[22%] bg-blue-200/50" />
          </div>
          <div className="flex justify-between text-[11px] font-medium tracking-wide text-gray-400">
            <span>USD</span>
            <span>CAD</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StoreCard({ product }: { product: StoreProduct }) {
  return (
    <ProductLink
      href={product.href}
      external={product.external}
      className="group flex flex-col overflow-hidden rounded-xl border border-blue-500/25 bg-[#0f1729]/70 transition-colors hover:border-cyan-300/60 hover:bg-[#0f1729]"
    >
      <div className="relative aspect-video overflow-hidden border-b border-blue-500/15 bg-[#070b16]">
        {product.preview === "desk" ? <DeskArt /> : null}
        {product.preview === "portfolio" ? <PortfolioArt /> : null}
        {product.preview === "image" && product.image ? (
          <Image
            src={product.image}
            alt={product.imageAlt ?? ""}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold leading-snug text-white">{product.title}</h3>
          <span className="shrink-0 rounded-full border border-cyan-300/35 bg-cyan-400/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-cyan-200">
            Free
          </span>
        </div>
        <p className="line-clamp-1 text-xs leading-relaxed text-gray-400">{product.description}</p>
      </div>
    </ProductLink>
  );
}

function Lane({
  title,
  products,
  heading,
}: {
  title: string;
  products: StoreProduct[];
  heading: "h2" | "h3";
}) {
  const Heading = heading;
  return (
    <section className="flex flex-col gap-4">
      <Heading className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">{title}</Heading>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => (
          <StoreCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export function SoftwareCatalogue({ heading = "h2" }: { heading?: "h2" | "h3" }) {
  return (
    <div className="flex flex-col gap-10">
      <Lane title="Market & Trading" products={MARKET} heading={heading} />
      <Lane title="Creator & Desktop" products={CREATOR} heading={heading} />
    </div>
  );
}
