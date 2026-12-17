import fs from "node:fs";
import path from "node:path";
import {
  editionThumbnailPath,
  type NewsIssue,
  type NewsItem,
  type SubstackArticle,
  type SubstackQuickHit,
  type SubstackSection,
} from "./newsPresent";

export type {
  NewsIssue,
  NewsItem,
  NewsLink,
  NewsTopic,
  RelatedToolHref,
} from "./newsPresent";
export {
  NEWS_TOPICS,
  TOPIC_EMOJI,
  discordBrief,
  discordBriefParts,
  substackHtml,
  substackPlain,
  editionLabelFor,
  editionPosterBadge,
  editionThumbnailAlt,
  editionThumbnailPath,
  editionThumbnailUrl,
  editionPreview,
  editionShareUrl,
  formatNewsDate,
  formatNewsDateShort,
  isSaturdayEdition,
  newsEditionTitle,
  newsItemTopic,
  newsPublishedDate,
  storyCountLabel,
  stripLeadingEmoji,
} from "./newsPresent";

const NEWS_DIR = path.join(process.cwd(), "data", "news");
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATED_FILE_RE = /^(\d{4}-\d{2}-\d{2})\.json$/;
const LATEST_FILE = "latest.json";

const RELATED_TOOLS: Record<string, NonNullable<NewsItem["relatedTool"]>> = {
  desk: { href: "/desk", label: "Track macro on Desk →" },
  m2: { href: "/desk/m2", label: "Track M2 & macro on Desk →" },
  portfolio: { href: "/portfolio", label: "Track in Portfolio →" },
};

function optionalString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function optionalUrl(value: unknown): string | undefined {
  const raw = optionalString(value);
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function parseRelatedTool(value: unknown): NewsItem["relatedTool"] {
  if (typeof value === "string") return RELATED_TOOLS[value];
  if (!value || typeof value !== "object") return undefined;
  const row = value as Record<string, unknown>;
  const href = optionalString(row.href);
  const label = optionalString(row.label);
  if ((href === "/desk" || href === "/desk/m2" || href === "/portfolio") && label) {
    return { href, label };
  }
  return undefined;
}

function parseStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const text = optionalString(entry);
    return text ? [text] : [];
  });
}

function parseSubstackArticle(value: unknown): SubstackArticle | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  const intro = parseStringList(record.intro);
  const sections: SubstackSection[] = Array.isArray(record.sections)
    ? record.sections.flatMap((section) => {
        if (!section || typeof section !== "object") return [];
        const row = section as Record<string, unknown>;
        const heading = optionalString(row.heading);
        const paragraphs = parseStringList(row.paragraphs);
        if (!heading || paragraphs.length === 0) return [];
        return [{ heading, paragraphs }];
      })
    : [];
  const quickHits: SubstackQuickHit[] = Array.isArray(record.quickHits)
    ? record.quickHits.flatMap((hit) => {
        if (!hit || typeof hit !== "object") return [];
        const row = hit as Record<string, unknown>;
        const text = optionalString(row.text);
        if (!text) return [];
        const url = optionalString(row.url);
        const label = optionalString(row.label);
        return [{ text, ...(url ? { url } : {}), ...(label ? { label } : {}) }];
      })
    : [];
  if (intro.length === 0 && sections.length === 0) return undefined;
  return {
    intro,
    sections,
    ...(quickHits.length > 0 ? { quickHits } : {}),
  };
}

function parseIssue(data: unknown, file: string): NewsIssue {
  if (!data || typeof data !== "object") {
    throw new Error(`data/news/${file} is not a JSON object`);
  }

  const record = data as Record<string, unknown>;
  const date = optionalString(record.date);
  const title = optionalString(record.title);

  if (!date || !DATE_RE.test(date)) {
    throw new Error(`data/news/${file} needs a date in YYYY-MM-DD form`);
  }
  if (!title) {
    throw new Error(`data/news/${file} needs a title`);
  }
  if (!Array.isArray(record.items)) {
    throw new Error(`data/news/${file} needs an items array`);
  }

  const items: NewsItem[] = [];
  for (const entry of record.items) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const headline = optionalString(item.headline);
    if (!headline) continue;

    const links = Array.isArray(item.links)
      ? item.links.flatMap((link) => {
          if (!link || typeof link !== "object") return [];
          const row = link as Record<string, unknown>;
          const label = optionalString(row.label);
          const url = optionalUrl(row.url);
          return label && url ? [{ label, url }] : [];
        })
      : [];

    const relatedTool = parseRelatedTool(item.relatedTool);

    items.push({
      emoji: optionalString(item.emoji),
      topic: optionalString(item.topic),
      headline,
      body: optionalString(item.body),
      url: optionalUrl(item.url),
      source: optionalString(item.source),
      links: links.length > 0 ? links : undefined,
      avatar: optionalUrl(item.avatar),
      authorHandle: optionalString(item.authorHandle),
      image: optionalUrl(item.image),
      relatedTool,
    });
  }

  return {
    date,
    title,
    summary: optionalString(record.summary),
    editionLabel: optionalString(record.editionLabel),
    thumbnail: optionalString(record.thumbnail),
    substackArticle: parseSubstackArticle(record.substackArticle),
    items,
  };
}

