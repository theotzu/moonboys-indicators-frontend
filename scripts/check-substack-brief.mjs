import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  discordBrief,
  editionThumbnailPath,
  editionThumbnailUrl,
  substackHtml,
  substackPlain,
} from "../src/lib/newsPresent.ts";

const NEWS_DIR = path.join(process.cwd(), "data", "news");
const NEWS_URL = "https://www.moonboyspod.com/news";
const SUBSTACK_URL = "https://moonmag.substack.com";
const ALLOWED_COLORS = new Set(["#000000", "#f7931a"]);
const FORBIDDEN = /patreon|bullmania|\bcockpit\b|dailybones|chooserich|monetiz|premium|paid subscription|paid tier/i;

function loadIssue(file) {
  return JSON.parse(fs.readFileSync(path.join(NEWS_DIR, file), "utf8"));
}

function statusUrl(raw) {
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host !== "x.com" && host !== "twitter.com") return null;
    const match = url.pathname.match(/^\/([^/]+)\/status\/(\d+)/i);
    if (!match) return null;
    return `https://x.com/${match[1]}/status/${match[2]}`;
  } catch {
    return null;
  }
}

function storyStatusUrls(item) {
  const urls = [];
  const seen = new Set();
  for (const raw of [item.url, ...(item.links ?? []).map((link) => link.url)]) {
    const href = statusUrl(raw);
    if (!href) continue;
    const key = href.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    urls.push(href);
  }
  return urls;
}

