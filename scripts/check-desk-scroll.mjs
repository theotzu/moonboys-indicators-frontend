import assert from "node:assert/strict";
import test from "node:test";
import {
  DESK_SCROLL_MESSAGE,
  deskFrameSrc,
  deskSectionFromHash,
  parseDeskScrollMessage,
  scrollTopForDeskSection,
} from "../src/lib/deskScroll.ts";

test("a Desk scroll message names a known section and its document offset", () => {
  const parsed = parseDeskScrollMessage({ type: DESK_SCROLL_MESSAGE, id: "etf", top: 4820.5 });
  assert.deepEqual(parsed, { id: "etf", top: 4820.5 });
});

test("sidebar section ids are accepted", () => {
  for (const id of ["halvings", "returns", "averages", "dxy", "compounding", "ranking"]) {
    assert.equal(parseDeskScrollMessage({ type: DESK_SCROLL_MESSAGE, id, top: 10 })?.id, id);
  }
});

test("unknown ids, missing offsets, and other message types are ignored", () => {
  assert.equal(parseDeskScrollMessage({ type: DESK_SCROLL_MESSAGE, id: "etf" }), null);
  assert.equal(parseDeskScrollMessage({ type: DESK_SCROLL_MESSAGE, id: "https://evil.example", top: 10 }), null);
  assert.equal(parseDeskScrollMessage({ type: DESK_SCROLL_MESSAGE, id: "ETF", top: 10 }), null);
  assert.equal(parseDeskScrollMessage({ type: DESK_SCROLL_MESSAGE, id: "etf", top: -1 }), null);
  assert.equal(parseDeskScrollMessage({ type: DESK_SCROLL_MESSAGE, id: "etf", top: 100_001 }), null);
  assert.equal(parseDeskScrollMessage({ type: DESK_SCROLL_MESSAGE, id: "etf", top: "4820" }), null);
  assert.equal(parseDeskScrollMessage({ type: "moonboys-desk-height", id: "etf", top: 10 }), null);
  assert.equal(parseDeskScrollMessage(null), null);
});

test("the section lands just below the fixed site header", () => {
  assert.equal(
    scrollTopForDeskSection({ iframeTop: 72, sectionTop: 2400, headerBottom: 72 }),
    2400,
  );
  assert.equal(
    scrollTopForDeskSection({ iframeTop: 80, sectionTop: 0, headerBottom: 76 }),
    4,
  );
  assert.equal(
    scrollTopForDeskSection({ iframeTop: 72, sectionTop: 0, headerBottom: 72 }),
    0,
  );
});

test("a parent hash is a known section id or nothing", () => {
  assert.equal(deskSectionFromHash("#etf"), "etf");
  assert.equal(deskSectionFromHash("#liquidity"), "liquidity");
  assert.equal(deskSectionFromHash(""), null);
  assert.equal(deskSectionFromHash("#"), null);
  assert.equal(deskSectionFromHash("#podcast"), null);
  assert.equal(deskSectionFromHash("#etf?x=1"), null);
});

test("the iframe src gains the section hash and keeps the Desk origin", () => {
  const src = "https://moon-boys-desk.vercel.app";
  assert.equal(deskFrameSrc(src, "etf"), "https://moon-boys-desk.vercel.app#etf");
  assert.equal(deskFrameSrc(src, "nope"), src);
  assert.equal(deskFrameSrc(src, null), src);
});
