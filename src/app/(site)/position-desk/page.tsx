import type { Metadata } from "next";
import Link from "next/link";
import { EmbeddedTool } from "@/components/EmbeddedTool";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { getLatestNewsEdition } from "@/lib/news";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, softwareAppLd } from "@/lib/schema";

const title = "Moon Boys Position Desk — Spot & Leverage Trades";
const description =
  "Track spot and leverage trades marked to live prices, with liquidation prices and profit and loss. No sign-up. Your data stays in the browser.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/position-desk",
  image: "/tools/position-desk.jpg",
  imageAlt: "Position Desk preview: total portfolio value above spot and leverage trade tables",
  imageWidth: 960,
  imageHeight: 540,
});

const linkClass = "font-medium text-btc transition-colors hover:text-btc-hover";

export default function PositionDeskPage() {
  const latest = getLatestNewsEdition();

  return (
    <>
      <JsonLd
        data={graphLd([
          softwareAppLd({ name: "Position Desk", description, path: "/position-desk" }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Position Desk", path: "/position-desk" },
          ]),
        ])}
      />
      <EmbeddedTool name="Position Desk" src="https://position-desk.vercel.app" />
      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          What Position Desk tracks
        </h2>
        <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted md:text-base">
          <p>
            Position Desk marks spot and leverage trades to live prices. It shows the liquidation
            price and the profit or loss on each line. There is no sign-up and no exchange login.
            The numbers stay in the browser.
          </p>
          <p>
            The desk above is live and free, on this site. Open{" "}
            <Link href="/portfolio" className={linkClass}>
              Moon Boys Portfolio
            </Link>{" "}
            for holdings in USD or CAD, or{" "}
            <Link href="/desk" className={linkClass}>
              Moon Boys Desk
            </Link>{" "}
            for the macro backdrop. The rest of the free tools are on the{" "}
            <Link href="/software" className={linkClass}>
              software page
            </Link>
            , and{" "}
            <Link href={latest ? `/news/${latest.date}` : "/news"} className={linkClass}>
              Moon Boys News
            </Link>{" "}
            is the Monday to Saturday roundup.
          </p>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
