import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { INDICATORS } from "@/lib/indicators";
import { CREATOR_COMMAND_CENTRE } from "@/lib/creatorCommandCentre";
import { balancedGridClass, balancedGridItemClass } from "@/lib/gridBalance";
import { TOOLS } from "@/components/ToolCards";
import { ProductPreview, type ProductPreviewView } from "@/components/ProductPreview";

type StoreProduct = {
  id: string;
  title: string;
  description: string;
  href: string;
  external: boolean;
  views?: readonly ProductPreviewView[];
  image?: string;
  imageAlt?: string;
  imageClass?: string;
  badge?: string;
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

const DESK_VIEWS = [
  {
    id: "etf-flows",
    label: "ETF flows",
    src: "/previews/desk-etfs.webp",
    alt: "Moon Boys Desk Spot ETF flows with six flow tiles and Bitcoin and Ether ETF bar charts",
  },
  {
    id: "defi",
    label: "DeFi & stables",
    src: "/previews/desk-defi.webp",
    alt: "Moon Boys Desk DeFi and stables with stablecoin supply, DeFi TVL, and DEX volume and fees",
  },
  {
    id: "market",
    label: "Market",
    src: "/previews/desk-market.webp",
    alt: "Moon Boys Desk market stats, the top 50 by market cap, and trending searches",
  },
] as const satisfies readonly ProductPreviewView[];

const PORTFOLIO_VIEWS = [
  {
    id: "overview",
    label: "Overview",
    src: "/previews/portfolio-overview.webp",
    alt: "Moon Boys Portfolio demo holdings with an allocation donut and a positions table",
  },
  {
    id: "import-ai",
    label: "Import with AI",
    src: "/previews/portfolio-ai.webp",
    alt: "Moon Boys Portfolio Import with AI dialog with example JSON and an AI prompt",
  },
] as const satisfies readonly ProductPreviewView[];

const MARKET: StoreProduct[] = [
  {
    id: "desk",
    title: "Moon Boys Desk",
    description: "Live macro, ETF flows, options, perps, and sentiment.",
    href: "/desk",
    external: false,
    views: DESK_VIEWS,
  },
  {
    id: "portfolio",
    title: "Moon Boys Portfolio",
    description: "Crypto, stocks, and on-chain holdings in USD or CAD.",
    href: "/portfolio",
    external: false,
    views: PORTFOLIO_VIEWS,
  },
  {
    id: positionDesk.id,
    title: positionDesk.label,
    description: "Spot and leverage trades marked against live prices.",
    href: positionDesk.href,
    external: true,
    image: positionDesk.image,
    imageAlt: positionDesk.imageAlt,
  },
];

const CREATOR: StoreProduct[] = [
  {
    id: CREATOR_COMMAND_CENTRE.id,
    title: CREATOR_COMMAND_CENTRE.title,
    description: CREATOR_COMMAND_CENTRE.cardDescription,
    href: CREATOR_COMMAND_CENTRE.path,
    external: false,
    image: CREATOR_COMMAND_CENTRE.image,
    imageAlt: CREATOR_COMMAND_CENTRE.imageAlt,
    imageClass: "object-top",
    badge: CREATOR_COMMAND_CENTRE.badge,
  },
  {
    id: countdown.id,
    title: countdown.label,
    description: "A stream-starting-soon overlay for OBS.",
    href: countdown.href,
    external: true,
    image: countdown.image,
    imageAlt: countdown.imageAlt,
  },
];

const DESKTOP: StoreProduct[] = [
  {
    id: iconPack.id,
    title: iconPack.label,
    description: "60 folder icons for Windows, with apply and undo.",
    href: iconPack.href,
    external: false,
    image: iconPack.image,
    imageAlt: iconPack.imageAlt,
  },
  {
    id: line.id,
    title: line.label,
    description: "44, 125, and 200-day trend bands for any asset.",
    href: line.scriptUrl,
    external: true,
    image: line.image,
    imageAlt: `${line.label} preview`,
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

function CardCopy({ product }: { product: StoreProduct }) {
  return (
    <div className="flex flex-1 flex-col gap-2 p-4">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <h3 className="min-w-0 text-sm font-semibold leading-snug text-foreground">{product.title}</h3>
        <span className="shrink-0 rounded-full border border-em/40 bg-em-deep/35 px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap text-em">
          {product.badge ?? "Free"}
        </span>
      </div>
      <p className="line-clamp-1 text-xs leading-relaxed text-muted">{product.description}</p>
    </div>
  );
}

function StoreCard({ product }: { product: StoreProduct }) {
  if (product.views) {
    return (
      <article className="group/card flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_0_0_rgba(247,147,26,0)] transition-[background-color,border-color,box-shadow] duration-300 hover:border-btc/25 hover:bg-control hover:shadow-[0_0_32px_rgba(247,147,26,0.14)]">
        <ProductPreview href={product.href} title={product.title} views={product.views} />
        <ProductLink href={product.href} external={product.external} className="flex flex-1 flex-col">
          <CardCopy product={product} />
        </ProductLink>
      </article>
    );
  }

  return (
    <ProductLink
      href={product.href}
      external={product.external}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-btc/25 hover:bg-control"
    >
      <div className="relative aspect-video overflow-hidden border-b border-line bg-background">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.imageAlt ?? ""}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${product.imageClass ?? ""}`}
          />
        ) : null}
      </div>
      <CardCopy product={product} />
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
      <Heading className="text-center text-xs font-bold uppercase tracking-[0.18em] text-btc">{title}</Heading>
      <div className={balancedGridClass(products.length)}>
        {products.map((product, index) => (
          <div key={product.id} className={balancedGridItemClass(products.length, index)}>
            <StoreCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function SoftwareCatalogue({ heading = "h2" }: { heading?: "h2" | "h3" }) {
  return (
    <div className="flex flex-col gap-10">
      <Lane title="Market & Trading" products={MARKET} heading={heading} />
      <Lane title="Creator" products={CREATOR} heading={heading} />
      <Lane title="Desktop & Indicators" products={DESKTOP} heading={heading} />
    </div>
  );
}
