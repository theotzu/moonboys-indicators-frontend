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

/**
 * Backslash-escape Discord markdown in visible text. The characters are
 * backslash, asterisk, underscore, tilde, backtick, pipe, greater-than, and
 * square brackets. URLs are not passed through here, so a handle like
 * @Alexis__Ouellet cannot open an underline that continues into the link.
 */
const DISCORD_MARKDOWN_RE = /[\\*_~`|>[\]]/g;

export function escapeDiscordMarkdown(value: string): string {
  return value.replace(DISCORD_MARKDOWN_RE, (char) => `\\${char}`);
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

/**
 * Masked Discord link. Angle brackets keep the URL out of markdown and
 * suppress the embed. Only the label is escaped.
 */
function maskedDiscordLink(label: string, url: string): string {
  const text = escapeDiscordMarkdown(label.trim() || "Source");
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
  return source ? escapeDiscordMarkdown(source) : "";
}

/** One paste, under Discord's 2,000-character limit, with a little headroom. */
export const DISCORD_BRIEF_LIMIT = 1950;

const STORY_GAP = "\n\n";

type DiscordStory = {
  emoji: string;
  headline: string;
  body: string;
  citation: string;
};

function composeDiscordStory(emoji: string, headline: string, body: string, citation: string): string {
  let line = `${emoji} **${headline}**`;
  if (body && body !== headline) line += ` — ${body}`;
  if (citation) line += ` — ${citation}`;
  return line;
}

function storyParts(item: NewsItem): DiscordStory {
  return {
    emoji: item.emoji?.trim() || TOPIC_EMOJI[newsItemTopic(item)],
    headline: escapeDiscordMarkdown(oneLine(stripLeadingEmoji(item.headline))),
    body: item.body ? escapeDiscordMarkdown(oneLine(stripLeadingEmoji(item.body))) : "",
    citation: discordCitation(item),
  };
}

function distinctSummary(story: DiscordStory): string {
  if (!story.body || story.body === story.headline) return "";
  return story.body;
}

/** Shorten on word boundaries. A word that does not fit is omitted, not sliced. */
function trimSummary(value: string, max: number): string {
  if (!value || max <= 0) return "";
  if (value.length <= max) return value;
  const ellipsis = "…";
  const words = value.split(" ");
  let chosen = "";
  for (const word of words) {
    if (!word) continue;
    const next = chosen ? `${chosen} ${word}` : word;
    if (next.length + ellipsis.length > max) break;
    chosen = next;
  }
  return chosen ? `${chosen}${ellipsis}` : "";
}

function discordHeader(issue: NewsIssue): string {
  const label = editionLabelFor(issue);
  const when = formatNewsDate(issue.date);
  const stamp = label ? `${when} — ${escapeDiscordMarkdown(label)}` : when;
  const title = escapeDiscordMarkdown(oneLine(stripLeadingEmoji(issue.title)));
  const full = `**${stamp}**\n_${title}_`;
  if (full.length <= DISCORD_BRIEF_LIMIT) return full;
  const dated = `**${stamp}**`;
  if (dated.length <= DISCORD_BRIEF_LIMIT) return dated;
  return `**${when}**`;
}

function assemble(header: string, lines: string[]): string {
  if (lines.length === 0) return header;
  return [header, ...lines].join(STORY_GAP);
}

function storyLine(story: DiscordStory, summaryCap: number | null): string {
  const summary = distinctSummary(story);
  const body = summaryCap === null ? summary : trimSummary(summary, summaryCap);
  return composeDiscordStory(story.emoji, story.headline, body, story.citation);
}

/**
 * Neutral Discord brief: bold date (and edition label), italic title, then
 * each story on its own block. No site branding and no bullet list, so
 * Discord keeps a full blank line between stories.
 *
 * Always one message of at most DISCORD_BRIEF_LIMIT characters, including
 * the backslashes added by escapeDiscordMarkdown. Summaries are shortened
 * evenly, on word boundaries, until it fits. If titles and links alone
 * still do not fit, summaries are dropped and stories are removed from the
 * end. Titles and links are never cut.
 */
export function discordBrief(issue: NewsIssue): string {
  const header = discordHeader(issue);
  const stories = issue.items.map(storyParts);
  const render = (count: number, summaryCap: number | null) =>
    assemble(
      header,
      stories.slice(0, count).map((story) => storyLine(story, summaryCap)),
    );

  const count = stories.length;
  const full = render(count, null);
  if (full.length <= DISCORD_BRIEF_LIMIT) return full;

  const maxBody = stories.reduce((max, story) => Math.max(max, distinctSummary(story).length), 0);
  let bestCap = -1;
  let low = 0;
  let high = maxBody;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (render(count, mid).length <= DISCORD_BRIEF_LIMIT) {
      bestCap = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  if (bestCap >= 0) return render(count, bestCap);

  let kept = count;
  while (kept > 0 && render(kept, 0).length > DISCORD_BRIEF_LIMIT) kept -= 1;
  return render(kept, 0);
}
