import type { Metadata } from "next";
import Link from "next/link";
import { EmbeddedTool } from "@/components/EmbeddedTool";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { getLatestNewsEdition } from "@/lib/news";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, softwareAppLd } from "@/lib/schema";

const title = "Moon Boys Desk — Live Crypto Macro, M2 & ETF Flows";
const description =
  "Free live crypto macro dashboard for global M2, liquidity, spot ETF flows, options, perps, DeFi, and sentiment.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/desk",
  image: "/previews/desk-etfs.webp",
  imageAlt: "Moon Boys Desk spot ETF flows for Bitcoin and Ether",
  imageWidth: 2560,
  imageHeight: 1600,
});

const linkClass = "font-medium text-btc transition-colors hover:text-btc-hover";

export default function DeskPage() {
  const latest = getLatestNewsEdition();

  return (
    <>
      <JsonLd
        data={graphLd([
          softwareAppLd({ name: "Moon Boys Desk", description, path: "/desk" }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Moon Boys Desk", path: "/desk" },
          ]),
        ])}
      />
      <EmbeddedTool
        name="Moon Boys Desk"
        src="https://moon-boys-desk.vercel.app"
        externalHref="https://moon-boys-desk.vercel.app"
        layout="document"
      />
      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">What Desk tracks</h2>
        <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted md:text-base">
          <p>
            Moon Boys Desk is free crypto macro software in the browser. It tracks global M2
            money supply, liquidity, spot Bitcoin and Ether ETF flows, options, perpetual futures,
            DeFi, and market sentiment on one screen, so the backdrop is visible before a chart.
          </p>
          <p>
            Global M2 adds up the broad money supply of the major economies. Expanding liquidity
            has usually meant easier conditions for risk assets. Contracting liquidity has usually
            meant thinner rallies. Desk places that series next to ETF creations and redemptions,
            funding, and positioning, which gives a price move a macro context.
          </p>
          <p>
            Spot ETF flows show whether the Bitcoin and Ether funds took in or paid out cash.
            Options and perps show how leverage is leaning. DeFi covers stablecoin supply, value
            locked, and exchange volume. Sentiment is there for the days when the tape and the mood
            disagree.
          </p>
          <p>
            The desk above is live and free. Open{" "}
            <Link href="/desk/m2" className={linkClass}>
              Global M2 and liquidity
            </Link>{" "}
            for the money-supply view, see the rest of the{" "}
            <Link href="/software" className={linkClass}>
              free software
            </Link>
            , or read the latest{" "}
            <Link href={latest ? `/news/${latest.date}` : "/news"} className={linkClass}>
              Moon Boys News
            </Link>{" "}
            for the Monday to Saturday roundup.
          </p>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
