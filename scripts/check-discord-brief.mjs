import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { DISCORD_BRIEF_LIMIT, discordBrief } from "../src/lib/newsPresent.ts";

/** Discord's non-Nitro message limit. A longer paste becomes message.txt. */
const PASTE_LIMIT = 2000;
const NEWS_DIR = path.join(process.cwd(), "data", "news");
const LINK_RE = /\[[^\]]*\]\(<https?:\/\/[^>\s]+>\)/g;

function loadIssue(file) {
  return JSON.parse(fs.readFileSync(path.join(NEWS_DIR, file), "utf8"));
}

function storyBlocks(text) {
  return text.split("\n\n").slice(1);
}

function blockHasSummary(block) {
  const open = block.indexOf("**");
  if (open < 0) return false;
  const close = block.indexOf("**", open + 2);
  if (close < 0) return false;
  const rest = block.slice(close + 2);
  if (!rest.startsWith(" — ")) return false;
  const after = rest.slice(3);
  return after.length > 0 && !after.startsWith("[");
}

function summaryOf(block) {
  if (!blockHasSummary(block)) return "";
  const close = block.indexOf("**", block.indexOf("**") + 2);
  const after = block.slice(close + 2).slice(3);
  const linkAt = after.lastIndexOf(" — [");
  return linkAt === -1 ? after : after.slice(0, linkAt);
}

function summariesAvailable(issue) {
  return (issue.items ?? []).filter((item) => {
    const body = typeof item.body === "string" ? item.body.trim() : "";
    return body.length > 0 && body !== item.headline;
  }).length;
}

function keptPrefix(issue, text) {
  let kept = 0;
  for (const item of issue.items ?? []) {
    if (!text.includes(`**${item.headline}**`)) break;
    kept += 1;
  }
  for (const item of (issue.items ?? []).slice(kept)) {
    assert.equal(
      text.includes(`**${item.headline}**`),
      false,
      `${item.headline} was kept out of order`,
    );
  }
  return kept;
}

function assertSingleBrief(issue, text, label) {
  assert.equal(typeof text, "string", `${label} should be one message`);
  assert.equal(Array.isArray(text), false);
  assert.match(text, /^\*\*/, `${label} should keep the bold date header`);
  assert.ok(
    text.length <= PASTE_LIMIT,
    `${label} is ${text.length} characters (Discord limit ${PASTE_LIMIT})`,
  );
  assert.ok(
    text.length <= DISCORD_BRIEF_LIMIT,
    `${label} is ${text.length} characters (formatter limit ${DISCORD_BRIEF_LIMIT})`,
  );
  assert.doesNotMatch(text, /moonboyspod\.com/i);
  assert.doesNotMatch(text, /Moon Boys/);

  const blocks = storyBlocks(text);
  const stories = keptPrefix(issue, text);
  assert.equal(blocks.length, stories, `${label} story blocks should match kept headlines`);

  const opens = text.split("](<").length - 1;
  const links = text.match(LINK_RE) ?? [];
  assert.equal(links.length, opens, `${label} cut a link`);

  return {
    stories,
    summaries: blocks.filter(blockHasSummary).length,
    summariesAvailable: summariesAvailable(issue),
  };
}

test("every archived edition brief is one message within Discord's paste limit", (t) => {
  const files = fs
    .readdirSync(NEWS_DIR)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .sort();
  assert.ok(files.length > 0, "data/news should contain dated editions");
  for (const file of files) {
    const issue = loadIssue(file);
    const text = discordBrief(issue);
    const kept = assertSingleBrief(issue, text, `${file} (${issue.date})`);
    t.diagnostic(
      `${issue.date}: ${text.length} characters, ${kept.stories} of ${issue.items.length} stories, ${kept.summaries} of ${kept.summariesAvailable} summaries`,
    );
  }
});

