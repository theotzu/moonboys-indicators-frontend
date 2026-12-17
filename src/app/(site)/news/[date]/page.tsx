import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsIssueView } from "@/components/NewsIssue";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import {
  adjacentNewsEditions,
  editionThumbnailAlt,
  editionThumbnailDimensions,
  editionThumbnailUrl,
  formatNewsDateShort,
  getNewsEdition,
  listNewsDates,
  newsEditionTitle,
  newsPublishedDate,
} from "@/lib/news";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, newsArticleLd } from "@/lib/schema";

export const dynamicParams = false;

type NewsParams = { params: Promise<{ date: string }> };

export function generateStaticParams() {
  return listNewsDates().map((date) => ({ date }));
}

export async function generateMetadata({ params }: NewsParams): Promise<Metadata> {
  const { date } = await params;
  const edition = getNewsEdition(date);
  if (!edition) return {};
  const title = newsEditionTitle(edition);
  return pageMetadata({
    title,
    description: edition.summary ?? title,
    path: `/news/${edition.date}`,
    type: "article",
    publishedTime: newsPublishedDate(edition.date).toISOString(),
    image: editionThumbnailUrl(edition),
    imageAlt: editionThumbnailAlt(edition),
    imageWidth: editionThumbnailDimensions(edition).width,
    imageHeight: editionThumbnailDimensions(edition).height,
  });
}

export default async function NewsEditionPage({ params }: NewsParams) {
  const { date } = await params;
  const edition = getNewsEdition(date);
  if (!edition) notFound();

  const { newer, older } = adjacentNewsEditions(edition.date);

  return (
    <>
      <JsonLd
        data={graphLd([
          newsArticleLd(edition),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Moon Boys News", path: "/news" },
            { name: formatNewsDateShort(edition.date), path: `/news/${edition.date}` },
          ]),
        ])}
      />
      <div className="mx-auto w-full max-w-3xl px-6 pt-10 pb-6">
        <p className="mb-6">
          <Link
            href="/news"
            className="text-xs font-bold uppercase tracking-[0.22em] text-btc transition-colors hover:text-btc-hover"
          >
            Moon Boys News
          </Link>
        </p>
        <NewsIssueView issue={edition} heading="h1" />
        <nav aria-label="Other editions" className="mt-8 flex items-center justify-between gap-4 text-sm">
          {older ? (
            <Link
              href={`/news/${older.date}`}
              className="text-muted transition-colors hover:text-btc"
            >
              ← {formatNewsDateShort(older.date)}
            </Link>
          ) : (
            <span />
          )}
          {newer ? (
            <Link
              href={`/news/${newer.date}`}
              className="text-muted transition-colors hover:text-btc"
            >
              {formatNewsDateShort(newer.date)} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <div className="mt-10 text-center">
          <Link href="/news" className="text-sm text-faint transition-colors hover:text-muted">
            All Moon Boys News
          </Link>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
