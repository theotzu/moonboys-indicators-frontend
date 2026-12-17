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

export type SubstackQuickHit = {
  text: string;
  url?: string;
  label?: string;
};

export type SubstackSection = {
  heading: string;
  paragraphs: string[];
};

/** Editorial body for the Substack paste. Inline links use `[text](https://x.com/...)`. */
export type SubstackArticle = {
  intro: string[];
  sections: SubstackSection[];
  quickHits?: SubstackQuickHit[];
};

export type NewsIssue = {
  date: string;
  title: string;
  summary?: string;
  /** Shown beside the date. Saturday editions fall back to "Weekend Update". */
  editionLabel?: string;
  /**
   * Optional cover. A `/news-thumbnails/` path, a file name in that folder,
   * or an absolute http(s) URL. When absent, a file on disk for this date wins.
   */
  thumbnail?: string;
  /** Written article for Substack. Older editions fall back to a topic brief. */
  substackArticle?: SubstackArticle;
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

const SITE_ORIGIN = "https://www.moonboyspod.com";
const THUMBNAIL_EXTS = ["jpg", "png", "webp"] as const;

/** Poster and share alt text, for example `Moon Boys News — December 17, 2026`. */
export function editionThumbnailAlt(issue: Pick<NewsIssue, "date">): string {
  return `Moon Boys News — ${formatNewsDate(issue.date)}`;
}

export function editionShareUrl(issue: Pick<NewsIssue, "date">): string {
  return `${SITE_ORIGIN}/news/${issue.date}`;
}

/** Badge drawn on the generated thumbnail. */
export function editionPosterBadge(issue: Pick<NewsIssue, "date" | "editionLabel">): string {
  const label = editionLabelFor(issue);
  if (!label || /^daily(\s+edition)?$/i.test(label)) return "DAILY EDITION";
  if (/weekend/i.test(label)) return "WEEKEND UPDATE";
  return label.toUpperCase();
}

/** Headline for the generated thumbnail, with emoji removed so the type stays crisp. */
export function editionPosterTitle(issue: Pick<NewsIssue, "title">): string {
  return stripLeadingEmoji(issue.title)
    .replace(/\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function editionPosterKicker(issue: Pick<NewsIssue, "date">): string {
  return `MOON BOYS NEWS • ${formatNewsDate(issue.date).toUpperCase()}`;
}

function normalizeThumbnail(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("..") || trimmed.includes("\\") || /[\s\0]/.test(trimmed)) return undefined;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
      return url.toString();
    } catch {
      return undefined;
    }
  }
  if (/^\/news-thumbnails\/[\w.-]+$/i.test(trimmed)) return trimmed;
  if (/^\/api\/news-thumbnail\/\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^[\w.-]+\.(?:jpe?g|png|webp)$/i.test(trimmed)) return `/news-thumbnails/${trimmed}`;
  return undefined;
}

type NodeFs = { existsSync: (file: string) => boolean };
type NodePath = { join: (...parts: string[]) => string };

/**
 * `public/news-thumbnails/<date>.jpg`, then `.png`, then `.webp`.
 * Checked on the server and in Node tests. The browser uses the path stamped
 * onto the issue when the page was rendered.
 */
