import { DailyNews } from "@/components/DailyNews";
import { TradingViewTicker } from "@/components/TradingViewWidget";
import { LatestEpisodes } from "@/components/LatestEpisode";
import { SiteFooter } from "@/components/SiteFooter";
import { SoftwareCatalogue } from "@/components/SoftwareCatalogue";

const HERO_LINKS = [
  { label: "Software", href: "#tools" },
  { label: "News", href: "#news" },
  { label: "Podcast", href: "#podcast" },
] as const;

export default function HomePage() {
  return (
    <>
      <div className="border-b border-blue-500/20">
        <TradingViewTicker />
      </div>

      <section className="relative overflow-hidden px-6 py-12 md:py-16">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/15 blur-[120px]" />
          <div className="absolute top-1/2 left-1/3 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <h1 className="text-balance text-5xl font-extrabold leading-none tracking-tight sm:text-6xl md:text-7xl">
            <span className="bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
              Moon Boys Pod
            </span>
          </h1>
          <p className="mt-5 text-lg font-medium tracking-tight text-gray-100 sm:text-xl md:text-2xl">
            {HERO_LINKS.map(({ label, href }, index) => (
              <span key={href}>
                {index > 0 ? " " : null}
                <a
                  href={href}
                  className="rounded-sm transition-colors hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                >
                  {label}
                </a>
                .
              </span>
            ))}
          </p>
        </div>
      </section>

      <section
        id="tools"
        aria-labelledby="software-heading"
        className="mx-auto w-full max-w-6xl scroll-mt-[72px] border-t border-blue-500/10 px-6 py-16"
      >
        <h2 id="software-heading" className="mb-8 text-3xl font-bold md:text-4xl">
          Software
        </h2>
        <SoftwareCatalogue heading="h3" />
      </section>

      <DailyNews />
      <LatestEpisodes />
      <SiteFooter />
    </>
  );
}
