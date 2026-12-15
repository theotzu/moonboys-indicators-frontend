import assert from "node:assert/strict";
import test from "node:test";
import {
  AUTOSCROLL_BEGAN,
  AUTOSCROLL_CANCEL,
  AUTOSCROLL_DEAD_ZONE_PX,
  AUTOSCROLL_ENDED,
  AUTOSCROLL_EXPONENT,
  AUTOSCROLL_MOVE,
  AUTOSCROLL_PX_PER_SECOND,
  AUTOSCROLL_START,
  AUTOSCROLL_UP,
  autoscrollCursor,
  autoscrollSpeed,
  middleButtonDown,
  nextModeOnMove,
  nextModeOnUp,
  pageScrollAxes,
  parseAutoscrollMessage,
  toParentViewport,
} from "../src/lib/middleClickAutoscroll.ts";

test("chrome curve constants stay on the blink fling numbers", () => {
  assert.equal(AUTOSCROLL_DEAD_ZONE_PX, 15);
  assert.equal(AUTOSCROLL_EXPONENT, 2.2);
  assert.equal(AUTOSCROLL_PX_PER_SECOND, 0.000008 * 5000);
});

test("speed is zero inside the dead zone and follows the pointer outside it", () => {
  assert.equal(autoscrollSpeed(0, true), 0);
  assert.equal(autoscrollSpeed(15, true), 0);
  assert.equal(autoscrollSpeed(-15, true), 0);
  assert.equal(autoscrollSpeed(100, false), 0);

  const down = autoscrollSpeed(100, true);
  assert.ok(Math.abs(down - Math.pow(100, 2.2) * 0.04) < 1e-9);
  assert.equal(autoscrollSpeed(-100, true), -down);
  assert.ok(autoscrollSpeed(16, true) > 0);
  assert.ok(autoscrollSpeed(200, true) > down * 4);
});

test("cursor matches the axes the page can actually scroll", () => {
  assert.equal(autoscrollCursor(0, 0, false, true), "ns-resize");
  assert.equal(autoscrollCursor(0, 0, true, false), "ew-resize");
  assert.equal(autoscrollCursor(0, 0, true, true), "all-scroll");
  assert.equal(autoscrollCursor(0, 15, false, true), "ns-resize");
  assert.equal(autoscrollCursor(0, 15.1, false, true), "s-resize");
  assert.equal(autoscrollCursor(0, -40, false, true), "n-resize");
  assert.equal(autoscrollCursor(40, 40, false, true), "s-resize");
  assert.equal(autoscrollCursor(40, 40, true, true), "se-resize");
  assert.equal(autoscrollCursor(-40, -40, true, true), "nw-resize");
  assert.equal(autoscrollCursor(40, 0, true, true), "e-resize");
  assert.equal(autoscrollCursor(-40, 0, true, false), "w-resize");
});

test("click-release latches, and a drag release stops", () => {
  assert.equal(nextModeOnMove("initial", false, true), "initial");
  assert.equal(nextModeOnMove("initial", true, true), "holding");
  assert.equal(nextModeOnMove("initial", true, false), "toggled");
  assert.equal(nextModeOnMove("initial", true, null), "holding");
  assert.equal(nextModeOnMove("holding", false, false), "stop");
  assert.equal(nextModeOnMove("toggled", true, false), "toggled");

  assert.equal(nextModeOnUp("initial", 1), "toggled");
  assert.equal(nextModeOnUp("initial", 0), "initial");
  assert.equal(nextModeOnUp("holding", 1), "stop");
  assert.equal(nextModeOnUp("holding", 0), "stop");
  assert.equal(nextModeOnUp("toggled", 1), "toggled");
});

test("iframe client coordinates convert with the frame rect", () => {
  assert.deepEqual(toParentViewport({ left: -2000, top: 72 }, 250, 228), { x: -1750, y: 300 });
  assert.deepEqual(pageScrollAxes(1000, 999, 4000, 800), { x: false, y: true });
  assert.deepEqual(pageScrollAxes(1000, 800, 801, 800), { x: true, y: false });
});

test("middle button is bit 2 of MouseEvent.buttons", () => {
  assert.equal(middleButtonDown(null), null);
  assert.equal(middleButtonDown(0), false);
  assert.equal(middleButtonDown(1), false);
  assert.equal(middleButtonDown(4), true);
  assert.equal(middleButtonDown(5), true);
});

test("autoscroll messages parse, and existing embed messages do not", () => {
  assert.deepEqual(parseAutoscrollMessage({ type: AUTOSCROLL_START, x: 12, y: 40 }), {
    type: "start",
    x: 12,
    y: 40,
  });
  assert.deepEqual(parseAutoscrollMessage({ type: AUTOSCROLL_MOVE, x: 1.5, y: -2, buttons: 4 }), {
    type: "move",
    x: 1.5,
    y: -2,
    buttons: 4,
  });
  assert.deepEqual(parseAutoscrollMessage({ type: AUTOSCROLL_MOVE, x: 1, y: 2 }), {
    type: "move",
    x: 1,
    y: 2,
    buttons: null,
  });
  assert.deepEqual(parseAutoscrollMessage({ type: AUTOSCROLL_UP, button: 1 }), { type: "up", button: 1 });
  assert.deepEqual(parseAutoscrollMessage({ type: AUTOSCROLL_CANCEL }), { type: "cancel" });

  assert.equal(parseAutoscrollMessage({ type: "moonboys-desk-height", height: 1800 }), null);
  assert.equal(parseAutoscrollMessage({ type: "moonboys-embed-height", height: 1800 }), null);
  assert.equal(parseAutoscrollMessage({ type: "moonboys-desk-viewport", top: 72, height: 800 }), null);
  assert.equal(parseAutoscrollMessage({ type: "moonboys-desk-viewport-request" }), null);
  assert.equal(parseAutoscrollMessage({ type: "moonboys-auth-request" }), null);
  assert.equal(parseAutoscrollMessage({ type: "moonboys-auth-session", access_token: "x" }), null);
  assert.equal(parseAutoscrollMessage({ type: "moonboys-auth-signout" }), null);
  assert.equal(parseAutoscrollMessage({ type: "moonboys-auth-trigger-signin" }), null);
  assert.equal(parseAutoscrollMessage({ type: "moonboys-auth-trigger-signout" }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_BEGAN, x: 1, y: 2 }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_ENDED }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_START, x: "12", y: 4 }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_START, x: Number.NaN, y: 4 }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_START, x: Infinity, y: 4 }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_START, x: 1e7, y: 4 }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_MOVE, x: 1, y: 2, buttons: 1.5 }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_MOVE, x: 1, y: 2, buttons: 32 }), null);
  assert.equal(parseAutoscrollMessage({ type: AUTOSCROLL_UP, button: 8 }), null);
  assert.equal(parseAutoscrollMessage(null), null);
  assert.equal(parseAutoscrollMessage("moonboys-autoscroll-start"), null);
});
