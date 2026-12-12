import Link from "next/link";
import { EditionLabel, NewsItemCard } from "@/components/NewsIssue";
import { editionLabelFor, formatNewsDate, getLatestNewsEdition } from "@/lib/news";

function RssLink({ className = "" }: { className?: string }) {
  return (
    <a
      href="/news/rss.xml"
      className={`text-sm font-medium text-gray-300 transition-colors hover:text-cyan-300 ${className}`}
    >
      RSS
    </a>
  );
}

export function DailyNews() {
  const latestIssue = getLatestNewsEdition();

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
                Moon Boys News
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-300">
                Crypto and macro roundups, published Monday to Saturday at 9 AM CT.
              </p>
            </div>
            <RssLink className="shrink-0" />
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
          <div>
            <h2 id="daily-news-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
              Moon Boys News
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Crypto and macro roundups, Monday to Saturday at 9 AM CT.
            </p>
          </div>
          <RssLink className="pb-1" />
        </div>

        <article className="overflow-hidden rounded-xl border border-cyan-300/40 bg-[#10192e] shadow-[0_0_48px_-16px_rgba(34,211,238,0.45)]">
          <div className="h-1 bg-gradient-to-r from-blue-400 to-cyan-300" />
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-cyan-300 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#041018]">
                Daily brief
              </span>
              <Link
                href={`/news/${latestIssue.date}`}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200 transition-colors hover:text-white"
              >
                <time dateTime={latestIssue.date}>{formatNewsDate(latestIssue.date)}</time>
              </Link>
              <EditionLabel label={editionLabelFor(latestIssue)} />
            </div>
            <h3 className="mt-4 text-2xl font-bold tracking-tight text-white md:text-3xl">{latestIssue.title}</h3>
            {latestIssue.summary ? (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-300">{latestIssue.summary}</p>
            ) : null}

            {latestIssue.items.length > 0 ? (
              <ul className="mt-6 columns-1 gap-4 md:columns-2">
                {latestIssue.items.map((item, index) => (
                  <NewsItemCard key={`${item.headline}-${index}`} item={item} titleAs="h4" />
                ))}
              </ul>
            ) : null}

          </div>
        </article>
      </div>
    </section>
  );
}
