import type { Metadata } from "next";
import Link from "next/link";
import { EmbeddedTool } from "@/components/EmbeddedTool";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { getLatestNewsEdition } from "@/lib/news";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, softwareAppLd } from "@/lib/schema";

const title = "Moon Boys Portfolio — Free Crypto & Stock Tracker";
const description =
  "Free crypto and stock portfolio tracker with live prices, leverage trades, liquidation, and ROE. Totals in USD or CAD. Holdings stay in your browser.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/portfolio",
  image: "/previews/portfolio-overview.webp",
  imageAlt: "Moon Boys Portfolio demo holdings with an allocation chart and a positions table",
  imageWidth: 2560,
  imageHeight: 1600,
});

const linkClass = "font-medium text-btc transition-colors hover:text-btc-hover";

export default function PortfolioPage() {
  const latest = getLatestNewsEdition();

  return (
    <>
      <JsonLd
        data={graphLd([
          softwareAppLd({ name: "Moon Boys Portfolio", description, path: "/portfolio" }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Moon Boys Portfolio", path: "/portfolio" },
          ]),
        ])}
      />
      <EmbeddedTool name="Moon Boys Portfolio" src="https://moon-boys-portfolio.vercel.app" />
      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">What Portfolio tracks</h2>
        <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted md:text-base">
          <p>
            Moon Boys Portfolio is a free tracker for crypto, stocks, and on-chain holdings, plus
            leverage trades with liquidation and ROE. Totals can be shown in USD or CAD. Positions
            stay in the browser. There is no account and no exchange login, and the tool does not
            ask for keys.
          </p>
          <p>
            Type a holding in directly, or use Import with AI to turn a plain list into the
            positions table. The overview shows the allocation mix and a live value for each line,
            so a wallet, a brokerage account, and a coin stack can sit in one view. Prices come
            from public markets. The numbers you enter stay on your machine.
          </p>
          <p>
            The page is a way to read what you own. It does not send orders. Open{" "}
            <Link href="/desk" className={linkClass}>
              Moon Boys Desk
            </Link>{" "}
            when you want the macro backdrop: global M2, liquidity, and spot ETF flows behind
            those holdings. Every Moon Boys tool is free, and the full set is listed on the{" "}
            <Link href="/software" className={linkClass}>
              software page
            </Link>
            .
          </p>
          <p>
            When a coin, a stock, or a macro print moves the book,{" "}
            <Link href={latest ? `/news/${latest.date}` : "/news"} className={linkClass}>
              Moon Boys News
            </Link>{" "}
            is the roundup of what changed. It is published Monday to Saturday at 9 AM CT, and the
            latest edition sits one click away from the holdings above.
          </p>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
