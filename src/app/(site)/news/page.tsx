import type { Metadata } from "next";
import Link from "next/link";
import { EditionLabel, NewsIssueView } from "@/components/NewsIssue";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { editionLabelFor, formatNewsDate, getLatestNewsEdition, listNewsEditions } from "@/lib/news";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, newsArticleLd } from "@/lib/schema";

const title = "Moon Boys News — Crypto & Macro Roundups";
const description =
  "Moon Boys News: crypto and macro roundups, published Monday to Saturday at 9 AM CT.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/news",
});

export default function NewsPage() {
  const editions = listNewsEditions();
  const latest = getLatestNewsEdition();

  return (
    <>
      {latest ? (
        <JsonLd
          data={graphLd([
            newsArticleLd(latest),
            breadcrumbLd([
              { name: "Home", path: "/" },
              { name: "Moon Boys News", path: "/news" },
            ]),
          ])}
        />
      ) : null}
      <div className="mx-auto w-full max-w-3xl px-6 pt-10 pb-6">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
              Monday to Saturday · 9 AM CT
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Moon Boys <span className="text-cyan-300">News</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-gray-400 md:text-base">
              Crypto and macro roundups, published Monday to Saturday at 9 AM CT.
            </p>
          </div>
          <a
            href="/news/rss.xml"
            className="shrink-0 pb-1 text-xs font-medium text-gray-500 transition-colors hover:text-cyan-300"
          >
            RSS
          </a>
        </div>

        {editions.length > 0 ? (
          <div className="flex flex-col gap-16">
            {editions.map((issue) => (
              <section key={issue.date} aria-labelledby={`news-${issue.date}`} className="scroll-mt-24">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2
                      id={`news-${issue.date}`}
                      className="text-xl font-bold tracking-tight text-white md:text-2xl"
                    >
                      <time dateTime={issue.date}>{formatNewsDate(issue.date)}</time>
                    </h2>
                    <EditionLabel label={editionLabelFor(issue)} />
                  </div>
                  <Link
                    href={`/news/${issue.date}`}
                    className="text-xs font-medium text-gray-500 transition-colors hover:text-cyan-300"
                  >
                    View edition →
                  </Link>
                </div>
                <NewsIssueView issue={issue} heading="h3" showDate={false} />
              </section>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-blue-500/25 bg-[#0f1729]/60 px-6 py-12 text-center">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-gray-300">
              Moon Boys News publishes Monday to Saturday at 9 AM CT. Check back shortly for
              the next briefing.
            </p>
          </div>
        )}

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
