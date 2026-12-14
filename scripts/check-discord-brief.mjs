import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { DISCORD_BRIEF_LIMIT, discordBrief } from "../src/lib/newsPresent.ts";

/** Discord's non-Nitro message limit. A longer paste becomes message.txt. */
const PASTE_LIMIT = 2000;
const NEWS_DIR = path.join(process.cwd(), "data", "news");

function loadIssue(file) {
  return JSON.parse(fs.readFileSync(path.join(NEWS_DIR, file), "utf8"));
}

function storyUrls(issue) {
  const urls = [];
  for (const item of issue.items ?? []) {
    if (Array.isArray(item.links) && item.links.length > 0) {
      for (const link of item.links) {
        if (link?.url) urls.push(link.url);
      }
    } else if (item.url) {
      urls.push(item.url);
    }
  }
  return urls;
}

function assertWithinPasteLimit(chunks, label) {
  assert.ok(chunks.length > 0, `${label} produced no chunks`);
  assert.match(chunks[0], /^\*\*/, `${label} first chunk should keep the date header`);
  for (const [index, chunk] of chunks.entries()) {
    assert.ok(
      chunk.length <= PASTE_LIMIT,
      `${label} part ${index + 1} is ${chunk.length} characters (Discord limit ${PASTE_LIMIT})`,
    );
    assert.ok(
      chunk.length <= DISCORD_BRIEF_LIMIT,
      `${label} part ${index + 1} is ${chunk.length} characters (formatter limit ${DISCORD_BRIEF_LIMIT})`,
    );
  }
}

test("today's news brief stays within Discord's paste limit", (t) => {
  const latest = loadIssue("latest.json");
  const chunks = discordBrief(latest);
  assertWithinPasteLimit(chunks, latest.date);
  const lengths = chunks.map((chunk) => chunk.length);
  t.diagnostic(
    `${latest.date}: ${chunks.length} chunk(s), ${lengths.join(", ")} characters`,
  );

  const joined = chunks.join("\n\n");
  assert.doesNotMatch(joined, /moonboyspod\.com/i);
  assert.doesNotMatch(joined, /Moon Boys/);

  for (const url of storyUrls(latest)) {
    const hits = chunks.filter((chunk) => chunk.includes(`<${url}>`));
    assert.equal(hits.length, 1, `${url} should sit whole inside one chunk`);
  }
});

test("archived editions stay within Discord's paste limit", () => {
  const files = fs
    .readdirSync(NEWS_DIR)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name));
  assert.ok(files.length > 0, "expected dated news files");
  for (const file of files) {
    const issue = loadIssue(file);
    const chunks = discordBrief(issue);
    assertWithinPasteLimit(chunks, file);
    for (const url of storyUrls(issue)) {
      const hits = chunks.filter((chunk) => chunk.includes(`<${url}>`));
      assert.equal(hits.length, 1, `${file} ${url}`);
    }
  }
});

test("a short edition stays one message with the current formatting", () => {
  const chunks = discordBrief({
    date: "2026-12-12",
    title: "Short title",
    editionLabel: "Weekend Update",
    items: [
      {
        emoji: "🪙",
        headline: "Bitcoin moves",
        body: "A short summary",
        source: "CoinDesk",
        url: "https://example.com/story",
      },
      {
        emoji: "📈",
        headline: "Stocks follow",
        source: "Reuters",
        url: "https://example.com/markets",
      },
    ],
  });

  assert.deepEqual(chunks, [
    [
      "**Saturday, December 12, 2026 — Weekend Update**",
      "_Short title_",
      "",
      "🪙 **Bitcoin moves** — A short summary — [CoinDesk](<https://example.com/story>)",
      "",
      "📈 **Stocks follow** — [Reuters](<https://example.com/markets>)",
    ].join("\n"),
  ]);
});

test("an oversized story is split on story boundaries and keeps its link", () => {
  const longBody = "B".repeat(4000);
  const chunks = discordBrief({
    date: "2026-12-11",
    title: "Split check",
    items: [
      {
        emoji: "🪙",
        headline: "First story",
        body: "A".repeat(1700),
        source: "One",
        url: "https://example.com/one",
      },
      {
        emoji: "📈",
        headline: "Second story",
        body: longBody,
        source: "Two",
        links: [
          { label: "Two", url: "https://example.com/very-long-story" },
          { label: "Also", url: "https://example.com/second-link" },
        ],
      },
    ],
  });

  assertWithinPasteLimit(chunks, "synthetic");
  assert.ok(chunks.length >= 2, "expected more than one chunk");
  assert.match(chunks[0], /^\*\*Friday, December 11, 2026\*\*/);

  const joined = chunks.join("\n\n");
  assert.match(joined, /\[One\]\(<https:\/\/example\.com\/one>\)/);
  assert.match(
    joined,
    /\[Two\]\(<https:\/\/example\.com\/very-long-story>\) · \[Also\]\(<https:\/\/example\.com\/second-link>\)/,
  );
  assert.equal(joined.includes(longBody), false);
  assert.match(joined, /…/);

  const second = chunks.find((chunk) => chunk.includes("https://example.com/very-long-story"));
  assert.ok(second);
  assert.match(second, /\[Two\]\(<https:\/\/example\.com\/very-long-story>\)/);
  assert.equal(second.includes("https://example.com/one"), false);
});
