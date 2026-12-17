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

/** 8:45 AM America/Chicago on the briefing date. */
export function newsPublishedDate(date: string): Date {
  const standard = new Date(`${date}T14:45:00Z`);
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      hour: "numeric",
      hourCycle: "h23",
    }).format(standard),
  );
  const utcHour = hour === 8 ? "14" : "13";
  return new Date(`${date}T${utcHour}:45:00Z`);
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

/** Discord Nitro allows 4,000 characters in one message. Longer posts are split into parts. */
export const DISCORD_BRIEF_LIMIT = 4000;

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
 * Shorten one story until it fits in `budget` characters. Summaries shrink
 * on word boundaries, then drop. Titles and links are never cut. Returns
 * null when the title and links alone still do not fit.
 */
function fitStoryLine(story: DiscordStory, budget: number): string | null {
  const full = storyLine(story, null);
  if (full.length <= budget) return full;

  const summary = distinctSummary(story);
  let best: string | null = null;
  let low = 0;
  let high = summary.length;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const line = storyLine(story, mid);
    if (line.length <= budget) {
      best = line;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  if (best) return best;

  const bare = storyLine(story, 0);
  return bare.length <= budget ? bare : null;
}

function renderBlocks(header: string | null, lines: string[]): string {
  const blocks = header ? [header, ...lines] : lines;
  if (blocks.length === 0) return "";
  return blocks.join(STORY_GAP);
}

/**
 * Neutral Discord brief: bold date (and edition label), italic title, then
 * each story on its own block. No site branding and no bullet list, so
 * Discord keeps a full blank line between stories.
 *
 * This is the whole post, including every story and the full summary.
 * It may be longer than DISCORD_BRIEF_LIMIT. Escape characters from
 * escapeDiscordMarkdown count toward that length. discordBriefParts splits
 * a longer post into pasteable messages.
 */
export function discordBrief(issue: NewsIssue): string {
  const header = discordHeader(issue);
  const lines = issue.items.map((item) => storyLine(storyParts(item), null));
  return assemble(header, lines);
}

/**
 * Pasteable Discord messages for one edition. One entry when the whole
 * post fits in DISCORD_BRIEF_LIMIT characters. Otherwise the post is split
 * on the blank line between stories, and each part is at most that limit.
 *
 * Joining the parts with a blank line rebuilds the whole post when every
 * story fits in a message on its own. A story that is longer than the
 * limit is shortened inside its part only: summaries shrink on word
 * boundaries, and a title that still does not fit is left out of the parts.
 * The main copy control uses discordBrief, so that story stays in the full post.
 */
export function discordBriefParts(issue: NewsIssue): string[] {
  const header = discordHeader(issue);
  const stories = issue.items.map(storyParts);
  const lines = stories.map((story) => storyLine(story, null));
  const full = renderBlocks(header, lines);
  if (full.length <= DISCORD_BRIEF_LIMIT) return [full];

  const parts: string[] = [];
  let headerPending = true;
  let linesInPart: string[] = [];

  const closePart = () => {
    const text = renderBlocks(headerPending ? header : null, linesInPart);
    headerPending = false;
    linesInPart = [];
    if (text.length > 0) parts.push(text);
  };

  for (let index = 0; index < stories.length; index += 1) {
    const line = lines[index];
    const story = stories[index];
    const withLine = renderBlocks(headerPending ? header : null, [...linesInPart, line]);
    if (withLine.length <= DISCORD_BRIEF_LIMIT) {
      linesInPart.push(line);
      continue;
    }

    const fitted = line.length > DISCORD_BRIEF_LIMIT ? fitStoryLine(story, DISCORD_BRIEF_LIMIT) : null;
    if (fitted) {
      const withFitted = renderBlocks(headerPending ? header : null, [...linesInPart, fitted]);
      if (withFitted.length <= DISCORD_BRIEF_LIMIT) {
        linesInPart.push(fitted);
        continue;
      }
    }

    if (linesInPart.length > 0 || headerPending) closePart();

    if (line.length <= DISCORD_BRIEF_LIMIT) {
      linesInPart = [line];
      continue;
    }

    const alone = fitted ?? fitStoryLine(story, DISCORD_BRIEF_LIMIT);
    if (alone && alone.length <= DISCORD_BRIEF_LIMIT) linesInPart = [alone];
  }

  if (linesInPart.length > 0 || (headerPending && parts.length === 0)) closePart();
  return parts.length > 0 ? parts : [full];
}
