import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsIssueView } from "@/components/NewsIssue";
import { SiteFooter } from "@/components/SiteFooter";
import { getNewsIssue, getNewsIssues } from "@/lib/news";

type NewsDateParams = { date: string };

export function generateStaticParams() {
  return getNewsIssues().map((issue) => ({ date: issue.date }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<NewsDateParams>;
}): Promise<Metadata> {
  const { date } = await params;
  const issue = getNewsIssue(date);
  if (!issue) return { title: "News" };

  const description = issue.summary ?? issue.title;
  return {
    title: issue.title,
    description,
    alternates: { canonical: `/news/${issue.date}` },
    openGraph: {
      title: `${issue.title} — Moon Boys`,
      description,
      url: `/news/${issue.date}`,
    },
    twitter: {
      title: `${issue.title} — Moon Boys`,
      description,
    },
  };
}

export default async function NewsDatePage({
  params,
}: {
  params: Promise<NewsDateParams>;
}) {
  const { date } = await params;
  const issue = getNewsIssue(date);
  if (!issue) notFound();

  return (
    <>
      <div className="mx-auto w-full max-w-3xl px-6 pt-10 pb-6">
        <p className="mb-6">
          <Link href="/news" className="text-sm text-gray-500 transition-colors hover:text-cyan-300">
            ← All briefings
          </Link>
        </p>
        <NewsIssueView issue={issue} heading="h1" />
        <p className="mt-8 text-center">
          <a
            href="/news/rss.xml"
            className="text-xs font-medium text-gray-500 transition-colors hover:text-cyan-300"
          >
            RSS
          </a>
        </p>
      </div>
      <SiteFooter />
    </>
  );
}
