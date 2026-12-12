import { SOCIAL_LINKS } from "@/lib/socials";
import {
  absoluteUrl,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import {
  editionLabelFor,
  newsEditionTitle,
  newsPublishedDate,
  type NewsIssue,
} from "@/lib/news";

export function publisherLd() {
  return {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/moon-boys-mark.png"),
    },
  };
}

export function siteGraphLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/moon-boys-mark.png"),
        },
        sameAs: SOCIAL_LINKS.map((link) => link.href),
      },
    ],
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function graphLd(nodes: object[]) {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}

export function newsArticleLd(issue: NewsIssue) {
  const published = newsPublishedDate(issue.date).toISOString();
  return {
    "@type": "NewsArticle",
    headline: newsEditionTitle(issue),
    description: issue.summary,
    datePublished: published,
    dateModified: published,
    articleSection: editionLabelFor(issue) ?? "Moon Boys News",
    author: publisherLd(),
    publisher: publisherLd(),
    image: [absoluteUrl(DEFAULT_OG_IMAGE)],
    mainEntityOfPage: absoluteUrl(`/news/${issue.date}`),
  };
}

export function softwareAppLd(input: { name: string; description: string; path: string }) {
  return {
    "@type": "SoftwareApplication",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function collectionLd(input: {
  name: string;
  description: string;
  path: string;
  items: { name: string; url: string }[];
}) {
  return {
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: input.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: item.url,
      })),
    },
  };
}