/** Pixel size of a static cover, or the generated 1200×630 PNG. */
export function editionThumbnailDimensions(
  issue: Pick<NewsIssue, "date" | "thumbnail">,
): { width: number; height: number } {
  const thumbnailPath = editionThumbnailPath(issue);
  return measurePublicImage(thumbnailPath) ?? { width: 1200, height: 630 };
}

function measurePublicImage(publicPath: string): { width: number; height: number } | undefined {
  if (!publicPath.startsWith("/news-thumbnails/")) return undefined;
  const filename = publicPath.slice("/news-thumbnails/".length);
  if (!/^[\w.-]+$/.test(filename)) return undefined;
  const file = path.join(process.cwd(), "public", "news-thumbnails", filename);
  let bytes: Buffer;
  try {
    bytes = fs.readFileSync(file);
  } catch {
    return undefined;
  }
  if (bytes.length >= 24 && bytes[0] === 0x89 && bytes.toString("ascii", 1, 4) === "PNG") {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  let index = 2;
  while (index + 9 < bytes.length) {
    if (bytes[index] !== 0xff) break;
    const marker = bytes[index + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { width: bytes.readUInt16BE(index + 7), height: bytes.readUInt16BE(index + 5) };
    }
    if (marker === 0xd8 || marker === 0xd9) {
      index += 2;
      continue;
    }
    const length = bytes.readUInt16BE(index + 2);
    if (length < 2) break;
    index += 2 + length;
  }
  return undefined;
}

/** Remember a static cover so client code does not have to read the disk. */
function withResolvedThumbnail(issue: NewsIssue): NewsIssue {
  const resolved = editionThumbnailPath(issue);
  if (!resolved.startsWith("/news-thumbnails/")) return issue;
  if (issue.thumbnail === resolved) return issue;
  return { ...issue, thumbnail: resolved };
}

function jsonFiles(): string[] {
  if (!fs.existsSync(NEWS_DIR)) return [];
  return fs.readdirSync(NEWS_DIR).filter((name) => name.endsWith(".json"));
}

function readIssueFile(file: string): NewsIssue {
  const raw = fs.readFileSync(path.join(NEWS_DIR, file), "utf8");
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`data/news/${file} is not valid JSON`);
  }
  return withResolvedThumbnail(parseIssue(data, file));
}

/**
 * Dated `YYYY-MM-DD.json` files are the archive. `latest.json` is the live
 * brief and wins when it shares a date with an archive file.
 */
export function listNewsEditions(): NewsIssue[] {
  const byDate = new Map<string, NewsIssue>();
  const files = jsonFiles();

  for (const file of files.filter((name) => DATED_FILE_RE.test(name)).sort()) {
    const issue = readIssueFile(file);
    const filenameDate = file.slice(0, 10);
    const existing = byDate.get(issue.date);
    if (!existing || filenameDate === issue.date) {
      byDate.set(issue.date, issue);
    }
  }

  if (files.includes(LATEST_FILE)) {
    const latest = readIssueFile(LATEST_FILE);
    byDate.set(latest.date, latest);
  }

  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export function listNewsDates(): string[] {
  return listNewsEditions().map((issue) => issue.date);
}

export function getNewsEdition(date: string): NewsIssue | undefined {
  if (!DATE_RE.test(date)) return undefined;
  return listNewsEditions().find((issue) => issue.date === date);
}

export function getLatestNewsEdition(): NewsIssue | undefined {
  return listNewsEditions()[0];
}

/** @deprecated Prefer getLatestNewsEdition. Kept so older call sites keep working. */
export function getCurrentNews(): NewsIssue | undefined {
  return getLatestNewsEdition();
}

export function adjacentNewsEditions(date: string): {
  newer?: NewsIssue;
  older?: NewsIssue;
} {
  const editions = listNewsEditions();
  const index = editions.findIndex((issue) => issue.date === date);
  if (index === -1) return {};
  return {
    newer: editions[index - 1],
    older: editions[index + 1],
  };
}

