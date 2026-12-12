import { SITE_URL } from "./seo";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type RelatedToolHref = "/desk" | "/desk/m2" | "/portfolio";

export type NewsLink = {
  label: string;
  url: string;
};

export type NewsItem = {
  emoji?: string;
  /** Optional hand-set tag. When absent, the topic is classified from the copy. */
  topic?: string;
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

export const NEWS_TOPICS = ["Crypto", "Macro", "AI", "Markets", "Security"] as const;
export type NewsTopic = (typeof NEWS_TOPICS)[number];

/** Used in the Discord brief when an item has no emoji of its own. */
export const TOPIC_EMOJI: Record<NewsTopic, string> = {
  Crypto: "🪙",
  Macro: "🏛️",
  AI: "🤖",
  Markets: "📈",
  Security: "🔒",
};

/**
 * First match wins. Security, macro, and named AI or market subjects beat a
 * passing crypto mention. A bare "AI" does not override a crypto lead.
 */
const TOPIC_RULES: { topic: NewsTopic; pattern: RegExp }[] = [
  {
    topic: "Security",
    pattern:
      /\b(ledgers?|hacks?|hackers?|hacked|hacking|exploits?|cryptograph\w*|flaws?|vulnerabilit\w*|breaches|breached|breach|compromis\w*|drainers?|cyber-?attacks?)\b/i,
  },
  {
    topic: "Macro",
    pattern: /\b(fed|cpi|inflation|treasury|liquidity|m2|rates?|basis points|federal reserve)\b/i,
  },
  {
    topic: "AI",
    pattern: /\b(openai|chatgpt|gpt|llms?|anthropic|nvidia|gemini|claude|grok)\b/i,
  },
  {
    topic: "Markets",
    pattern: /\b(gamestop|nasdaq|s&p|earnings|kospi|dow)\b/i,
  },
  {
    topic: "Crypto",
    pattern:
      /\b(btc|eth|sol|bitcoin|ethereum|solana|crypto(?:currency)?|etfs?|defi|tokens?|stablecoins?|zcash|staking|satoshi)\b/i,
  },
  {
    topic: "AI",
    pattern: /\bai\b/i,
  },
  {
    topic: "Markets",
    pattern: /\b(stocks?|equit(?:y|ies)|shares?|oil|crude)\b/i,
  },
];

const LEADING_EMOJI_RE =
  /^(?:(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic})(?:\uFE0F|\uFE0E)?(?:\u200D(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})(?:\uFE0F|\uFE0E)?)*)+\s*/u;

function utcDate(date: string): Date | undefined {
  if (!DATE_RE.test(date)) return undefined;
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function isSaturdayEdition(date: string): boolean {
  const parsed = utcDate(date);
  return parsed ? parsed.getUTCDay() === 6 : false;
}

export function editionLabelFor(issue: Pick<NewsIssue, "date" | "editionLabel">): string | undefined {
  if (issue.editionLabel) return issue.editionLabel;
  if (isSaturdayEdition(issue.date)) return "Weekend Update";
  return undefined;
}

export function formatNewsDate(date: string): string {
  const parsed = utcDate(date);
  if (!parsed) return date;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function formatNewsDateShort(date: string): string {
  const parsed = utcDate(date);
  if (!parsed) return date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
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

export function stripLeadingEmoji(value: string): string {
  const stripped = value.replace(LEADING_EMOJI_RE, "").trim();
  return stripped.length > 0 ? stripped : value.trim();
}

function normalizeTopic(value: string | undefined): NewsTopic | undefined {
  if (!value) return undefined;
  const folded = value.trim().toLowerCase();
  return NEWS_TOPICS.find((topic) => topic.toLowerCase() === folded);
}

export function newsItemTopic(item: Pick<NewsItem, "topic" | "headline" | "body">): NewsTopic {
  const explicit = normalizeTopic(item.topic);
  if (explicit) return explicit;
  const text = `${item.headline}\n${item.body ?? ""}`;
  for (const rule of TOPIC_RULES) {
    if (rule.pattern.test(text)) return rule.topic;
  }
  return "Crypto";
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** Two or three lines of summary, or the top headlines when the summary is short. */
export function editionPreview(issue: Pick<NewsIssue, "summary" | "items">): string {
  const summary = issue.summary?.trim() ?? "";
  const headlines = issue.items
    .slice(0, 3)
    .map((item) => stripLeadingEmoji(item.headline))
    .filter((line) => line.length > 0);
  if (summary.length >= 80) return summary;
  const preview = headlines.join(" · ");
  if (!summary) return preview;
  if (!preview) return summary;
  return `${summary} ${preview}`;
}

export function storyCountLabel(count: number): string {
  return count === 1 ? "1 story" : `${count} stories`;
}

function discordItemLine(item: NewsItem): string {
  const emoji = item.emoji?.trim() || TOPIC_EMOJI[newsItemTopic(item)];
  const headline = oneLine(stripLeadingEmoji(item.headline));
  const body = item.body ? oneLine(item.body) : "";
  const source = item.source?.trim() || item.authorHandle?.trim();
  const url = item.url?.trim();
  let line = `- ${emoji} **${headline}**`;
  if (body) line += ` — ${body}`;
  if (source && url) line += ` (${source}: <${url}>)`;
  else if (url) line += ` (<${url}>)`;
  else if (source) line += ` (${source})`;
  return line;
}

/** Discord markdown for one edition. URLs stay in angle brackets so they do not embed. */
export function discordBrief(issue: NewsIssue): string {
  const label = editionLabelFor(issue);
  const when = formatNewsDate(issue.date);
  const stamp = label ? `${when} (${label})` : when;
  const title = oneLine(stripLeadingEmoji(issue.title));
  return [
    `**Moon Boys News — ${stamp}**`,
    `_${title}_`,
    "",
    ...issue.items.map(discordItemLine),
    "",
    `Read the full brief: <${SITE_URL}/news/${issue.date}>`,
  ].join("\n");
}