export function staticNewsThumbnailPath(date: string): string | undefined {
  if (typeof window !== "undefined") return undefined;
  if (!DATE_RE.test(date)) return undefined;
  const getter = (globalThis.process as { getBuiltinModule?: (name: string) => unknown } | undefined)
    ?.getBuiltinModule;
  if (typeof getter !== "function" || typeof globalThis.process?.cwd !== "function") return undefined;

  let fs: NodeFs;
  let nodePath: NodePath;
  try {
    fs = getter("node:fs") as NodeFs;
    nodePath = getter("node:path") as NodePath;
  } catch {
    return undefined;
  }
  if (typeof fs?.existsSync !== "function" || typeof nodePath?.join !== "function") return undefined;

  const dir = nodePath.join(globalThis.process.cwd(), "public", "news-thumbnails");
  for (const ext of THUMBNAIL_EXTS) {
    const filename = `${date}.${ext}`;
    try {
      if (fs.existsSync(nodePath.join(dir, filename))) return `/news-thumbnails/${filename}`;
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/**
 * Static cover when one is set or sitting in `public/news-thumbnails`.
 * Otherwise the generated PNG at `/api/news-thumbnail/<date>`.
 */
export function editionThumbnailPath(issue: Pick<NewsIssue, "date" | "thumbnail">): string {
  const specified = normalizeThumbnail(issue.thumbnail);
  if (specified) return specified;
  return staticNewsThumbnailPath(issue.date) ?? `/api/news-thumbnail/${issue.date}`;
}

/** Absolute thumbnail URL for Substack, Open Graph, and Twitter Card tags. */
export function editionThumbnailUrl(issue: Pick<NewsIssue, "date" | "thumbnail">): string {
  const thumbnailPath = editionThumbnailPath(issue);
  if (thumbnailPath.startsWith("http://") || thumbnailPath.startsWith("https://")) return thumbnailPath;
  return `${SITE_ORIGIN}${thumbnailPath.startsWith("/") ? thumbnailPath : `/${thumbnailPath}`}`;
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

/** Public edition archive. The Substack footer links here. */
export const MOON_BOYS_NEWS_URL = `${SITE_ORIGIN}/news`;

/** Free Moon Mag newsletter. The Substack footer links here. */
export const MOON_MAG_SUBSTACK_URL = "https://moonmag.substack.com";

const INK = "#000000";
const BITCOIN_ORANGE = "#f7931a";

const BLOCKED_SOURCE_HOSTS = ["dailybones.com", "chooserich.live"];
const X_STATUS_RE = /^\/([^/]+)\/status\/(\d+)/i;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function blockedSourceHost(host: string): boolean {
  return BLOCKED_SOURCE_HOSTS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

/**
 * Canonical X status URL. Newsletter and aggregator hosts are dropped, and
 * tracking parameters are removed so the link is the original post.
 */
function originalPostUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return undefined;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (blockedSourceHost(host)) return undefined;
  if (host !== "x.com" && host !== "twitter.com") return undefined;
  const match = url.pathname.match(X_STATUS_RE);
  if (!match) return undefined;
  return `https://x.com/${match[1]}/status/${match[2]}`;
}

type StoryPost = { href: string; label: string };

function postLabel(preferred: string | undefined, href: string): string {
  const label = oneLine(preferred ?? "");
  if (label) return label;
  const handle = href.match(/^https:\/\/x\.com\/([^/]+)\/status\//)?.[1];
  return handle ? `@${handle}` : "Original post";
}

/** Original X posts for one story, in edition order, with duplicates removed. */
function storyPosts(item: NewsItem): StoryPost[] {
  const posts: StoryPost[] = [];
  const seen = new Set<string>();
  const push = (raw: string | undefined, label: string | undefined) => {
    const href = originalPostUrl(raw);
    if (!href) return;
    const key = href.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    posts.push({ href, label: postLabel(label, href) });
  };

  push(item.url, item.authorHandle || item.source);
  for (const link of item.links ?? []) push(link.url, link.label);
  return posts;
}

function substackIntro(issue: NewsIssue): string {
  const label = editionLabelFor(issue);
  const when = formatNewsDate(issue.date);
  return label ? `${when} — ${label}` : when;
}

function editionTitle(issue: NewsIssue): string {
  return oneLine(stripLeadingEmoji(issue.title));
}

/** Summary with a redundant "Moon Boys News:" prefix removed. */
function editionLede(issue: NewsIssue): string {
  const summary = oneLine(issue.summary ?? "").replace(/^Moon Boys News:\s*/i, "");
  const title = editionTitle(issue);
  if (!summary || summary === title) return "";
  return summary;
}

function storyHeadline(item: NewsItem): string {
  return oneLine(stripLeadingEmoji(item.headline));
}

function storyBody(item: NewsItem, headline: string): string {
  if (!item.body) return "";
  const body = oneLine(stripLeadingEmoji(item.body));
  return body && body !== headline ? body : "";
}

function substackFooterPlain(): string[] {
  return [
    `Read Moon Boys News at ${MOON_BOYS_NEWS_URL}`,
    `Subscribe for free at ${MOON_MAG_SUBSTACK_URL}`,
  ];
}

const INLINE_LINK_RE = /\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g;

type InlinePart = { kind: "text"; text: string } | { kind: "link"; label: string; href: string };

/** Markdown links survive only when they are original X posts. Other URLs become plain words. */
function inlineParts(value: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let cursor = 0;
  for (const match of value.matchAll(INLINE_LINK_RE)) {
    const index = match.index ?? 0;
    if (index > cursor) parts.push({ kind: "text", text: value.slice(cursor, index) });
    const href = originalPostUrl(match[2]);
    if (href) parts.push({ kind: "link", label: match[1], href });
    else parts.push({ kind: "text", text: match[1] });
    cursor = index + match[0].length;
  }
  if (cursor < value.length) parts.push({ kind: "text", text: value.slice(cursor) });
  return parts;
}

function inlineHtml(value: string): string {
  return inlineParts(value)
    .map((part) =>
      part.kind === "text"
        ? escapeHtml(part.text)
        : `<a href="${escapeHtml(part.href)}" style="color:${BITCOIN_ORANGE};text-decoration:underline;">${escapeHtml(part.label)}</a>`,
    )
    .join("");
}

function inlinePlain(value: string): string {
  return inlineParts(value)
    .map((part) => (part.kind === "text" ? part.text : `${part.label} (${part.href})`))
    .join("");
}

function linkHtml(label: string, href: string): string {
  return `<a href="${escapeHtml(href)}" style="color:${BITCOIN_ORANGE};text-decoration:underline;">${escapeHtml(label)}</a>`;
}

function quickHitLink(hit: SubstackQuickHit): { label: string; href: string } | undefined {
  const href = originalPostUrl(hit.url);
  if (!href) return undefined;
  if (inlineParts(hit.text).some((part) => part.kind === "link" && part.href === href)) return undefined;
  const label = oneLine(hit.label ?? "") || postLabel(undefined, href);
  return { label, href };
}

function groupedStories(issue: NewsIssue): { topic: NewsTopic; items: NewsItem[] }[] {
  const groups: { topic: NewsTopic; items: NewsItem[] }[] = [];
  for (const item of issue.items) {
    const topic = newsItemTopic(item);
    const group = groups.find((entry) => entry.topic === topic);
    if (group) group.items.push(item);
    else groups.push({ topic, items: [item] });
  }
  return groups;
}

function storyPlainLines(item: NewsItem): string[] {
  const headline = storyHeadline(item);
  const lines = [headline];
  const body = storyBody(item, headline);
  if (body) lines.push(body);
  for (const post of storyPosts(item)) lines.push(`${post.label}: ${post.href}`);
  return lines;
}

function articlePlain(article: SubstackArticle): string {
  const lines: string[] = [];
  for (const paragraph of article.intro) {
    const text = inlinePlain(paragraph).trim();
    if (text) lines.push(text, "");
  }
  for (const section of article.sections) {
    lines.push(section.heading, "");
    for (const paragraph of section.paragraphs) {
      const text = inlinePlain(paragraph).trim();
      if (text) lines.push(text, "");
    }
  }
  const hits = article.quickHits ?? [];
  if (hits.length > 0) {
    lines.push("Quick hits", "");
    for (const hit of hits) {
      const text = inlinePlain(hit.text).trim();
      const link = quickHitLink(hit);
      const line = link ? `${text} (${link.label}: ${link.href})` : text;
      if (line) lines.push(`- ${line}`);
    }
    lines.push("");
  }
  lines.push(...substackFooterPlain());
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

function briefPlain(issue: NewsIssue): string {
  const lines: string[] = ["Moon Boys News", substackIntro(issue), ""];
  const title = editionTitle(issue);
  if (title) lines.push(title, "");
  const lede = editionLede(issue);
  if (lede) lines.push(lede, "");

  for (const group of groupedStories(issue)) {
    lines.push(group.topic, "");
    for (const item of group.items) {
      lines.push(...storyPlainLines(item), "");
    }
  }

  lines.push(...substackFooterPlain());
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

/**
 * Plain-text fallback for the Substack clipboard item. Same edition as
 * substackHtml, without markup. An editorial article is used when the edition
 * has one. Otherwise stories are grouped by topic.
 */
export function substackPlain(issue: NewsIssue): string {
  return issue.substackArticle ? articlePlain(issue.substackArticle) : briefPlain(issue);
}

function storyHtml(item: NewsItem): string[] {
  const headline = storyHeadline(item);
  const lines = [
    `<h3 style="margin:1em 0 0.25em;color:${INK};font-weight:700;">${escapeHtml(headline)}</h3>`,
  ];
  const body = storyBody(item, headline);
  if (body) {
    lines.push(`<p style="margin:0.2em 0;color:${INK};">${escapeHtml(body)}</p>`);
  }
  const posts = storyPosts(item);
  if (posts.length > 0) {
    const anchors = posts
      .map(
        (post) =>
          `<a href="${escapeHtml(post.href)}" style="color:${BITCOIN_ORANGE};text-decoration:underline;">${escapeHtml(post.label)}</a>`,
      )
      .join(" · ");
    lines.push(`<p style="margin:0.2em 0 0.4em;">${anchors}</p>`);
  }
  return lines;
}

function substackFooterHtml(): string {
  const news = `<a href="${MOON_BOYS_NEWS_URL}" style="color:${BITCOIN_ORANGE};text-decoration:underline;">${MOON_BOYS_NEWS_URL}</a>`;
  const newsletter = `<a href="${MOON_MAG_SUBSTACK_URL}" style="color:${BITCOIN_ORANGE};text-decoration:underline;">${MOON_MAG_SUBSTACK_URL}</a>`;
  return `<p style="margin:1.6em 0 0;color:${INK};">Read Moon Boys News at ${news}. Subscribe for free at ${newsletter}.</p>`;
}

function substackThumbnailHtml(issue: NewsIssue): string {
  const src = escapeHtml(editionThumbnailUrl(issue));
  const alt = escapeHtml(editionThumbnailAlt(issue));
  return `<p style="margin:0 0 1em;"><img src="${src}" alt="${alt}" style="max-width:100%;height:auto;border-radius:8px;" /></p>`;
}

function paragraphHtml(text: string): string {
  return `<p style="margin:0 0 1em;color:${INK};">${inlineHtml(text)}</p>`;
}

function articleHtml(issue: NewsIssue, article: SubstackArticle): string[] {
  const blocks = [substackThumbnailHtml(issue)];
  for (const paragraph of article.intro) {
    if (paragraph.trim()) blocks.push(paragraphHtml(paragraph));
  }
  for (const section of article.sections) {
    blocks.push(
      `<h2 style="margin:1.4em 0 0.4em;color:${INK};font-weight:700;">${escapeHtml(section.heading)}</h2>`,
    );
    for (const paragraph of section.paragraphs) {
      if (paragraph.trim()) blocks.push(paragraphHtml(paragraph));
    }
  }
  const hits = article.quickHits ?? [];
  if (hits.length > 0) {
    blocks.push(`<h2 style="margin:1.4em 0 0.4em;color:${INK};font-weight:700;">Quick hits</h2>`);
    const items = hits
      .map((hit) => {
        const link = quickHitLink(hit);
        const body = link ? `${inlineHtml(hit.text)} ${linkHtml(link.label, link.href)}` : inlineHtml(hit.text);
        return `<li style="margin:0.35em 0;color:${INK};">${body}</li>`;
      })
      .join("");
    blocks.push(`<ul style="margin:0 0 1em;padding-left:1.2em;color:${INK};">${items}</ul>`);
  }
  blocks.push(substackFooterHtml());
  return blocks;
}

function briefHtml(issue: NewsIssue): string[] {
  const blocks = [
    substackThumbnailHtml(issue),
    `<h1 style="margin:0 0 0.25em;color:${INK};font-weight:700;">Moon Boys News</h1>`,
    `<p style="margin:0 0 0.8em;color:${BITCOIN_ORANGE};font-weight:700;">${escapeHtml(substackIntro(issue))}</p>`,
  ];
  const title = editionTitle(issue);
  if (title) {
    blocks.push(`<p style="margin:0 0 0.8em;color:${INK};font-weight:700;">${escapeHtml(title)}</p>`);
  }
  const lede = editionLede(issue);
  if (lede) blocks.push(`<p style="margin:0 0 1em;color:${INK};">${escapeHtml(lede)}</p>`);
  for (const group of groupedStories(issue)) {
    blocks.push(
      `<h2 style="margin:1.4em 0 0.35em;color:${INK};font-weight:700;">${escapeHtml(group.topic)}</h2>`,
    );
    for (const item of group.items) blocks.push(...storyHtml(item));
  }
  blocks.push(substackFooterHtml());
  return blocks;
}

/**
 * Rich HTML for a Substack paste. The thumbnail leads the fragment. Substack
 * already supplies the post title, so an editorial article does not repeat it.
 * Older editions are grouped by topic. Links are original X posts only.
 */
export function substackHtml(issue: NewsIssue): string {
  const blocks = issue.substackArticle ? articleHtml(issue, issue.substackArticle) : briefHtml(issue);
  return `<!DOCTYPE html>
<html lang="en-CA">
<head><meta charset="utf-8"></head>
<body style="color:${INK};">
<!--StartFragment-->
${blocks.join("\n")}
<!--EndFragment-->
</body>
</html>`;
}
