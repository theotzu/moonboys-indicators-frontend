import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SLIDES_PRESENTER_TOOL } from "@/lib/slidesPresenterTool";
import { INDICATORS } from "@/lib/indicators";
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
    description: "Holdings + leverage trades, liquidation and ROE tracking.",
    href: "/portfolio",
    external: false,
    views: PORTFOLIO_VIEWS,
  },
  {
    id: positionDesk.id,
    title: positionDesk.label,
    description: "Spot and leverage trades marked against live prices.",
    href: "/position-desk",
    external: false,
    image: positionDesk.image,
    imageAlt: positionDesk.imageAlt,
  },
];

const CREATOR: StoreProduct[] = [
  SLIDES_PRESENTER_TOOL,
  {
    id: countdown.id,
    title: countdown.label,
    description: "A stream-starting-soon overlay for OBS.",
    href: countdown.href,
    external: true,
    image: countdown.image,
    imageAlt: countdown.imageAlt,
  },
  {
    id: iconPack.id,
    title: iconPack.label,
    description: "60 folder icons for Windows, with apply and undo.",
    href: iconPack.href,
    external: false,
    image: iconPack.image,
    imageAlt: iconPack.imageAlt,
  },
];

const INDICATOR_PRODUCTS: StoreProduct[] = [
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

const GRID_CLASS = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";
const CENTERED_ROW_CLASS = "flex flex-wrap justify-center gap-4";
const CENTERED_CARD_CLASS =
  "flex w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]";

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
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold leading-snug text-foreground">{product.title}</h3>
        <span className="shrink-0 rounded-full border border-em/40 bg-em-deep/35 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-em">
          Free
        </span>
      </div>
      <p className="line-clamp-2 text-xs leading-relaxed text-muted">{product.description}</p>
    </div>
  );
}

function StoreCard({ product }: { product: StoreProduct }) {
  if (product.views) {
    return (
      <article className="group/card flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_0_0_rgba(247,147,26,0)] transition-[background-color,border-color,box-shadow] duration-300 hover:border-btc/25 hover:bg-control hover:shadow-[0_0_32px_rgba(247,147,26,0.14)]">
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
      className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-btc/25 hover:bg-control"
    >
      <div
        className={`relative overflow-hidden border-b border-line bg-background ${
          product.image === SLIDES_PRESENTER_TOOL.image ? "aspect-[16/10]" : "aspect-video"
        }`}
      >
        {product.image ? (
          <Image
            src={product.image}
            alt={product.imageAlt ?? ""}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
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
  centered = false,
}: {
  title: string;
  products: StoreProduct[];
  heading: "h2" | "h3";
  centered?: boolean;
}) {
  const Heading = heading;
  return (
    <section className="flex flex-col gap-4">
      <Heading className="text-center text-xs font-bold uppercase tracking-[0.18em] text-btc">{title}</Heading>
      {centered ? (
        <div className={CENTERED_ROW_CLASS}>
          {products.map((product) => (
            <div key={product.id} className={CENTERED_CARD_CLASS}>
              <StoreCard product={product} />
            </div>
          ))}
        </div>
      ) : (
        <div className={GRID_CLASS}>
          {products.map((product) => (
            <StoreCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export function SoftwareCatalogue({ heading = "h2" }: { heading?: "h2" | "h3" }) {
  return (
    <div className="flex flex-col gap-10">
      <Lane title="Market & Trading" products={MARKET} heading={heading} />
      <Lane title="Creator & Desktop" products={CREATOR} heading={heading} />
      <Lane title="Indicators" products={INDICATOR_PRODUCTS} heading={heading} centered />
    </div>
  );
}
