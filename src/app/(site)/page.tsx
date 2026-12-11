import { TradingViewTicker } from "@/components/TradingViewWidget";
import Link from "next/link";
import { LatestEpisodes } from "@/components/LatestEpisode";
import { SiteFooter } from "@/components/SiteFooter";
import { SoftwareCatalogue } from "@/components/SoftwareCatalogue";

export default function HomePage() {
  return (
    <>
      <div className="border-b border-blue-500/20">
        <TradingViewTicker />
      </div>

      <section className="relative overflow-hidden px-6 py-20 md:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/15 blur-[120px]" />
          <div className="absolute top-1/2 left-1/3 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
            Crypto market intelligence
          </p>
          <h1 className="text-5xl font-extrabold leading-none tracking-tight sm:text-6xl md:text-7xl">
            Moon Boys{" "}
            <span className="bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
              Analytics
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-300 md:text-xl">
            Live macro and ETF tracking, market dashboards, and the trading software we ship.
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-gray-400">
            Moon Boys is a pod — a zone on the internet. We ship software.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/desk"
              className="rounded-lg bg-blue-500 px-8 py-3 font-bold text-white transition-colors hover:bg-blue-400"
            >
              Launch Moon Boys Desk
            </Link>
            <Link
              href="/analytics"
              className="rounded-lg border border-cyan-400/60 px-8 py-3 font-bold text-cyan-300 transition-colors hover:bg-cyan-500/10"
            >
              Explore Analytics & Tools
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="software-heading"
        className="mx-auto w-full max-w-6xl border-t border-blue-500/10 px-6 py-16"
      >
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-cyan-300">
              Live software
            </p>
            <h2 id="software-heading" className="text-3xl font-bold md:text-4xl">
              Analytics & tools
            </h2>
          </div>
          <p className="max-w-md text-sm text-gray-400 md:text-right">
            Macro dashboards, the flagship indicator, and the utilities beside them.
          </p>
        </div>
        <SoftwareCatalogue variant="home" />
      </section>

      <LatestEpisodes />
      <SiteFooter />
    </>
  );
}
