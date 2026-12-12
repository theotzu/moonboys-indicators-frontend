import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { TOOLS } from "@/components/ToolCards";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { INDICATORS } from "@/lib/indicators";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { breadcrumbLd, collectionLd, graphLd } from "@/lib/schema";

const title = "Free Crypto Software & Tools | Moon Boys";
const description =
  "Free Moon Boys tools: Desk, global M2 and liquidity, Portfolio, Position Desk, Moon Boys Line, Stream Countdown, and the Folder Emoji Icon Pack.";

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

const GROUPS: { id: string; title: string; products: SoftwareProduct[] }[] = [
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
        title: "Global M2 & Liquidity",
        description: "Global money supply and liquidity inside Moon Boys Desk.",
        href: "/desk/m2",
        external: false,
        image: "/previews/desk-market.webp",
        imageAlt: "Moon Boys Desk market view used for global M2 and liquidity",
      },
      {
        title: "Moon Boys Portfolio",
        description: "Crypto, stocks, and on-chain holdings in USD or CAD.",
        href: "/portfolio",
        external: false,
        image: "/previews/portfolio-overview.webp",
        imageAlt: "Moon Boys Portfolio overview with holdings and allocation",
      },
      {
        title: positionDesk.label,
        description: "Spot and leverage trades marked against live prices.",
        href: positionDesk.href,
        external: true,
        image: positionDesk.image,
        imageAlt: positionDesk.imageAlt,
      },
    ],
  },
  {
    id: "creator-desktop-indicators",
    title: "Creator, Desktop & Indicators",
    products: [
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
        description: "43 folder icons for Windows, with apply and undo.",
        href: iconPack.href,
        external: false,
        image: iconPack.image,
        imageAlt: iconPack.imageAlt,
      },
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
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Free tools</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Software</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-300 md:text-base">
          Moon Boys software is free. The show gives away a macro desk, a portfolio tracker, a
          TradingView trend script, a position sheet, a stream countdown, and a Windows folder icon
          pack. The web tools run in the browser. Nothing on this page is paid.
        </p>
        <div className="mt-10 flex flex-col gap-10">
          {GROUPS.map((group) => (
            <section key={group.id} className="flex flex-col gap-4" aria-labelledby={group.id}>
              <h2
                id={group.id}
                className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300"
              >
                {group.title}
              </h2>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {group.products.map((product) => {
                  const card = (
                    <>
                      <div className="relative aspect-video overflow-hidden border-b border-blue-500/15 bg-[#070b16]">
                        <Image
                          src={product.image}
                          alt={product.imageAlt}
                          fill
                          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-sm font-semibold leading-snug text-white">{product.title}</h3>
                          <span className="shrink-0 rounded-full border border-cyan-300/35 bg-cyan-400/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-cyan-200">
                            Free
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-gray-400">{product.description}</p>
                      </div>
                    </>
                  );
                  const className =
                    "group flex h-full flex-col overflow-hidden rounded-xl border border-blue-500/25 bg-[#0f1729]/70 transition-colors hover:border-cyan-300/60 hover:bg-[#0f1729]";
                  return (
                    <li key={product.href}>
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
        <p className="mt-10 text-sm text-gray-400">
          Market roundups publish Monday to Saturday at 9 AM CT on{" "}
          <Link href="/news" className="font-medium text-cyan-300 transition-colors hover:text-cyan-200">
            Moon Boys News
          </Link>
          .
        </p>
      </div>
      <SiteFooter />
    </>
  );
}
