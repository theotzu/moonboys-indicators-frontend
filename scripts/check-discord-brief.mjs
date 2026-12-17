import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DISCORD_BRIEF_LIMIT,
  discordBrief,
  discordBriefParts,
  escapeDiscordMarkdown,
} from "../src/lib/newsPresent.ts";

/** Discord Nitro's message limit. A longer post is split into parts. */
const PASTE_LIMIT = 4000;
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
    if (!text.includes(`**${escapeDiscordMarkdown(item.headline)}**`)) break;
    kept += 1;
  }
  for (const item of (issue.items ?? []).slice(kept)) {
    assert.equal(
      text.includes(`**${escapeDiscordMarkdown(item.headline)}**`),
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

test("every archived edition copies in full, and splits only past 4,000 characters", (t) => {
  const files = fs
    .readdirSync(NEWS_DIR)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .sort();
  assert.ok(files.length > 0, "data/news should contain dated editions");
  for (const file of files) {
    const issue = loadIssue(file);
    const text = discordBrief(issue);
    const parts = discordBriefParts(issue);
    const label = `${file} (${issue.date})`;
    assert.equal(
      keptPrefix(issue, text),
      issue.items.length,
      `${label} dropped a story from the full post`,
    );

    if (text.length <= PASTE_LIMIT) {
      const kept = assertSingleBrief(issue, text, label);
      assert.deepEqual(parts, [text], `${label} should be one unsplit block`);
      t.diagnostic(
        `${issue.date}: ${text.length} characters, one block, ${kept.stories} stories, ${kept.summaries} of ${kept.summariesAvailable} summaries`,
      );
      continue;
    }

    assert.ok(parts.length > 1, `${label} should split after ${PASTE_LIMIT} characters`);
    for (const part of parts) {
      assert.ok(
        part.length <= DISCORD_BRIEF_LIMIT,
        `${label} part is ${part.length} characters (limit ${DISCORD_BRIEF_LIMIT})`,
      );
    }
    assert.equal(parts.join("\n\n"), text, `${label} parts should rebuild the full post`);
    t.diagnostic(`${issue.date}: ${text.length} characters in ${parts.length} parts`);
  }
});

test("2026-12-17 copies as one unsplit block, including the stories after item 11", () => {
  const issue = loadIssue("2026-12-17.json");
  const text = discordBrief(issue);
  const parts = discordBriefParts(issue);
  assert.equal(parts.length, 1);
  assert.deepEqual(parts, [text]);
  assert.ok(
    text.length > 2000,
    `the full post is ${text.length} characters, which the old 2,000 limit would have split`,
  );
  assert.ok(text.length <= PASTE_LIMIT, `${text.length} exceeds ${PASTE_LIMIT}`);
  assert.ok(issue.items.length > 11, "the edition should have a story after item 11");

  const item11 = issue.items[10].headline;
  const item12 = issue.items[11].headline;
  const last = issue.items.at(-1).headline;
  for (const headline of [item11, item12, last]) {
    assert.equal(
      text.includes(`**${escapeDiscordMarkdown(headline)}**`),
      true,
      `missing ${headline}`,
    );
  }
  assert.equal(text.split("**Thursday, December 17, 2026").length - 1, 1);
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

test("stories that fit on their own stay whole when the post splits past 4,000 characters", () => {
  const summary = Array.from({ length: 500 }, () => "amber").join(" ");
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
  const parts = discordBriefParts(issue);
  assert.ok(text.length > PASTE_LIMIT, `${text.length} should need more than one part`);
  assert.ok(parts.length > 1);
  assert.equal(parts.join("\n\n"), text);
  for (const part of parts) {
    assert.ok(part.length <= DISCORD_BRIEF_LIMIT, `${part.length} exceeds ${DISCORD_BRIEF_LIMIT}`);
  }
  assert.equal(text.includes(summary), true);
  assert.equal(text.includes("…"), false);
  assert.match(text, /\[One\]\(<https:\/\/example\.com\/one>\)/);
  assert.match(
    text,
    /\[Two\]\(<https:\/\/example\.com\/very-long-story>\) · \[Also\]\(<https:\/\/example\.com\/second-link>\)/,
  );
  assert.equal(text.includes("**First story**"), true);
  assert.equal(text.includes("**Second story**"), true);
});

test("a summary with no word boundary is dropped from its part instead of cut", () => {
  const body = "A".repeat(4000);
  const issue = {
    date: "2026-12-11",
    title: "Solid word",
    items: [
      {
        emoji: "🪙",
        headline: "First story",
        body,
        source: "One",
        url: "https://example.com/one",
      },
    ],
  };
  const text = discordBrief(issue);
  const parts = discordBriefParts(issue);
  assert.ok(text.length > DISCORD_BRIEF_LIMIT);
  assert.equal(text.includes(body), true);
  assert.match(text, /\*\*First story\*\*/);
  assert.match(text, /\[One\]\(<https:\/\/example\.com\/one>\)/);
  assert.ok(parts.length >= 1);
  for (const part of parts) {
    assert.ok(part.length <= DISCORD_BRIEF_LIMIT, `${part.length} exceeds ${DISCORD_BRIEF_LIMIT}`);
    assert.equal(part.includes("AAA"), false);
    assert.equal(part.includes("…"), false);
  }
  const pasted = parts.join("\n\n");
  assert.match(pasted, /\*\*First story\*\*/);
  assert.match(pasted, /\[One\]\(<https:\/\/example\.com\/one>\)/);
});

test("a long summary is shortened on a word boundary inside its part only", () => {
  const summary = Array.from({ length: 900 }, () => "amber").join(" ");
  const issue = {
    date: "2026-12-11",
    title: "Word boundary",
    items: [
      {
        emoji: "🪙",
        headline: "First story",
        body: summary,
        source: "One",
        url: "https://example.com/one",
      },
    ],
  };
  const text = discordBrief(issue);
  const parts = discordBriefParts(issue);
  assert.equal(text.includes(summary), true);
  assert.ok(text.length > DISCORD_BRIEF_LIMIT);
  const storyPart = parts.find((part) => part.includes("**First story**"));
  assert.ok(storyPart);
  assert.ok(storyPart.length <= DISCORD_BRIEF_LIMIT);
  assert.equal(storyPart.includes(summary), false);
  const summaryText = summaryOf(storyPart.slice(storyPart.indexOf("🪙")));
  assert.match(summaryText, /amber…$/);
  assert.equal(summary.startsWith(summaryText.slice(0, -1)), true);
  assert.match(storyPart, /\[One\]\(<https:\/\/example\.com\/one>\)/);
});

test("every story stays in the full post when the post splits past 4,000 characters", () => {
  const items = Array.from({ length: 30 }, (_, index) => ({
    emoji: "🪙",
    headline: `Story ${String(index + 1).padStart(2, "0")} stays whole`,
    body: "This summary stays in the full post and in whichever part can hold the story.",
    source: "Desk",
    url: `https://example.com/${"a".repeat(40)}/${index}`,
  }));
  const issue = {
    date: "2026-12-12",
    editionLabel: "Weekend Update",
    title: "Overflow",
    items,
  };
  const text = discordBrief(issue);
  const parts = discordBriefParts(issue);
  assert.ok(text.length > PASTE_LIMIT);
  assert.ok(parts.length > 1);
  assert.equal(parts.join("\n\n"), text);
  assert.equal(keptPrefix(issue, text), items.length);
  assert.match(text, /\*\*Story 01 stays whole\*\*/);
  assert.match(text, /\*\*Story 30 stays whole\*\*/);
  assert.equal(text.includes("This summary stays"), true);
  assert.equal(text.includes("…"), false);
  for (const part of parts) {
    assert.ok(part.length <= DISCORD_BRIEF_LIMIT, `${part.length} exceeds ${DISCORD_BRIEF_LIMIT}`);
  }
});

test("escapeDiscordMarkdown escapes Discord markdown characters", () => {
  const specials = "\\*_~`|>[]";
  assert.equal(
    escapeDiscordMarkdown(`hi ${specials} there`),
    `hi ${[...specials].map((char) => `\\${char}`).join("")} there`,
  );
  assert.equal(escapeDiscordMarkdown("plain words"), "plain words");
});

test("handles with __, *, and ~~ are escaped and their urls are not", () => {
  const underline = "https://x.com/Alexis__Ouellet/status/2132166554980618595";
  const star = "https://x.com/news*desk/status/1";
  const strike = "https://x.com/news~~desk/status/2";
  const text = discordBrief({
    date: "2026-12-14",
    title: "Open_close *stars*",
    editionLabel: "Daily_Edition",
    items: [
      {
        emoji: "📉",
        headline:
          "Leaked financials show OpenAI trailed Q4 revenue targets, missing a business product goal by 42%",
        source: "@Alexis__Ouellet",
        url: underline,
      },
      {
        emoji: "🪙",
        headline: "BTC_USD *rips*",
        source: "@news*desk",
        url: star,
      },
      {
        emoji: "📈",
        headline: "Range stays whole",
        body: "range_bound ~~soft~~",
        source: "@news~~desk",
        url: strike,
      },
    ],
  });

  assert.ok(text.length <= DISCORD_BRIEF_LIMIT, `${text.length} exceeds ${DISCORD_BRIEF_LIMIT}`);
  assert.equal(
    text.includes(
      "📉 **Leaked financials show OpenAI trailed Q4 revenue targets, missing a business product goal by 42%** — [@Alexis\\_\\_Ouellet](<https://x.com/Alexis__Ouellet/status/2132166554980618595>)",
    ),
    true,
  );
  assert.equal(
    text.includes("🪙 **BTC\\_USD \\*rips\\*** — [@news\\*desk](<https://x.com/news*desk/status/1>)"),
    true,
  );
  assert.equal(
    text.includes(
      "📈 **Range stays whole** — range\\_bound \\~\\~soft\\~\\~ — [@news\\~\\~desk](<https://x.com/news~~desk/status/2>)",
    ),
    true,
  );
  assert.equal(text.includes("_Open\\_close \\*stars\\*_"), true);
  assert.equal(text.includes("**Monday, December 14, 2026 — Daily\\_Edition**"), true);
  for (const url of [underline, star, strike]) {
    assert.equal(text.includes(`(<${url}>)`), true);
    assert.equal(text.includes(`(<${url.replaceAll("_", "\\_").replaceAll("*", "\\*").replaceAll("~", "\\~")}>)`), false);
  }
});

test("escape characters count toward the 4,000 limit", () => {
  const summary = Array.from({ length: 700 }, () => "aa_bb").join(" ");
  const issue = {
    date: "2026-12-14",
    title: "Limit_check",
    items: [
      {
        emoji: "📉",
        headline: "Open_story",
        body: summary,
        source: "@Alexis__Ouellet",
        url: "https://x.com/Alexis__Ouellet/status/2132166554980618595",
      },
    ],
  };
  const text = discordBrief(issue);
  const parts = discordBriefParts(issue);

  assert.ok(text.length > DISCORD_BRIEF_LIMIT, `${text.length} should count escaped characters`);
  assert.match(text, /aa\\_bb/);
  assert.equal(text.includes("aa_bb"), false);
  assert.equal(
    text.includes("(<https://x.com/Alexis__Ouellet/status/2132166554980618595>)"),
    true,
  );
  assert.equal(text.includes("(<https://x.com/Alexis\\_\\_Ouellet/"), false);
  for (const part of parts) {
    assert.ok(part.length <= DISCORD_BRIEF_LIMIT, `${part.length} exceeds ${DISCORD_BRIEF_LIMIT}`);
    assert.equal(part.includes("aa_bb"), false);
  }
});

test("a title that cannot fit is kept in the full post and omitted whole from the parts", () => {
  const headline = "Uncuttitle".repeat(450);
  const issue = {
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
  };
  const text = discordBrief(issue);
  const parts = discordBriefParts(issue);
  assert.ok(text.length > DISCORD_BRIEF_LIMIT);
  assert.equal(text.includes(headline), true);
  assert.equal(text.includes("…"), false);
  assert.match(text, /^\*\*Friday, December 11, 2026\*\*/);
  for (const part of parts) {
    assert.ok(part.length <= DISCORD_BRIEF_LIMIT);
    assert.equal(part.includes("Uncuttitle"), false);
    assert.equal(part.includes("…"), false);
  }
  assert.match(parts[0], /^\*\*Friday, December 11, 2026\*\*/);
});
