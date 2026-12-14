/**
 * Resolve each daily-news story to its own source and fill the X avatar and
 * tweet image.
 *
 * data/news/*.json is not generated in this repo. The editions are committed
 * straight onto main (author theotzu, subjects like "News: 2026-12-14" and
 * "Update Daily Bones news"). When that commit points several stories at one
 * Daily Bone URL, run this before committing:
 *
 *   node scripts/enrich-news.mjs
 *   node scripts/enrich-news.mjs data/news/2026-12-14.json data/news/latest.json
 *
 * A story that already has its own X status link keeps that link. A newsletter
 * link is opened, matched to the story, and replaced with the embedded X post
 * or, when the story has no post, the closest primary article. Avatars come
 * from the public tweet syndication endpoint and are stored at _400x400.
 * Tweet photos (including a video poster) fill `image`. npm test rejects a
 * shared URL, a dailybones.com link, or an X story with no avatar.
 */

import fs from "node:fs";
import path from "node:path";
import {
  chooseSource,
  cleanUrl,
  editionHtml,
  isNewsletterUrl,
  isStatusUrl,
  itemLinkUrls,
  matchNewsletterStory,
  newsletterStories,
  normalizeNewsUrl,
  postsFromAggregator,
  statusFromUrl,
  tweetImage,
  unavatarUrl,
  upgradeAvatar,
  validateIssue,
} from "./news-sources.mjs";

const NEWS_DIR = path.join(process.cwd(), "data", "news");
const pageCache = new Map();
const tweetCache = new Map();

function needsResolve(item, items) {
  const own = typeof item.url === "string" ? item.url : "";
  if (!own || isNewsletterUrl(own)) return true;
  if (isStatusUrl(own)) return false;
  const key = normalizeNewsUrl(own);
  const copies = items.filter((other) =>
    itemLinkUrls(other).some((url) => normalizeNewsUrl(url) === key),
  );
  return copies.length > 1;
}

async function fetchText(url) {
  if (pageCache.has(url)) return pageCache.get(url);
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; MoonBoysNews/1.0; +https://moonboyspod.com)",
      accept: "text/html,application/json",
    },
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) {
    throw new Error(`Could not fetch ${url} (${response.status})`);
  }
  const text = await response.text();
  pageCache.set(url, text);
  return text;
}

async function fetchTweet(id) {
  if (tweetCache.has(id)) return tweetCache.get(id);
  const url = `https://cdn.syndication.twimg.com/tweet-result?id=${encodeURIComponent(id)}&token=a`;
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    tweetCache.set(id, null);
    return null;
  }
  const tweet = await response.json();
  tweetCache.set(id, tweet);
  return tweet;
}

async function resolveHref(headline, href, avoid) {
  const cleaned = cleanUrl(href);
  if (isStatusUrl(cleaned)) {
    if (avoid.has(normalizeNewsUrl(cleaned))) {
      throw new Error(`"${headline}" embedded post is already used: ${cleaned}`);
    }
    return cleaned;
  }

  const html = editionHtml(await fetchText(cleaned));
  const posts = postsFromAggregator(html);
  const chosen = chooseSource(headline, posts, avoid);
  if (!chosen) {
    throw new Error(`"${headline}" has no X post or primary source at ${cleaned}`);
  }
  if (isNewsletterUrl(chosen.url)) {
    throw new Error(`"${headline}" resolved to a newsletter URL ${chosen.url}`);
  }
  return chosen.url;
}

async function resolveItem(item, items, storiesByPage, avoid) {
  const pageUrl = cleanUrl(item.url);
  let stories = storiesByPage.get(pageUrl);
  if (!stories) {
    const html = editionHtml(await fetchText(item.url));
    stories = newsletterStories(html);
    storiesByPage.set(pageUrl, stories);
  }
  const story = matchNewsletterStory(item.headline, stories);
  if (!story) {
    throw new Error(`No story on ${pageUrl} matched "${item.headline}"`);
  }
  const url = await resolveHref(item.headline, story.href, avoid);
  avoid.add(normalizeNewsUrl(url));
  item.url = url;
  return url;
}

function applyTweet(item, tweet, replaced) {
  const status = statusFromUrl(item.url);
  const handle = tweet?.user?.screen_name || status?.handle;
  if (handle && (replaced || !item.authorHandle || !item.source || item.source === "The Daily Bone")) {
    const label = `@${handle}`;
    item.authorHandle = label;
    item.source = label;
  }

  const profile = tweet?.user?.profile_image_url_https;
  if (replaced || !item.avatar) {
    const avatar = profile ? upgradeAvatar(profile) : handle ? unavatarUrl(handle) : "";
    if (avatar) item.avatar = avatar;
  }
  if (replaced || !item.image) {
    const image = tweetImage(tweet);
    if (image) item.image = image;
    else if (replaced) delete item.image;
  }
}

async function enrichIssue(issue, file) {
  const items = Array.isArray(issue.items) ? issue.items : [];
  const avoid = new Set();
  for (const item of items) {
    if (needsResolve(item, items)) continue;
    for (const url of itemLinkUrls(item)) avoid.add(normalizeNewsUrl(url));
  }

  const storiesByPage = new Map();
  const replaced = new Set();
  for (const item of items) {
    if (!needsResolve(item, items)) continue;
    const before = item.url;
    const after = await resolveItem(item, items, storiesByPage, avoid);
    replaced.add(item);
    console.log(`${file}: ${item.headline.slice(0, 72)}`);
    console.log(`  ${before}`);
    console.log(`  -> ${after}`);
  }

  const ids = new Set();
  for (const item of items) {
    const status = statusFromUrl(item.url);
    if (status) ids.add(status.id);
    for (const url of item.links ?? []) {
      const linked = statusFromUrl(url?.url);
      if (linked) ids.add(linked.id);
    }
  }

  await Promise.all([...ids].map((id) => fetchTweet(id)));

  for (const item of items) {
    const status = statusFromUrl(item.url);
    if (!status) continue;
    const tweet = tweetCache.get(status.id);
    if (!tweet && !item.avatar) {
      item.avatar = unavatarUrl(status.handle);
      item.authorHandle ||= `@${status.handle}`;
      item.source ||= `@${status.handle}`;
      console.warn(`${file}: no syndication payload for ${status.url}; used unavatar`);
      continue;
    }
    applyTweet(item, tweet, replaced.has(item));
  }
}

function editionFiles(args) {
  if (args.length > 0) return args.map((file) => path.resolve(file));
  return fs
    .readdirSync(NEWS_DIR)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => path.join(NEWS_DIR, name));
}

async function main() {
  const files = editionFiles(process.argv.slice(2).filter((arg) => !arg.startsWith("--")));
  let failed = false;

  for (const file of files) {
    const issue = JSON.parse(fs.readFileSync(file, "utf8"));
    await enrichIssue(issue, path.relative(process.cwd(), file));
    const errors = validateIssue(issue, path.relative(process.cwd(), file));
    if (errors.length > 0) {
      failed = true;
      for (const error of errors) console.error(error);
      continue;
    }
    const next = `${JSON.stringify(issue, null, 2)}\n`;
    const prev = fs.readFileSync(file, "utf8");
    if (next !== prev) {
      fs.writeFileSync(file, next);
      console.log(`updated ${path.relative(process.cwd(), file)}`);
    } else {
      console.log(`unchanged ${path.relative(process.cwd(), file)}`);
    }
  }

  if (failed) process.exit(1);
}

const isDirectRun = process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));
if (isDirectRun) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
