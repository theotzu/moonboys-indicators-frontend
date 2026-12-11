import type { Metadata } from "next";
import Link from "next/link";
import { NewsIssueView } from "@/components/NewsIssue";
import { SiteFooter } from "@/components/SiteFooter";
import { getCurrentNews } from "@/lib/news";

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
  const latest = getCurrentNews();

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
