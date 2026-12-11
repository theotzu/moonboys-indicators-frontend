import Link from "next/link";
import { NewsItemCard } from "@/components/NewsIssue";
import { formatNewsDate, getNewsIssues } from "@/lib/news";

function ArchiveLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 text-sm ${className}`}>
      <Link href="/news" className="font-medium text-gray-300 transition-colors hover:text-cyan-300">
        Past issues
      </Link>
      <a href="/news/rss.xml" className="font-medium text-gray-300 transition-colors hover:text-cyan-300">
        RSS
      </a>
    </div>
  );
}

export function DailyNews() {
  const latestIssue = getNewsIssues()[0];

  if (!latestIssue) {
    return (
      <section
        id="news"
        aria-labelledby="daily-news-heading"
        className="scroll-mt-[72px] border-y border-cyan-400/25 bg-[#0c1424]"
      >
        <div className="mx-auto w-full max-w-6xl px-6 py-10">
          <div className="flex flex-col gap-5 rounded-xl border border-cyan-300/40 bg-[#10192e] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-300">Daily brief</p>
              <h2 id="daily-news-heading" className="mt-2 text-2xl font-bold tracking-tight text-white">
                Daily News
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-300">
                Crypto market roundups, published weekdays at 9 AM CT.
              </p>
            </div>
            <ArchiveLinks className="shrink-0" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="news"
      aria-labelledby="daily-news-heading"
      className="scroll-mt-[72px] border-y border-cyan-400/25 bg-[#0c1424]"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="daily-news-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
            Daily News
          </h2>
          <ArchiveLinks className="pb-1" />
        </div>

        <article className="overflow-hidden rounded-xl border border-cyan-300/40 bg-[#10192e] shadow-[0_0_48px_-16px_rgba(34,211,238,0.45)]">
          <div className="h-1 bg-gradient-to-r from-blue-400 to-cyan-300" />
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-cyan-300 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#041018]">
                Daily brief
              </span>
              <time
                dateTime={latestIssue.date}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200"
              >
                {formatNewsDate(latestIssue.date)}
              </time>
            </div>
            <h3 className="mt-4 text-2xl font-bold tracking-tight text-white md:text-3xl">{latestIssue.title}</h3>
            {latestIssue.summary ? (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-300">{latestIssue.summary}</p>
            ) : null}

            {latestIssue.items.length > 0 ? (
              <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {latestIssue.items.map((item, index) => (
                  <NewsItemCard key={`${item.headline}-${index}`} item={item} titleAs="h4" />
                ))}
              </ul>
            ) : null}

            <div className="mt-6 border-t border-blue-500/20 pt-5">
              <ArchiveLinks />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
