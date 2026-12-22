import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { TOOLS } from "@/components/ToolCards";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SLIDES_PRESENTER_TOOL } from "@/lib/slidesPresenterTool";
import { INDICATORS } from "@/lib/indicators";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { breadcrumbLd, collectionLd, graphLd } from "@/lib/schema";

const title = "Free Crypto Software & Tools | Moon Boys";
const description =
  "Free Moon Boys tools: Desk, Portfolio, Position Desk, Moon Boys Line, Stream Countdown, the Folder Emoji Icon Pack, and Slides Presenter Dark Mode for Prompter.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/software",
  image: "/previews/desk-market.webp",
  imageAlt: "Moon Boys Desk, one of the free tools on Moon Boys",
  imageWidth: 2560,
  imageHeight: 1600,
});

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

const positionDesk = tool("position-desk");
const countdown = tool("stream-countdown");
const iconPack = tool("folder-emoji-icon-pack");
const line = indicator("moon-boys-line");

type SoftwareProduct = {
  title: string;
  description: string;
  href: string;
  external: boolean;
  image: string;
  imageAlt: string;
};

const GRID_CLASS = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";
const CENTERED_ROW_CLASS = "flex flex-wrap justify-center gap-4";
const CENTERED_CARD_CLASS =
  "w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]";

const GROUPS: {
  id: string;
  title: string;
  products: SoftwareProduct[];
  centered?: boolean;
}[] = [
  {
    id: "market-trading",
    title: "Market & Trading",
    products: [
      {
        title: "Moon Boys Desk",
        description: "Live macro, ETF flows, options, perps, DeFi, and sentiment.",
        href: "/desk",
        external: false,
        image: "/previews/desk-etfs.webp",
        imageAlt: "Moon Boys Desk spot ETF flows",
      },
      {
        title: "Moon Boys Portfolio",
        description: "Holdings + leverage trades, liquidation and ROE tracking.",
        href: "/portfolio",
        external: false,
        image: "/previews/portfolio-overview.webp",
        imageAlt: "Moon Boys Portfolio overview with holdings and allocation",
      },
      {
        title: positionDesk.label,
        description: "Spot and leverage trades marked against live prices.",
        href: "/position-desk",
        external: false,
        image: positionDesk.image,
        imageAlt: positionDesk.imageAlt,
      },
    ],
  },
  {
    id: "creator-desktop",
    title: "Creator & Desktop",
    products: [
      SLIDES_PRESENTER_TOOL,
      {
        title: countdown.label,
        description: "A stream-starting-soon overlay for OBS.",
        href: countdown.href,
        external: true,
        image: countdown.image,
        imageAlt: countdown.imageAlt,
      },
      {
        title: iconPack.label,
        description: "60 folder icons for Windows, with apply and undo.",
        href: iconPack.href,
        external: false,
        image: iconPack.image,
        imageAlt: iconPack.imageAlt,
      },
    ],
  },
  {
    id: "indicators",
    title: "Indicators",
    centered: true,
    products: [
      {
        title: line.label,
        description: "44, 125, and 200-day trend bands for any asset.",
        href: line.scriptUrl,
        external: true,
        image: line.image,
        imageAlt: `${line.label} chart preview`,
      },
    ],
  },
];

const PRODUCTS = GROUPS.flatMap((group) => group.products);

export default function SoftwarePage() {
  return (
    <>
      <JsonLd
        data={graphLd([
          collectionLd({
            name: "Moon Boys Software",
            description,
            path: "/software",
            items: PRODUCTS.map((product) => ({
              name: product.title,
              url: absoluteUrl(product.href),
            })),
          }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Software", path: "/software" },
          ]),
        ])}
      />
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-btc">Free tools</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Software</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
          Moon Boys software is free. The show gives away a macro desk, a portfolio tracker
          with leverage trades, Position Desk, a TradingView trend script, a stream countdown,
          a Windows folder icon pack, and dark Google Slides speaker notes for prompters. Nothing
          on this page is paid.
        </p>
        <div className="mt-10 flex flex-col gap-10">
          {GROUPS.map((group) => (
            <section key={group.id} className="flex flex-col gap-4" aria-labelledby={group.id}>
              <h2
                id={group.id}
                className={`text-xs font-bold uppercase tracking-[0.18em] text-btc${
                  group.centered ? " text-center" : ""
                }`}
              >
                {group.title}
              </h2>
              <ul className={group.centered ? CENTERED_ROW_CLASS : GRID_CLASS}>
                {group.products.map((product) => {
                  const card = (
                    <>
                      <div
                        className={`relative overflow-hidden border-b border-line bg-background ${
                          product.image === SLIDES_PRESENTER_TOOL.image
                            ? "aspect-[16/10]"
                            : "aspect-video"
                        }`}
                      >
                        <Image
                          src={product.image}
                          alt={product.imageAlt}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-sm font-semibold leading-snug text-foreground">{product.title}</h3>
                          <span className="shrink-0 rounded-full border border-em/40 bg-em-deep/35 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-em">
                            Free
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-muted">{product.description}</p>
                      </div>
                    </>
                  );
                  const className =
                    "group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-btc/25 hover:bg-control";
                  return (
                    <li
                      key={product.href}
                      className={group.centered ? CENTERED_CARD_CLASS : undefined}
                    >
                      {product.external ? (
                        <a href={product.href} target="_blank" rel="noopener noreferrer" className={className}>
                          {card}
                        </a>
                      ) : (
                        <Link href={product.href} className={className}>
                          {card}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <p className="mt-10 text-sm text-muted">
          Market roundups publish Monday to Saturday at 8:45 AM CT on{" "}
          <Link href="/news" className="font-medium text-btc transition-colors hover:text-btc-hover">
            Moon Boys News
          </Link>
          .
        </p>
      </div>
      <SiteFooter />
    </>
  );
}
