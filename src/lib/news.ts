import fs from "node:fs";
import path from "node:path";

const NEWS_DIR = path.join(process.cwd(), "data", "news");
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATED_FILE_RE = /^(\d{4}-\d{2}-\d{2})\.json$/;
const LATEST_FILE = "latest.json";

export type RelatedToolHref = "/desk" | "/desk/m2" | "/portfolio";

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
  /** Optional hand-set tool link. Keyword matching fills this in when it is absent. */
  relatedTool?: {
    href: RelatedToolHref;
    label: string;
  };
};

export type NewsIssue = {
  date: string;
  title: string;
  summary?: string;
  /** Shown beside the date. Saturday editions fall back to "Weekend Update". */
  editionLabel?: string;
  items: NewsItem[];
};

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
    items,
  };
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
  return parseIssue(data, file);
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

export function isSaturdayEdition(date: string): boolean {
  if (!DATE_RE.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 6;
}

export function editionLabelFor(issue: Pick<NewsIssue, "date" | "editionLabel">): string | undefined {
  if (issue.editionLabel) return issue.editionLabel;
  if (isSaturdayEdition(issue.date)) return "Weekend Update";
  return undefined;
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

export function formatNewsDateShort(date: string): string {
  if (!DATE_RE.test(date)) return date;
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** Document title, for example `Moon Boys News — Dec 12, 2026 (Weekend Update): …`. */
export function newsEditionTitle(issue: NewsIssue): string {
  const label = editionLabelFor(issue);
  const when = formatNewsDateShort(issue.date);
  const stamp = label ? `${when} (${label})` : when;
  return `Moon Boys News — ${stamp}: ${issue.title}`;
}

/** 9:00 AM America/Chicago on the briefing date. */
export function newsPublishedDate(date: string): Date {
  const standard = new Date(`${date}T15:00:00Z`);
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      hour: "numeric",
      hourCycle: "h23",
    }).format(standard),
  );
  const utcHour = hour === 9 ? "15" : "14";
  return new Date(`${date}T${utcHour}:00:00Z`);
}
