import type { Metadata } from "next";

export const SITE_URL = "https://www.moonboyspod.com";
export const SITE_NAME = "Moon Boys";

export const DEFAULT_OG_IMAGE = "/og/moon-boys.jpg";
export const DEFAULT_OG_WIDTH = 1200;
export const DEFAULT_OG_HEIGHT = 630;
export const DEFAULT_OG_ALT =
  "Moon Boys — free crypto software, Moon Boys News, the podcast, and the Zero-G NFT collection";

export const HOME_TITLE = "Moon Boys — Free Crypto Software, Moon Boys News & Podcast";
export const HOME_DESCRIPTION =
  "Moon Boys News covers crypto and macro Monday to Saturday at 8:45 AM CT, with free Desk and Portfolio software, and the Moon Boys Podcast.";

export const RSS_TITLE = "Moon Boys News";
export const RSS_PATH = "/news/rss.xml";

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  publishedTime?: string;
};

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_ALT,
  imageWidth = image === DEFAULT_OG_IMAGE ? DEFAULT_OG_WIDTH : undefined,
  imageHeight = image === DEFAULT_OG_IMAGE ? DEFAULT_OG_HEIGHT : undefined,
  publishedTime,
}: PageMetaInput): Metadata {
  const imageEntry = {
    url: image,
    alt: imageAlt,
    ...(imageWidth ? { width: imageWidth } : {}),
    ...(imageHeight ? { height: imageHeight } : {}),
  };

  const shared = {
    title,
    description,
    url: path,
    siteName: SITE_NAME,
    images: [imageEntry],
  };

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      types: {
        "application/rss+xml": [{ url: RSS_PATH, title: RSS_TITLE }],
      },
    },
    openGraph:
      type === "article"
        ? { ...shared, type: "article", publishedTime }
        : { ...shared, type: "website" },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt: imageAlt }],
      creator: "@moonboyspodcast",
    },
  };
}
