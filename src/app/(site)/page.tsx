import { Suspense } from "react";
import { AuthNotice } from "@/components/AuthNotice";
import { DailyNews } from "@/components/DailyNews";
import { TradingViewTicker } from "@/components/TradingViewWidget";
import { LatestEpisodes } from "@/components/LatestEpisode";
import { SiteFooter } from "@/components/SiteFooter";
import { SoftwareCatalogue } from "@/components/SoftwareCatalogue";

const HERO_LINKS = [
  { label: "News", href: "#news" },
  { label: "Software", href: "#tools" },
  { label: "Podcast", href: "#podcast" },
] as const;

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <AuthNotice />
      </Suspense>
      <div className="border-b border-line">
        <TradingViewTicker />
      </div>

      <section className="relative overflow-hidden px-6 py-12 md:py-16">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-btc/14 blur-[120px]" />
          <div className="absolute top-1/2 left-1/3 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-em/10 blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <h1 className="text-balance text-5xl font-extrabold leading-none tracking-tight sm:text-6xl md:text-7xl">
            <span className="text-foreground">
              Moon Boys Pod
            </span>
          </h1>
          <p className="mt-5 text-lg font-medium tracking-tight text-foreground sm:text-xl md:text-2xl">
            {HERO_LINKS.map(({ label, href }, index) => (
              <span key={href}>
                {index > 0 ? " " : null}
                <a
                  href={href}
                  className="rounded-sm transition-colors hover:text-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-btc"
                >
                  {label}
                </a>
                .
              </span>
            ))}
          </p>
        </div>
      </section>

      <DailyNews />

      <section
        id="tools"
        aria-labelledby="software-heading"
        className="mx-auto w-full max-w-6xl scroll-mt-[72px] px-6 py-16"
      >
        <div className="mb-8 text-center">
          <h2 id="software-heading" className="text-3xl font-bold md:text-4xl">
            Software
          </h2>
        </div>
        <SoftwareCatalogue heading="h3" />
      </section>

      <LatestEpisodes />
      <SiteFooter />
    </>
  );
}