function assertCleanCopy(html, plain, label, article = false) {
  assert.equal(typeof html, "string", label);
  assert.equal(typeof plain, "string", label);
  assert.match(html, /<img /, `${label} thumbnail`);
  if (article) {
    assert.doesNotMatch(html, /<h1\b/, `${label} does not repeat a title`);
    assert.doesNotMatch(plain, /^Moon Boys News\n/, `${label} plain masthead`);
  } else {
    assert.match(html, /<h1[^>]*>Moon Boys News<\/h1>/, `${label} heading`);
    assert.match(plain, /^Moon Boys News\n/, `${label} plain heading`);
  }
  assert.match(html, new RegExp(`href="${NEWS_URL}"`), `${label} news link`);
  assert.match(html, new RegExp(`href="${SUBSTACK_URL}"`), `${label} newsletter link`);
  assert.match(html, /Subscribe for free/, `${label} free invitation`);
  assert.match(plain, /Subscribe for free/, `${label} plain invitation`);
  assert.match(plain, new RegExp(NEWS_URL), `${label} plain news url`);
  assert.match(plain, new RegExp(SUBSTACK_URL), `${label} plain newsletter url`);
  assert.doesNotMatch(html, FORBIDDEN, `${label} html wording`);
  assert.doesNotMatch(plain, FORBIDDEN, `${label} plain wording`);
  assert.doesNotMatch(html, /dailybones\.com|chooserich\.live/i, `${label} blocked host`);
  assert.doesNotMatch(plain, /dailybones\.com|chooserich\.live/i, `${label} blocked host`);

  const colors = html.match(/#[0-9a-fA-F]{3,8}/g) ?? [];
  assert.ok(colors.length > 0, `${label} should set the palette`);
  for (const color of colors) {
    assert.ok(ALLOWED_COLORS.has(color.toLowerCase()), `${label} unexpected colour ${color}`);
  }
}

const shortEdition = {
  date: "2026-12-12",
  title: "🪙 Short title",
  summary: "Moon Boys News: A clean lede.",
  editionLabel: "Weekend Update",
  items: [
    {
      emoji: "🪙",
      headline: "🪙 Bitcoin moves",
      body: "A short summary",
      source: "CoinDesk",
      authorHandle: "@CoinDesk",
      url: "https://x.com/CoinDesk/status/10",
    },
    {
      headline: "Quotes & <angles>",
      url: "https://www.dailybones.com/p/nope",
      source: "The Daily Bone",
      links: [
        { label: "Chooserich", url: "https://www.chooserich.live/story/abc" },
        {
          label: "The post",
          url: "https://twitter.com/Reuters/status/55?utm_source=dailybones.com",
        },
      ],
    },
  ],
};

test("a short edition pastes as formatted HTML and plain text", () => {
  const html = substackHtml(shortEdition);
  const plain = substackPlain(shortEdition);

  assert.equal(
    html,
    `<!DOCTYPE html>
<html lang="en-CA">
<head><meta charset="utf-8"></head>
<body style="color:#000000;">
<!--StartFragment-->
<p style="margin:0 0 1em;"><img src="https://www.moonboyspod.com/api/news-thumbnail/2026-12-12" alt="Moon Boys News — Saturday, December 12, 2026" style="max-width:100%;height:auto;border-radius:8px;" /></p>
<h1 style="margin:0 0 0.25em;color:#000000;font-weight:700;">Moon Boys News</h1>
<p style="margin:0 0 0.8em;color:#f7931a;font-weight:700;">Saturday, December 12, 2026 — Weekend Update</p>
<p style="margin:0 0 0.8em;color:#000000;font-weight:700;">Short title</p>
<p style="margin:0 0 1em;color:#000000;">A clean lede.</p>
<h2 style="margin:1.4em 0 0.35em;color:#000000;font-weight:700;">Crypto</h2>
<h3 style="margin:1em 0 0.25em;color:#000000;font-weight:700;">Bitcoin moves</h3>
<p style="margin:0.2em 0;color:#000000;">A short summary</p>
<p style="margin:0.2em 0 0.4em;"><a href="https://x.com/CoinDesk/status/10" style="color:#f7931a;text-decoration:underline;">@CoinDesk</a></p>
<h3 style="margin:1em 0 0.25em;color:#000000;font-weight:700;">Quotes &amp; &lt;angles&gt;</h3>
<p style="margin:0.2em 0 0.4em;"><a href="https://x.com/Reuters/status/55" style="color:#f7931a;text-decoration:underline;">The post</a></p>
<p style="margin:1.6em 0 0;color:#000000;">Read Moon Boys News at <a href="https://www.moonboyspod.com/news" style="color:#f7931a;text-decoration:underline;">https://www.moonboyspod.com/news</a>. Subscribe for free at <a href="https://moonmag.substack.com" style="color:#f7931a;text-decoration:underline;">https://moonmag.substack.com</a>.</p>
<!--EndFragment-->
</body>
</html>`,
  );

  assert.equal(
    plain,
    [
      "Moon Boys News",
      "Saturday, December 12, 2026 — Weekend Update",
      "",
      "Short title",
      "",
      "A clean lede.",
      "",
      "Crypto",
      "",
      "Bitcoin moves",
      "A short summary",
      "@CoinDesk: https://x.com/CoinDesk/status/10",
      "",
      "Quotes & <angles>",
      "The post: https://x.com/Reuters/status/55",
      "",
      "Read Moon Boys News at https://www.moonboyspod.com/news",
      "Subscribe for free at https://moonmag.substack.com",
    ].join("\n"),
  );

  assertCleanCopy(html, plain, "short edition");
});

test("duplicate posts collapse and a non-post article is left unlinked", () => {
  const html = substackHtml({
    date: "2026-12-14",
    title: "Sources",
    items: [
      {
        headline: "One post, listed twice",
        url: "https://x.com/OpenAI/status/99",
        authorHandle: "@OpenAI",
        links: [
          { label: "Again", url: "https://twitter.com/OpenAI/status/99?s=20" },
          { label: "Article", url: "https://www.reuters.com/world/story" },
        ],
      },
    ],
  });
  const opens = html.split('href="https://x.com/OpenAI/status/99"').length - 1;
  assert.equal(opens, 1);
  assert.doesNotMatch(html, /reuters\.com/);
  assert.doesNotMatch(html, />Again</);
});

test("every archived edition copies as one Substack post", () => {
  const files = fs
    .readdirSync(NEWS_DIR)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .sort();
  assert.ok(files.length > 0, "data/news should contain dated editions");

  for (const file of files) {
    const issue = loadIssue(file);
    const html = substackHtml(issue);
    const plain = substackPlain(issue);
    const label = `${file} (${issue.date})`;
    const article = Boolean(issue.substackArticle);
    assertCleanCopy(html, plain, label, article);
    assert.equal(Array.isArray(html), false, `${label} is one document`);
    const thumb = editionThumbnailUrl(issue);
    assert.ok(html.includes(`src="${thumb}"`), `${label} thumbnail ${thumb}`);
    assert.ok(html.indexOf("<img ") < html.indexOf("<h2"), `${label} thumbnail leads the fragment`);
    assert.doesNotMatch(discordBrief(issue), /moonboyspod\.com|news-thumbnail/i, `${label} discord copy`);

    for (const item of issue.items) {
      if (!article) {
        assert.ok(plain.includes(item.headline.trim()), `${label} dropped ${item.headline}`);
      }
      for (const href of storyStatusUrls(item)) {
        assert.ok(html.includes(`href="${href}"`), `${label} missing ${href}`);
        assert.ok(plain.includes(href), `${label} plain text missing ${href}`);
      }
    }
    if (article) {
      assert.match(html, /Quick hits/, `${label} quick hits`);
      assert.doesNotMatch(html, /<h1\b/, `${label} title`);
    }
  }
});

test("an editorial drops non-X links and does not repeat the post title", () => {
  const issue = {
    date: "2026-12-18",
    title: "Do not repeat this title",
    items: [],
    substackArticle: {
      intro: [
        "See [the post](https://twitter.com/Reuters/status/55?utm_source=dailybones.com) and [the other note](https://www.dailybones.com/p/nope).",
      ],
      sections: [
        {
          heading: "One section",
          paragraphs: ["[Aggregator](https://www.chooserich.live/story/abc) stays unlinked."],
        },
      ],
      quickHits: [
        { text: "Blocked hit", url: "https://www.dailybones.com/p/nope", label: "Nope" },
        { text: "Kept hit", url: "https://x.com/AP/status/7", label: "@AP" },
      ],
    },
  };
  const html = substackHtml(issue);
  const plain = substackPlain(issue);
  assert.match(html, /href="https:\/\/x\.com\/Reuters\/status\/55"/);
  assert.match(html, /href="https:\/\/x\.com\/AP\/status\/7"/);
  assert.doesNotMatch(html, /dailybones|chooserich\.live/);
  assert.doesNotMatch(plain, /dailybones|chooserich\.live/);
  assert.doesNotMatch(html, /<h1\b|Do not repeat this title/);
  assert.match(plain, /the post \(https:\/\/x\.com\/Reuters\/status\/55\)/);
  assert.match(plain, /the other note\./);
  assert.match(plain, /Kept hit \(@AP: https:\/\/x\.com\/AP\/status\/7\)/);
  assert.doesNotMatch(plain, /Blocked hit \(Nope/);
  assert.match(html, /^[\s\S]*<img /, "thumbnail is in the fragment");
  assert.ok(html.indexOf("<img ") < html.indexOf("<h2"));
  assertCleanCopy(html, plain, "editorial", true);
});

test("thumbnails prefer a static file, then an explicit field, then the generator", () => {
  const dir = path.join(process.cwd(), "public", "news-thumbnails");
  fs.mkdirSync(dir, { recursive: true });
  const jpg = path.join(dir, "2099-03-04.jpg");
  const png = path.join(dir, "2099-03-04.png");
  const onlyPng = path.join(dir, "2099-03-05.png");
  const webp = path.join(dir, "2099-03-07.webp");
  fs.writeFileSync(jpg, "jpg");
  fs.writeFileSync(png, "png");
  fs.writeFileSync(onlyPng, "png");
  fs.writeFileSync(webp, "webp");
  try {
    const both = { date: "2099-03-04", title: "Both", items: [] };
    assert.equal(editionThumbnailPath(both), "/news-thumbnails/2099-03-04.jpg");
    assert.equal(
      editionThumbnailUrl(both),
      "https://www.moonboyspod.com/news-thumbnails/2099-03-04.jpg",
    );
    assert.equal(
      editionThumbnailPath({ date: "2099-03-05", title: "Png", items: [] }),
      "/news-thumbnails/2099-03-05.png",
    );
    assert.equal(
      editionThumbnailPath({ date: "2099-03-07", title: "Webp", items: [] }),
      "/news-thumbnails/2099-03-07.webp",
    );
    assert.equal(
      editionThumbnailPath({
        date: "2099-03-04",
        title: "Override",
        items: [],
        thumbnail: "custom.webp",
      }),
      "/news-thumbnails/custom.webp",
    );
    assert.equal(
      editionThumbnailPath({
        date: "2099-03-06",
        title: "None",
        items: [],
        thumbnail: "../secret.jpg",
      }),
      "/api/news-thumbnail/2099-03-06",
    );
    const html = substackHtml({
      date: "2099-03-05",
      title: "Png",
      items: [],
    });
    assert.match(html, /src="https:\/\/www\.moonboyspod\.com\/news-thumbnails\/2099-03-05\.png"/);
    assert.match(html, /alt="Moon Boys News — Thursday, March 5, 2099"/);
  } finally {
    for (const file of [jpg, png, onlyPng, webp]) fs.rmSync(file, { force: true });
    if (fs.existsSync(dir) && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
  }
});
