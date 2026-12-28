import type { MetadataRoute } from "next";
import { getPodcastEpisodes } from "@/lib/latestEpisode";
import { listNewsEditions } from "@/lib/news";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const editions = listNewsEditions();
  const { episodes } = await getPodcastEpisodes();

  const staticPaths = [
    "/",
    "/news",
    "/desk",
    "/desk/m2",
    "/portfolio",
    "/position-desk",
    "/software",
    "/podcast",
    "/icons",
    "/privacy",
  ];

  const pages: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    changeFrequency:
      path === "/" || path === "/news" ? "daily" : path === "/privacy" ? "yearly" : "weekly",
    priority: path === "/" ? 1 : path === "/privacy" ? 0.3 : 0.8,
  }));

  for (const edition of editions) {
    pages.push({
      url: `${SITE_URL}/news/${edition.date}`,
      lastModified: edition.date,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  for (const episode of episodes) {
    const published = episode.published ? new Date(episode.published) : undefined;
    pages.push({
      url: `${SITE_URL}/podcast/${episode.id}`,
      lastModified: published && !Number.isNaN(published.getTime()) ? published : undefined,
      changeFrequency: "weekly",
      priority: 0.5,
    });
  }

  pages.push({
    url: `${SITE_URL}/zero-g-syndicate`,
    changeFrequency: "weekly",
    priority: 0.8,
  });
  pages.push({
    url: `${SITE_URL}/mint`,
    changeFrequency: "weekly",
    priority: 0.7,
  });

  return pages;
}
