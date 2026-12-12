import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { getEpisode, getPodcastEpisodes, PLAYLIST_ID } from "@/lib/latestEpisode";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd, publisherLd } from "@/lib/schema";

export const dynamicParams = true;
export const revalidate = 1800;

type EpisodeParams = { params: Promise<{ videoId: string }> };

export async function generateStaticParams() {
  const { episodes } = await getPodcastEpisodes();
  return episodes.map((episode) => ({ videoId: episode.id }));
}

export async function generateMetadata({ params }: EpisodeParams): Promise<Metadata> {
  const { videoId } = await params;
  const episode = await getEpisode(videoId);
  if (!episode) return {};
  const description = `${episode.title}. An episode of the Moon Boys Podcast.`;
  return pageMetadata({
    title: `${episode.title} — Moon Boys Podcast`,
    description,
    path: `/podcast/${episode.id}`,
    type: "website",
  });
}

export default async function PodcastEpisodePage({ params }: EpisodeParams) {
  const { videoId } = await params;
  const episode = await getEpisode(videoId);
  if (!episode) notFound();

  const description = `${episode.title}. An episode of the Moon Boys Podcast.`;
  const pagePath = `/podcast/${episode.id}`;

  return (
    <>
      <JsonLd
        data={graphLd([
          {
            "@type": "VideoObject",
            name: episode.title,
            description,
            thumbnailUrl: [`https://i.ytimg.com/vi/${episode.id}/hq720.jpg`],
            ...(episode.published ? { uploadDate: episode.published } : {}),
            embedUrl: `https://www.youtube.com/embed/${episode.id}`,
            contentUrl: episode.watchUrl,
            publisher: publisherLd(),
          },
          {
            "@type": "PodcastSeries",
            name: "Moon Boys Podcast",
            url: absoluteUrl("/podcast"),
            webFeed: `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST_ID}`,
            author: publisherLd(),
            publisher: publisherLd(),
          },
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Podcast", path: "/podcast" },
            { name: episode.title, path: pagePath },
          ]),
        ])}
      />
      <article className="mx-auto w-full max-w-3xl px-6 py-12">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
          <Link href="/podcast" className="transition-colors hover:text-cyan-200">
            Moon Boys Podcast
          </Link>
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">{episode.title}</h1>
        {episode.publishedLabel ? (
          <p className="mt-3 text-sm text-gray-400">
            <time dateTime={episode.published ?? undefined}>{episode.publishedLabel}</time>
          </p>
        ) : null}
        <div className="mt-6 overflow-hidden rounded-xl border border-blue-500/25 bg-black">
          <iframe
            className="aspect-video w-full"
            src={`https://www.youtube.com/embed/${episode.id}`}
            title={episode.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <p className="mt-4 text-sm leading-relaxed text-gray-300">{description}</p>
        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a
            href={episode.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-cyan-300 transition-colors hover:text-cyan-200"
          >
            Watch on YouTube
          </a>
          <Link href="/podcast" className="font-medium text-gray-400 transition-colors hover:text-cyan-300">
            All episodes
          </Link>
          <Link href="/news" className="font-medium text-gray-400 transition-colors hover:text-cyan-300">
            Moon Boys News
          </Link>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
