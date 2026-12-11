import type { Metadata } from "next";
import Link from "next/link";
import { NewsIssueView } from "@/components/NewsIssue";
import { SiteFooter } from "@/components/SiteFooter";
import { formatNewsDate, getNewsIssues } from "@/lib/news";

const description =
  "Daily crypto market roundups from Moon Boys, published weekdays at 9 AM CT.";

export const metadata: Metadata = {
  title: "News",
  description,
  alternates: {
    canonical: "/news",
    types: {
      "application/rss+xml": "/news/rss.xml",
    },
  },
  openGraph: {
    title: "News — Moon Boys",
    description,
    url: "/news",
  },
  twitter: {
    title: "News — Moon Boys",
    description,
  },
};

export default function NewsPage() {
  const issues = getNewsIssues();
  const [latest, ...older] = issues;

  return (
    <>
      <div className="mx-auto w-full max-w-3xl px-6 pt-10 pb-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
              Daily briefing
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Moon Boys <span className="text-cyan-300">News</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-gray-400 md:text-base">
              Crypto market roundups, published weekdays at 9 AM CT.
            </p>
          </div>
          <a
            href="/news/rss.xml"
            className="shrink-0 pb-1 text-xs font-medium text-gray-500 transition-colors hover:text-cyan-300"
          >
            RSS
          </a>
        </div>

        {latest ? (
          <NewsIssueView issue={latest} />
        ) : (
          <div className="rounded-xl border border-blue-500/25 bg-[#0f1729]/60 px-6 py-12 text-center">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-gray-300">
              Daily crypto market roundups published weekdays at 9 AM CT — check back shortly
              for today&apos;s briefing
            </p>
          </div>
        )}

        {older.length > 0 ? (
          <section className="mt-12" aria-labelledby="previous-briefings">
            <h2 id="previous-briefings" className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-gray-400">
              Previous briefings
            </h2>
            <ul className="flex flex-col gap-3">
              {older.map((issue) => (
                <li key={issue.date}>
                  <Link
                    href={`/news/${issue.date}`}
                    className="block rounded-xl border border-blue-500/20 bg-[#0f1729]/40 px-5 py-4 transition-colors hover:border-cyan-400/40 hover:bg-[#0f1729]"
                  >
                    <time
                      dateTime={issue.date}
                      className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300/80"
                    >
                      {formatNewsDate(issue.date)}
                    </time>
                    <p className="mt-1 text-sm font-semibold text-white">{issue.title}</p>
                    {issue.summary ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-400">
                        {issue.summary}
                      </p>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-16 text-center">
          <Link href="/" className="text-sm text-gray-500 transition-colors hover:text-gray-300">
            ← Home
          </Link>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
