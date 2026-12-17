/**
 * Rules for daily news links.
 *
 * Editions in data/news are committed as JSON. This module checks that each
 * story has its own URL, that none of those URLs is a Daily Bone newsletter
 * link, and that an X post carries an avatar. scripts/enrich-news.mjs is what
 * fills the original post, avatar, and tweet image before that check.
 */

import fs from "node:fs";
import path from "node:path";

export const NEWSLETTER_HOSTS = ["dailybones.com"];

/** Aggregators that point at several posts. They are not a story's source. */
export const AGGREGATOR_HOSTS = ["chooserich.live", "techmeme.com", "dailybones.com"];

const STOP_WORDS = new Set(
  "a an the of to for and or in on its their with from by over says say said that this is are was were as at into via per more than".split(
    " ",
  ),
);

const STATUS_RE = /^\/([^/]+)\/status\/(\d+)/i;

export function decodeHtml(value) {
  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (all, entity) => {
    if (entity[0] === "#") {
      const hex = entity[1].toLowerCase() === "x";
      const code = hex ? Number.parseInt(entity.slice(2), 16) : Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : all;
    }
    const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
    return named[entity] ?? all;
  });
}

export function stripTags(value) {
  return decodeHtml(value.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

export function hostnameOf(raw) {
  try {
    return new URL(raw).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function isNewsletterUrl(raw) {
  const host = hostnameOf(raw);
  return NEWSLETTER_HOSTS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export function isAggregatorUrl(raw) {
  const host = hostnameOf(raw);
  return AGGREGATOR_HOSTS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export function statusFromUrl(raw) {
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host !== "x.com" && host !== "twitter.com") return null;
    const match = url.pathname.match(STATUS_RE);
    if (!match) return null;
    return {
      handle: match[1],
      id: match[2],
      url: `https://x.com/${match[1]}/status/${match[2]}`,
    };
  } catch {
    return null;
  }
}

export function isStatusUrl(raw) {
  return statusFromUrl(raw) !== null;
}

/** Canonical form for "is this the same link" checks. */
export function normalizeNewsUrl(raw) {
  const status = statusFromUrl(raw);
  if (status) return `https://x.com/${status.handle.toLowerCase()}/status/${status.id}`;
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const pathname = url.pathname.replace(/\/+$/, "");
    return `https://${host}${pathname}`;
  } catch {
    return String(raw ?? "").trim();
  }
}

export function cleanUrl(raw) {
  const status = statusFromUrl(raw);
  if (status) return status.url;
  try {
    const url = new URL(raw.trim());
    url.hash = "";
    url.search = "";
    return url.toString().replace(/\/+$/, "");
  } catch {
    return String(raw ?? "").trim();
  }
}

export function tokens(value) {
  const words = decodeHtml(String(value ?? ""))
    .toLowerCase()
    .match(/[a-z0-9][a-z0-9.+%-]*/g);
  if (!words) return [];
  return words.filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

/** Share of the headline's words that also appear in the excerpt. */
export function tokenOverlap(headline, excerpt) {
  const wanted = new Set(tokens(headline));
  if (wanted.size === 0) return 0;
  const found = new Set(tokens(excerpt));
  let hits = 0;
  for (const word of wanted) {
    if (found.has(word)) hits += 1;
  }
  return hits / wanted.size;
}

/**
 * Prefer the post whose text covers the headline. A handle named in the
 * headline (OpenAI's own launch post, for example) wins a tie.
 */
export function scorePost(headline, post) {
  const overlap = tokenOverlap(headline, `${post.excerpt ?? ""} ${post.handle ?? ""}`);
  const handle = String(post.handle ?? "")
    .toLowerCase()
    .replace(/_/g, "");
  const mentioned = handle.length > 2 && tokens(headline).some((word) => word.replace(/_/g, "") === handle);
  return overlap + (mentioned ? 0.35 : 0);
}

export function upgradeAvatar(raw) {
  if (!raw) return raw;
  try {
    const url = new URL(raw);
    url.pathname = url.pathname.replace(
      /_(normal|bigger|mini|200x200)(\.[a-z0-9]+)$/i,
      "_400x400$2",
    );
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return raw;
  }
}

export function unavatarUrl(handle) {
  const name = String(handle ?? "").replace(/^@/, "").trim();
  return name ? `https://unavatar.io/x/${name}` : "";
}

export function itemLinkUrls(item) {
  const urls = [];
  if (typeof item?.url === "string" && item.url.trim()) urls.push(item.url.trim());
  if (Array.isArray(item?.links)) {
    for (const link of item.links) {
      if (typeof link?.url === "string" && link.url.trim()) urls.push(link.url.trim());
    }
  }
  return urls;
}

function validateSubstackArticle(issue, label) {
  const article = issue?.substackArticle;
  if (article == null) return [];
  const errors = [];
  if (!article || typeof article !== "object" || Array.isArray(article)) {
    errors.push(`${label}: substackArticle must be an object`);
    return errors;
  }
  if (
    !Array.isArray(article.intro) ||
    article.intro.some((paragraph) => typeof paragraph !== "string" || paragraph.trim().length === 0)
  ) {
    errors.push(`${label}: substackArticle.intro must be an array of strings`);
  }
  if (!Array.isArray(article.sections) || article.sections.length === 0) {
    errors.push(`${label}: substackArticle.sections must be a non-empty array`);
  } else {
    article.sections.forEach((section, index) => {
      if (typeof section?.heading !== "string" || section.heading.trim().length === 0) {
        errors.push(`${label}: substackArticle.sections[${index}].heading must be a string`);
      }
      const paragraphs = section?.paragraphs;
      if (
        !Array.isArray(paragraphs) ||
        paragraphs.length === 0 ||
        paragraphs.some((paragraph) => typeof paragraph !== "string" || paragraph.trim().length === 0)
      ) {
        errors.push(`${label}: substackArticle.sections[${index}].paragraphs must be a non-empty array of strings`);
      }
    });
  }
  if (article.quickHits != null) {
    if (!Array.isArray(article.quickHits)) {
      errors.push(`${label}: substackArticle.quickHits must be an array`);
    } else {
      article.quickHits.forEach((hit, index) => {
        if (typeof hit?.text !== "string" || hit.text.trim().length === 0) {
          errors.push(`${label}: substackArticle.quickHits[${index}].text must be a string`);
        }
        if (hit?.url != null && typeof hit.url !== "string") {
          errors.push(`${label}: substackArticle.quickHits[${index}].url must be a string`);
        }
        if (hit?.label != null && typeof hit.label !== "string") {
          errors.push(`${label}: substackArticle.quickHits[${index}].label must be a string`);
        }
      });
    }
  }
  return errors;
}

export function validateIssue(issue, label = "edition") {
  const errors = [...validateSubstackArticle(issue, label)];
  const owners = new Map();
  const items = Array.isArray(issue?.items) ? issue.items : [];

  items.forEach((item, index) => {
    const headline = typeof item?.headline === "string" && item.headline.trim()
      ? item.headline.trim()
      : `item ${index + 1}`;
    const urls = itemLinkUrls(item);
    const seenInItem = new Set();

    for (const url of urls) {
      if (isNewsletterUrl(url)) {
        errors.push(`${label}: "${headline}" links to a newsletter (${url})`);
      }
      const key = normalizeNewsUrl(url);
      if (!key || seenInItem.has(key)) continue;
      seenInItem.add(key);
      const group = owners.get(key) ?? [];
      group.push(headline);
      owners.set(key, group);
    }

    if (urls.some(isStatusUrl) && !(typeof item?.avatar === "string" && item.avatar.trim())) {
      errors.push(`${label}: "${headline}" links to an X post and has no avatar`);
    }
  });

  for (const [url, headlines] of owners) {
    if (headlines.length > 1) {
      errors.push(
        `${label}: ${headlines.length} stories share ${url}: ${headlines
          .map((headline) => `"${headline}"`)
          .join("; ")}`,
      );
    }
  }

  return errors;
}

export function newsletterStories(html) {
  const stories = [];
  const blocks = html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi);
  for (const block of blocks) {
    const link = block[1].match(/<a\b[^>]*href="([^"]+)"/i);
    if (!link) continue;
    const href = cleanUrl(decodeHtml(link[1]));
    if (!isStatusUrl(href) && !/chooserich\.live\/story\//i.test(href)) continue;
    const blurb = stripTags(block[1]);
    if (!blurb) continue;
    stories.push({ href, blurb });
  }
  return stories;
}

export function matchNewsletterStory(headline, stories) {
  const ranked = stories
    .map((story) => ({ story, score: tokenOverlap(headline, story.blurb) }))
    .sort((a, b) => b.score - a.score);
  if (!ranked.length || ranked[0].score < 0.34) return null;
  return ranked[0].story;
}

function rememberPost(posts, post) {
  const key = normalizeNewsUrl(post.url);
  const current = posts.get(key);
  if (!current || (post.excerpt?.length ?? 0) > (current.excerpt?.length ?? 0)) {
    posts.set(key, post);
  }
}

export function postsFromAggregator(html) {
  const posts = new Map();
  const cards = html.split(/id="source-\d+"/i).slice(1);
  for (const card of cards) {
    const excerptMatch = card.match(/line-clamp-4[^>]*>([\s\S]*?)<\/p>/i);
    const excerpt = excerptMatch ? stripTags(excerptMatch[1]) : "";
    const status = card.match(/https?:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)/i);
    if (status) {
      rememberPost(posts, {
        kind: "x",
        handle: status[1],
        url: `https://x.com/${status[1]}/status/${status[2]}`,
        excerpt,
      });
      continue;
    }
    const href = card.match(/href="(https?:\/\/[^"]+)"/i);
    if (!href) continue;
    const url = cleanUrl(decodeHtml(href[1]));
    if (!url || isStatusUrl(url) || isAggregatorUrl(url)) continue;
    rememberPost(posts, { kind: "article", handle: "", url, excerpt });
  }

  for (const match of html.matchAll(/https?:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)/gi)) {
    const url = `https://x.com/${match[1]}/status/${match[2]}`;
    if (posts.has(normalizeNewsUrl(url))) continue;
    const excerpt = stripTags(html.slice(match.index, match.index + 700));
    rememberPost(posts, { kind: "x", handle: match[1], url, excerpt });
  }

  return [...posts.values()];
}