test("a short edition stays one message with the current formatting", () => {
  const text = discordBrief({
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

  assert.equal(
    text,
    [
      "**Saturday, December 12, 2026 — Weekend Update**",
      "_Short title_",
      "",
      "🪙 **Bitcoin moves** — A short summary — [CoinDesk](<https://example.com/story>)",
      "",
      "📈 **Stocks follow** — [Reuters](<https://example.com/markets>)",
    ].join("\n"),
  );
});

test("summaries are trimmed evenly on word boundaries and links stay whole", () => {
  const summary = Array.from({ length: 220 }, () => "amber").join(" ");
  const issue = {
    date: "2026-12-11",
    title: "Trim check",
    items: [
      {
        emoji: "🪙",
        headline: "First story",
        body: summary,
        source: "One",
        url: "https://example.com/one",
      },
      {
        emoji: "📈",
        headline: "Second story",
        body: summary,
        source: "Two",
        links: [
          { label: "Two", url: "https://example.com/very-long-story" },
          { label: "Also", url: "https://example.com/second-link" },
        ],
      },
    ],
  };
  const text = discordBrief(issue);
  const kept = assertSingleBrief(issue, text, "trim");
  assert.equal(kept.stories, 2);
  assert.equal(kept.summaries, 2);

  const [first, second] = storyBlocks(text).map(summaryOf);
  assert.equal(first, second);
  assert.match(first, /…$/);
  assert.match(first, /[a-z]…$/);
  assert.equal(summary.startsWith(first.slice(0, -1)), true);
  assert.equal(text.includes(summary), false);
  assert.match(text, /\[One\]\(<https:\/\/example\.com\/one>\)/);
  assert.match(
    text,
    /\[Two\]\(<https:\/\/example\.com\/very-long-story>\) · \[Also\]\(<https:\/\/example\.com\/second-link>\)/,
  );
});

test("a summary with no word boundary is dropped instead of cut", () => {
  const text = discordBrief({
    date: "2026-12-11",
    title: "Solid word",
    items: [
      {
        emoji: "🪙",
        headline: "First story",
        body: "A".repeat(4000),
        source: "One",
        url: "https://example.com/one",
      },
    ],
  });
  assert.ok(text.length <= DISCORD_BRIEF_LIMIT);
  assert.match(text, /\*\*First story\*\*/);
  assert.match(text, /\[One\]\(<https:\/\/example\.com\/one>\)/);
  assert.equal(text.includes("AAA"), false);
  assert.equal(text.includes("…"), false);
});

test("stories are dropped from the end when titles and links alone do not fit", () => {
  const items = Array.from({ length: 30 }, (_, index) => ({
    emoji: "🪙",
    headline: `Story ${String(index + 1).padStart(2, "0")} stays whole`,
    body: "This summary is removed before any story is dropped from the brief.",
    source: "Desk",
    url: `https://example.com/${"a".repeat(40)}/${index}`,
  }));
  const text = discordBrief({
    date: "2026-12-12",
    editionLabel: "Weekend Update",
    title: "Overflow",
    items,
  });
  const kept = assertSingleBrief({ items }, text, "overflow");
  assert.ok(kept.stories > 0);
  assert.ok(kept.stories < items.length);
  assert.equal(kept.summaries, 0);
  assert.match(text, /\*\*Story 01 stays whole\*\*/);
  assert.equal(text.includes("**Story 30 stays whole**"), false);
  assert.equal(text.includes("This summary"), false);
  assert.equal(text.includes("…"), false);
});

test("a title that cannot fit is omitted whole", () => {
  const headline = "Uncuttitle".repeat(300);
  const text = discordBrief({
    date: "2026-12-11",
    title: "Too big",
    items: [
      {
        emoji: "🪙",
        headline,
        source: "One",
        url: "https://example.com/one",
      },
    ],
  });
  assert.ok(text.length <= DISCORD_BRIEF_LIMIT);
  assert.equal(text.includes("Uncuttitle"), false);
  assert.equal(text.includes("…"), false);
  assert.match(text, /^\*\*Friday, December 11, 2026\*\*/);
});
