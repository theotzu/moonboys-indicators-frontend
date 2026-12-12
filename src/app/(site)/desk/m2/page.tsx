import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, softwareAppLd } from "@/lib/schema";

const title = "Global M2 & Liquidity — Moon Boys Desk";
const description =
  "Track global M2 money supply and macro liquidity in Moon Boys Desk, the free crypto macro dashboard.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/desk/m2",
  image: "/previews/desk-market.webp",
  imageAlt: "Moon Boys Desk market stats, where global M2 and macro liquidity sit beside the tape",
  imageWidth: 2560,
  imageHeight: 1600,
});

const linkClass = "font-medium text-cyan-300 transition-colors hover:text-cyan-200";

export default function DeskM2Page() {
  return (
    <>
      <JsonLd
        data={graphLd([
          softwareAppLd({
            name: "Global M2 & Liquidity",
            description,
            path: "/desk/m2",
          }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Moon Boys Desk", path: "/desk" },
            { name: "Global M2 & Liquidity", path: "/desk/m2" },
          ]),
        ])}
      />
      <article className="mx-auto w-full max-w-3xl px-6 py-12">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Moon Boys Desk</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">
          Global M2 <span className="text-cyan-300">& Liquidity</span>
        </h1>
        <p className="mt-4 text-base leading-relaxed text-gray-300">
          Global M2 is the broad money supply of the major economies added together. Moon Boys Desk
          tracks it for free, next to spot ETF flows, rates, and risk sentiment.
        </p>
        <Link
          href="/desk"
          className="mt-6 inline-flex items-center justify-center rounded-lg border border-cyan-400/60 px-6 py-3 text-sm font-bold text-cyan-300 transition-colors hover:bg-cyan-500/10"
        >
          Open Moon Boys Desk
        </Link>
        <figure className="mt-8 overflow-hidden rounded-xl border border-blue-500/25 bg-[#070b16]">
          <Image
            src="/previews/desk-market.webp"
            alt="Moon Boys Desk market view with stats, the top coins by market cap, and trending searches"
            width={2560}
            height={1600}
            className="h-auto w-full"
          />
        </figure>
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-gray-300 md:text-base">
          <p>
            Liquidity does not reprice every coin on a quiet afternoon. It changes the room those
            coins trade in. Expanding money supply has lined up with easier conditions for Bitcoin
            and other risk assets. Contracting supply has lined up with thinner rallies and deeper
            pullbacks. Desk keeps the series in view so the regime is not a guess.
          </p>
          <p>
            The live numbers are inside Moon Boys Desk, which runs in the browser. This page is the
            map: what global M2 is, why it sits beside ETF flows, and where to open the board. The
            preview above is the market view from that same desk.
          </p>
          <p>
            Browse the rest of the{" "}
            <Link href="/software" className={linkClass}>
              free software
            </Link>{" "}
            or read{" "}
            <Link href="/news" className={linkClass}>
              Moon Boys News
            </Link>{" "}
            for the Monday to Saturday roundup at 9 AM CT.
          </p>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
