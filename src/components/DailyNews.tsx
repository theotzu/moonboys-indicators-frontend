import Link from "next/link";
import type { NewsItem } from "@/lib/news";
import { formatNewsDate, getNewsIssues } from "@/lib/news";

const HOMEPAGE_ITEM_LIMIT = 8;

function ExternalAnchor({ href, className, children }: { href: string; className: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

function NewsItemCard({ item }: { item: NewsItem }) {
  return (
    <li className="flex gap-3 rounded-lg border border-blue-500/25 bg-[#070b16]/80 p-4">
      {item.emoji ? (
        <span className="mt-0.5 w-6 shrink-0 text-center text-lg leading-none" aria-hidden="true">
          {item.emoji}
        </span>
      ) : (
        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" aria-hidden="true" />
      )}
      <div className="min-w-0">
        <h4 className="text-sm font-semibold leading-snug text-white">
          {item.url ? (
            <ExternalAnchor href={item.url} className="transition-colors hover:text-cyan-200">
              {item.headline}
            </ExternalAnchor>
          ) : (
            item.headline
          )}
        </h4>
        {item.body ? <p className="mt-1 text-xs leading-relaxed text-gray-300">{item.body}</p> : null}
        {item.source || item.links?.length ? (
          <p className="mt-2 flex flex-wrap items-center gap-2">
            {item.source ? (
              item.url ? (
                <ExternalAnchor
                  href={item.url}
                  className="text-xs font-medium text-cyan-300/90 transition-colors hover:text-cyan-200"
                >
                  {item.source}
                </ExternalAnchor>
              ) : (
                <span className="text-xs text-gray-500">{item.source}</span>
              )
            ) : null}
            {item.links?.map((link) => (
              <ExternalAnchor
                key={`${link.label}-${link.url}`}
                href={link.url}
                className="rounded-full border border-cyan-300/35 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-medium leading-snug text-cyan-100 transition-colors hover:border-cyan-200/70 hover:bg-cyan-400/20 hover:text-white"
              >
                {link.label}
              </ExternalAnchor>
            ))}
          </p>
        ) : null}
      </div>
    </li>
  );
}

export function DailyNews() {
  const latestIssue = getNewsIssues()[0];

  if (!latestIssue) {
    return (
      <section aria-labelledby="daily-news-heading" className="border-y border-cyan-400/25 bg-[#0c1424]">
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
            <div className="flex shrink-0 items-center gap-4">
              <Link
                href="/news"
                className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-bold text-[#041018] transition-colors hover:bg-cyan-200"
              >
                All issues
              </Link>
              <a
                href="/news/rss.xml"
                className="text-sm font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
              >
                RSS
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const shown = latestIssue.items.slice(0, HOMEPAGE_ITEM_LIMIT);
  const hiddenCount = latestIssue.items.length - shown.length;

  return (
    <section aria-labelledby="daily-news-heading" className="border-y border-cyan-400/25 bg-[#0c1424]">
      <div className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="daily-news-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
            Daily News
          </h2>
          <div className="flex items-center gap-4 pb-1 text-sm">
            <Link href="/news" className="font-medium text-gray-300 transition-colors hover:text-cyan-300">
              All issues
            </Link>
            <a href="/news/rss.xml" className="font-medium text-gray-300 transition-colors hover:text-cyan-300">
              RSS
            </a>
          </div>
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

            {shown.length > 0 ? (
              <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
                {shown.map((item, index) => (
                  <NewsItemCard key={`${item.headline}-${index}`} item={item} />
                ))}
              </ul>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-blue-500/20 pt-5">
              <Link
                href={`/news/${latestIssue.date}`}
                className="inline-flex items-center rounded-lg bg-cyan-300 px-4 py-2 text-sm font-bold text-[#041018] transition-colors hover:bg-cyan-200"
              >
                Full brief →
              </Link>
              {hiddenCount > 0 ? (
                <p className="text-xs text-gray-400">{hiddenCount} more in the full brief</p>
              ) : null}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
