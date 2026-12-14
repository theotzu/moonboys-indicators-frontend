import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import {
  chooseSource,
  matchNewsletterStory,
  newsletterStories,
  normalizeNewsUrl,
  scorePost,
  upgradeAvatar,
  validateIssue,
  validateNewsDirectory,
} from "./news-sources.mjs";

test("avatar urls are stored at 400px", () => {
  assert.equal(
    upgradeAvatar("https://pbs.twimg.com/profile_images/1724403357094141952/g5KVAmVz_normal.jpg"),
    "https://pbs.twimg.com/profile_images/1724403357094141952/g5KVAmVz_400x400.jpg",
  );
  assert.equal(
    upgradeAvatar("https://pbs.twimg.com/profile_images/1/a_bigger.png?foo=1"),
    "https://pbs.twimg.com/profile_images/1/a_400x400.png",
  );
});

test("status links compare equal across hosts and tracking params", () => {
  assert.equal(
    normalizeNewsUrl("https://twitter.com/OpenAI/status/2131466959531442389?s=20"),
    normalizeNewsUrl("https://x.com/openai/status/2131466959531442389"),
  );
});

test("a shared newsletter url fails validation", () => {
  const errors = validateIssue(
    {
      date: "2026-12-14",
      title: "Broken",
      items: [
        {
          headline: "OpenAI eyes an early 2027 IPO",
          url: "https://www.dailybones.com/p/openai-eyes-early-2027-ipo",
          source: "The Daily Bone",
        },
        {
          headline: "OpenAI launches GPT-6.3 Astra",
          url: "https://www.dailybones.com/p/openai-eyes-early-2027-ipo",
          source: "The Daily Bone",
        },
      ],
    },
    "fixture",
  );
  assert.ok(errors.some((error) => /newsletter/i.test(error)));
  assert.ok(errors.some((error) => /share/i.test(error)));
});

test("the same url on one story's link list is not a duplicate", () => {
  const errors = validateIssue(
    {
      date: "2026-12-11",
      title: "Ok",
      items: [
        {
          headline: "One story",
          url: "https://x.com/OpenAI/status/1",
          source: "@OpenAI",
          avatar: "https://pbs.twimg.com/profile_images/1/a_400x400.jpg",
          links: [{ label: "OpenAI", url: "https://x.com/OpenAI/status/1" }],
        },
      ],
    },
    "fixture",
  );
  assert.deepEqual(errors, []);
});

test("an X story with no avatar fails validation", () => {
  const errors = validateIssue(
    {
      date: "2026-12-14",
      title: "No photo",
      items: [
        {
          headline: "A post",
          url: "https://x.com/chainalysis/status/2131750769732837693",
          source: "@chainalysis",
        },
      ],
    },
    "fixture",
  );
  assert.ok(errors.some((error) => /avatar/i.test(error)));
});

test("newsletter list items keep the story sentence and drop tracking params", () => {
  const html = `
    <ul>
      <li><p>OpenAI eyes an <a href="https://www.chooserich.live/story/openai-plans-2027-ipo-fcxzq6n?utm_source=www.dailybones.com">early 2027 IPO</a> following Anthropic's successful market debut</p></li>
      <li><p>OpenAI releases 12 math papers claiming proofs of the <a href="https://x.com/kimmonismus/status/2131805215082828086?utm_campaign=openai-eyes-early-2027-ipo">extended Riemann hypothesis</a> and abc conjecture</p></li>
    </ul>`;
  const stories = newsletterStories(html);
  assert.equal(stories.length, 2);
  assert.equal(stories[0].href, "https://www.chooserich.live/story/openai-plans-2027-ipo-fcxzq6n");
  assert.equal(stories[1].href, "https://x.com/kimmonismus/status/2131805215082828086");
  assert.match(matchNewsletterStory("OpenAI eyes an early 2027 IPO following Anthropic's successful market debut", stories).href, /openai-plans-2027-ipo/);
  assert.equal(
    matchNewsletterStory("OpenAI releases 12 math papers claiming proofs of the extended Riemann hypothesis and abc conjecture", stories).href,
    "https://x.com/kimmonismus/status/2131805215082828086",
  );
});

test("the original post beats a paraphrase, and the named account wins a tie", () => {
  const headline = "OpenAI launches GPT-6.3 Astra";
  const posts = [
    {
      kind: "x",
      handle: "WatcherGuru",
      url: "https://x.com/WatcherGuru/status/2131464627846570403",
      excerpt: "JUST IN: OpenAI officially launches its newest and most powerful AI model GPT-6.3 Astra.",
    },
    {
      kind: "x",
      handle: "OpenAI",
      url: "https://x.com/OpenAI/status/2131466959531442389",
      excerpt: "GPT-6.3 Astra can build things end to end that no model could before.",
    },
  ];
  assert.ok(scorePost(headline, posts[1]) > scorePost(headline, posts[0]));
  assert.equal(chooseSource(headline, posts).url, posts[1].url);
});

test("a story with no X post falls back to a primary article", () => {
  const chosen = chooseSource("Anthropic publishes the Responsible Scaling Policy update", [
    {
      kind: "article",
      handle: "",
      url: "https://www.techmeme.com/261211/p12",
      excerpt: "Anthropic publishes the Responsible Scaling Policy update",
    },
    {
      kind: "article",
      handle: "",
      url: "https://www.anthropic.com/research/responsible-scaling",
      excerpt: "Anthropic publishes the Responsible Scaling Policy update for Model 7",
    },
  ]);
  assert.equal(chosen.url, "https://www.anthropic.com/research/responsible-scaling");
});

test("the Business Insider exclusive outranks a quote of it", () => {
  const headline = "OpenAI eyes an early 2027 IPO following Anthropic's successful market debut";
  const chosen = chooseSource(headline, [
    {
      kind: "x",
      handle: "wallstengine",
      url: "https://x.com/wallstengine/status/2131514653339750871",
      excerpt:
        "OpenAI is eyeing a 1H27 IPO and privately telling industry insiders it wants to be ready near the start of the year, per Business Insider.",
    },
    {
      kind: "x",
      handle: "BusinessInsider",
      url: "https://x.com/BusinessInsider/status/2131510299484135494",
      excerpt: "Exclusive; OpenAI eyes early 2027 IPO after Anthropic's successful debut",
    },
  ]);
  assert.equal(chosen.url, "https://x.com/BusinessInsider/status/2131510299484135494");
});

test("committed editions have distinct non-newsletter sources and X avatars", () => {
  const errors = validateNewsDirectory(path.join(process.cwd(), "data", "news"));
  assert.deepEqual(errors, []);
});
