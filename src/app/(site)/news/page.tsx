import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { NewsArchiveFilter } from "@/components/NewsArchiveFilter";
import { SiteFooter } from "@/components/SiteFooter";
import {
  editionThumbnailAlt,
  editionThumbnailDimensions,
  editionThumbnailUrl,
  getLatestNewsEdition,
  listNewsEditions,
} from "@/lib/news";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, newsArticleLd } from "@/lib/schema";

const title = "Moon Boys News — Crypto & Macro Roundups";
const description =
  "Moon Boys News: crypto and macro roundups, published Monday to Saturday at 8:45 AM CT.";

export async function generateMetadata(): Promise<Metadata> {
  const latest = getLatestNewsEdition();
  return pageMetadata({
    title,
    description,
    path: "/news",
    ...(latest
      ? {
          image: editionThumbnailUrl(latest),
          imageAlt: editionThumbnailAlt(latest),
          imageWidth: editionThumbnailDimensions(latest).width,
          imageHeight: editionThumbnailDimensions(latest).height,
        }
      : {}),
  });
}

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
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-btc">
              Monday to Saturday · 8:45 AM CT
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Moon Boys <span className="text-btc">News</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
              Crypto and macro roundups, published Monday to Saturday at 8:45 AM CT.
            </p>
          </div>
          <a
            href="/news/rss.xml"
            className="shrink-0 pb-1 text-xs font-medium text-faint transition-colors hover:text-btc"
          >
            RSS
          </a>
        </div>

        {editions.length > 0 ? (
          <NewsArchiveFilter editions={editions} />
        ) : (
          <div className="rounded-xl border border-line bg-surface px-6 py-12 text-center">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">
              Moon Boys News publishes Monday to Saturday at 8:45 AM CT. Check back shortly for
              the next briefing.
            </p>
          </div>
        )}

        <div className="mt-16 text-center">
          <Link href="/" className="text-sm text-faint transition-colors hover:text-muted">
            ← Home
          </Link>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
