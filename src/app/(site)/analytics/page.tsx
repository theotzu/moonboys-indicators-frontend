import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SoftwareCatalogue } from "@/components/SoftwareCatalogue";

const title = "Moon Boys Analytics";
const description =
  "Crypto market intelligence and trading software from Moon Boys. Moon Boys Desk tracks live macro liquidity, M2, spot ETF flows, options, perps, DeFi, and sentiment, alongside Moon Boys Line, Position Desk, Stream Countdown, and the Folder Emoji Icon Pack.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/analytics" },
  openGraph: {
    title,
    description,
    url: "/analytics",
  },
  twitter: {
    title,
    description,
  },
};

export default function AnalyticsPage() {
  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-6">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
            Software
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            Moon Boys <span className="text-cyan-300">Analytics</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-400 md:text-base">
            Live dashboards and trading software. Macro liquidity, ETF flows, the
            flagship indicator, and the tools we ship.
          </p>
        </div>

        <SoftwareCatalogue variant="full" />

        <div className="mt-16 text-center">
          <Link
            href="/"
            className="text-sm text-gray-500 transition-colors hover:text-gray-300"
          >
            ← Home
          </Link>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