export function chooseSource(headline, posts, avoid = new Set()) {
  const available = posts.filter((post) => !avoid.has(normalizeNewsUrl(post.url)));
  const ranked = (kind) =>
    available
      .filter((post) => post.kind === kind)
      .map((post) => ({ post, score: scorePost(headline, post) }))
      .sort((a, b) => b.score - a.score);

  const xPosts = ranked("x");
  if (xPosts[0] && xPosts[0].score >= 0.28) return xPosts[0].post;

  const articles = ranked("article").filter(
    (row) => !isNewsletterUrl(row.post.url) && !isAggregatorUrl(row.post.url),
  );
  if (articles[0] && articles[0].score >= 0.2) return articles[0].post;
  if (xPosts[0]) return xPosts[0].post;
  if (articles[0]) return articles[0].post;
  return null;
}

export function editionHtml(raw) {
  const match = raw.match(/window\.__remixContext = (\{.*?\});<\/script>/s);
  if (!match) return raw;
  try {
    const data = JSON.parse(match[1]);
    const post = data?.state?.loaderData?.["routes/p/$slug"]?.post;
    if (typeof post?.html === "string" && post.html.length > 0) return post.html;
  } catch {
    // The page is still usable as raw HTML.
  }
  return raw;
}

export function tweetImage(tweet) {
  const photos = Array.isArray(tweet?.photos) ? tweet.photos : [];
  const photo = photos.find((item) => item?.type === "photo" && item.media_url_https);
  const poster = photos.find((item) => item?.media_url_https);
  if (photo?.media_url_https) return photo.media_url_https;
  if (poster?.media_url_https) return poster.media_url_https;
  const details = Array.isArray(tweet?.mediaDetails) ? tweet.mediaDetails : [];
  const detail =
    details.find((item) => item?.type === "photo" && item.media_url_https) ??
    details.find((item) => item?.media_url_https);
  return detail?.media_url_https;
}

export function readNewsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => ({
      name,
      issue: JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")),
    }));
}

export function validateNewsDirectory(dir) {
  const errors = [];
  for (const file of readNewsFiles(dir)) {
    errors.push(...validateIssue(file.issue, `data/news/${file.name}`));
  }
  return errors;
}
