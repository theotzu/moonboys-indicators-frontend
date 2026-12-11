import fs from "node:fs";
import path from "node:path";

const NEWS_DIR = path.join(process.cwd(), "data", "news");
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type NewsLink = {
  label: string;
  url: string;
};

export type NewsItem = {
  emoji?: string;
  headline: string;
  body?: string;
  url?: string;
  source?: string;
  links?: NewsLink[];
  avatar?: string;
  authorHandle?: string;
  image?: string;
};

export type NewsIssue = {
  date: string;
  title: string;
  summary?: string;
  items: NewsItem[];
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

    items.push({
      emoji: optionalString(item.emoji),
      headline,
      body: optionalString(item.body),
      url: optionalUrl(item.url),
      source: optionalString(item.source),
      links: links.length > 0 ? links : undefined,
      avatar: optionalUrl(item.avatar),
      authorHandle: optionalString(item.authorHandle),
      image: optionalUrl(item.image),
    });
  }

  return {
    date,
    title,
    summary: optionalString(record.summary),
    items,
  };
}

const LATEST_FILE = "latest.json";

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
  return parseIssue(data, file);
}

/** The one current brief. `latest.json` is canonical; a dated file is only a handoff fallback. */
export function getCurrentNews(): NewsIssue | undefined {
  const files = jsonFiles();
  if (files.includes(LATEST_FILE)) return readIssueFile(LATEST_FILE);

  const dated = files
    .filter((name) => name !== LATEST_FILE)
    .map(readIssueFile)
    .sort((a, b) => b.date.localeCompare(a.date));
  return dated[0];
}

export function formatNewsDate(date: string): string {
  if (!DATE_RE.test(date)) return date;
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
