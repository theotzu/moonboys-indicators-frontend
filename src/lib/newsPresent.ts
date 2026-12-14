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

/** Masked Discord link. Angle brackets suppress the embed. */
function maskedDiscordLink(label: string, url: string): string {
  const text = label.trim() || "Source";
  return `[${text}](<${url.trim()}>)`;
}

/**
 * Citation with no wrapping parentheses.
 * Multiple `links` become `[Label](<url>) · [Label 2](<url>)`.
 * A lone url uses the source name, or "Source" when that name is missing.
 */
function discordCitation(item: NewsItem): string {
  const links = (item.links ?? []).filter((link) => link.url.trim().length > 0);
  if (links.length > 0) {
    return links.map((link) => maskedDiscordLink(link.label, link.url)).join(" · ");
  }

  const source = item.source?.trim() || item.authorHandle?.trim();
  const url = item.url?.trim();
  if (url) return maskedDiscordLink(source || "Source", url);
  return source ?? "";
}

/** Discord turns a paste longer than 2,000 characters into a file. Stay under that. */
export const DISCORD_BRIEF_LIMIT = 1900;

const STORY_GAP = "\n\n";

function truncateText(value: string, max: number): string {
  const ellipsis = "…";
  if (max <= 0) return "";
  if (value.length <= max) return value;
  if (max === 1) return ellipsis;
  let end = max - ellipsis.length;
  const tail = value.charCodeAt(end - 1);
  if (tail >= 0xd800 && tail <= 0xdbff) end -= 1;
  let slice = value.slice(0, Math.max(end, 0)).replace(/\s+$/u, "");
  const space = slice.lastIndexOf(" ");
  if (space >= Math.ceil(end * 0.6)) {
    slice = slice.slice(0, space).replace(/\s+$/u, "");
  }
  return slice.length > 0 ? `${slice}${ellipsis}` : ellipsis;
}

function composeDiscordStory(
  emoji: string,
  headline: string,
  body: string,
  citation: string,
): string {
  let line = `${emoji} **${headline}**`;
  if (body && body !== headline) line += ` — ${body}`;
  if (citation) line += ` — ${citation}`;
  return line;
}

function storyParts(item: NewsItem): {
  emoji: string;
  headline: string;
  body: string;
  citation: string;
} {
  return {
    emoji: item.emoji?.trim() || TOPIC_EMOJI[newsItemTopic(item)],
    headline: oneLine(stripLeadingEmoji(item.headline)),
    body: item.body ? oneLine(stripLeadingEmoji(item.body)) : "",
    citation: discordCitation(item),
  };
}

function discordHeader(issue: NewsIssue, limit: number): string {
  const label = editionLabelFor(issue);
  const when = formatNewsDate(issue.date);
  const stamp = label ? `${when} — ${label}` : when;
  const title = oneLine(stripLeadingEmoji(issue.title));
  const header = `**${stamp}**\n_${title}_`;
  if (header.length <= limit) return header;
  const prefix = `**${stamp}**\n_`;
  const room = limit - prefix.length - 1;
  if (room > 1) return `${prefix}${truncateText(title, room)}_`;
  return header.slice(0, limit);
}

/**
 * Shorten a story that is over the limit on its own. The summary (body, or
 * the headline when there is no body) is the only text that is cut. The
 * masked link stays whole.
 */
function fitStoryLine(item: NewsItem, limit: number): string {
  const { emoji, headline, body, citation } = storyParts(item);
  const full = composeDiscordStory(emoji, headline, body, citation);
  if (full.length <= limit) return full;

  const citationSuffix = citation ? ` — ${citation}` : "";
  const hasSummary = body.length > 0 && body !== headline;

  if (hasSummary) {
    const withoutSummary = composeDiscordStory(emoji, headline, "", citation);
    if (withoutSummary.length <= limit) {
      const prefix = `${emoji} **${headline}** — `;
      const room = limit - prefix.length - citationSuffix.length;
      if (room > 1) return `${prefix}${truncateText(body, room)}${citationSuffix}`;
      return withoutSummary;
    }
  }

  const headPrefix = `${emoji} **`;
  const headSuffix = `**${citationSuffix}`;
  const room = limit - headPrefix.length - headSuffix.length;
  if (room > 1) return `${headPrefix}${truncateText(headline, room)}${headSuffix}`;
  return citation || full;
}

function packDiscordChunks(header: string, stories: string[], limit: number): string[] {
  if (stories.length === 0) return [header];

  const chunks: string[] = [];
  let current = "";
  let headerPlaced = false;

  for (const story of stories) {
    const candidate = current
      ? `${current}${STORY_GAP}${story}`
      : headerPlaced
        ? story
        : `${header}${STORY_GAP}${story}`;

    if (candidate.length <= limit) {
      current = candidate;
      headerPlaced = true;
      continue;
    }

    if (current) {
      chunks.push(current);
      current = story;
      headerPlaced = true;
      continue;
    }

    if (!headerPlaced) {
      chunks.push(header);
      headerPlaced = true;
    }
    current = story;
  }

  if (current) chunks.push(current);
  return chunks;
}

/**
 * Neutral Discord messages for one edition. Bold date (and edition label),
 * italic title, then each story on its own block. No site branding and no
 * bullet list, so Discord keeps a full blank line between stories.
 *
 * Returns one string per paste. Each chunk is at most DISCORD_BRIEF_LIMIT
 * characters and contains whole stories only. The first chunk keeps the date
 * header. A story's summary is shortened only when that story alone is over
 * the limit.
 */
export function discordBrief(issue: NewsIssue): string[] {
  const header = discordHeader(issue, DISCORD_BRIEF_LIMIT);
  const stories = issue.items.map((item) => fitStoryLine(item, DISCORD_BRIEF_LIMIT));
  return packDiscordChunks(header, stories, DISCORD_BRIEF_LIMIT);
}
