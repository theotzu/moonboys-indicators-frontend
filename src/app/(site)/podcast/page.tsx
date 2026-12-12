import type { Metadata } from "next";
import Link from "next/link";
import { EpisodeThumbnail } from "@/components/EpisodeThumbnail";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { getPodcastEpisodes, PLAYLIST_ID, PODCAST_PLAYLIST_URL } from "@/lib/latestEpisode";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, publisherLd } from "@/lib/schema";

const title = "Moon Boys Podcast — Crypto Market Episodes";
const description =
  "Moon Boys Podcast episodes on crypto markets, macro, and the free Desk and Portfolio software.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/podcast",
});

export const revalidate = 1800;

export default async function PodcastPage() {
  const { episodes, stale } = await getPodcastEpisodes();

  return (
    <>
      <JsonLd
        data={graphLd([
          {
            "@type": "PodcastSeries",
            name: "Moon Boys Podcast",
            url: absoluteUrl("/podcast"),
            description,
            webFeed: `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST_ID}`,
            author: publisherLd(),
            publisher: publisherLd(),
            episode: episodes.map((episode) => ({
              "@type": "PodcastEpisode",
              name: episode.title,
              url: absoluteUrl(`/podcast/${episode.id}`),
            })),
          },
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Podcast", path: "/podcast" },
          ]),
        ])}
      />
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Podcast archive</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Moon Boys Podcast</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-300 md:text-base">
          Episodes on crypto markets and macro. Watch here or on YouTube, and read{" "}
          <Link href="/news" className="font-medium text-cyan-300 transition-colors hover:text-cyan-200">
            Moon Boys News
          </Link>{" "}
          for the written roundup.
        </p>

        {stale ? (
          <p
            role="status"
            className="mt-8 max-w-xl rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-200"
          >
            YouTube could not be reached just now, so this is the last episode on file.{" "}
            <a
              href={PODCAST_PLAYLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-2 hover:text-amber-100"
            >
              See the newest on YouTube
            </a>
            .
          </p>
        ) : null}

        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {episodes.map((episode) => (
            <li key={episode.id}>
              <Link
                href={`/podcast/${episode.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-blue-500/25 bg-[#0f1729]/60 transition-colors hover:border-cyan-400/50 hover:bg-[#0f1729]"
              >
                <div className="relative aspect-video w-full overflow-hidden border-b border-blue-500/15 bg-[#0f1729]">
                  <EpisodeThumbnail videoId={episode.id} src={episode.thumbnail} />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-white md:text-[15px]">
                    {episode.title}
                  </h2>
                  <div className="mt-auto flex items-center justify-between gap-3 text-xs">
                    {episode.publishedLabel ? (
                      <time dateTime={episode.published ?? undefined} className="text-gray-400">
                        {episode.publishedLabel}
                      </time>
                    ) : (
                      <span />
                    )}
                    <span className="shrink-0 font-semibold text-cyan-300 group-hover:text-cyan-200">
                      Episode page
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 text-center">
          <a
            href={PODCAST_PLAYLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-lg border border-cyan-400/60 px-8 py-3 font-bold text-cyan-300 transition-colors hover:bg-cyan-500/10"
          >
            Watch all episodes on YouTube
          </a>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
