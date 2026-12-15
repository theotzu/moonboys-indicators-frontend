/**
 * Middle-click autoscroll for pages whose tools are cross-origin iframes.
 *
 * Chrome starts autoscroll on middle-button down only when the hit target has
 * a scrollable ancestor in that document. Desk, Portfolio, and Position Desk
 * are sized to their content, so the iframe never scrolls and the click stays
 * inside the frame. The parent scrolls, and it never sees the event.
 *
 * The embed forwards the gesture. Coordinates are iframe-viewport client
 * pixels. This module converts them with the iframe's bounding rect. The
 * parent replies so the embed can set its cursor and stop forwarding.
 *
 * Parent ← embed
 * - moonboys-autoscroll-start  { x, y }           middle mousedown
 * - moonboys-autoscroll-move   { x, y, buttons }  while the gesture is open
 * - moonboys-autoscroll-up     { button }         mouseup (0, 1, or 2+)
 * - moonboys-autoscroll-cancel {}                 key, second click, or blur
 *
 * Parent → embed
 * - moonboys-autoscroll-began  { x, y, scrollX, scrollY }
 *     x and y are the anchor echoed in iframe client pixels.
 * - moonboys-autoscroll-ended  {}
 *
 * A second start while a session is open ends it and does not start another.
 * That is Chrome's "click again to stop". Release without leaving the dead
 * zone keeps scrolling (toggled). Leaving the dead zone while the middle
 * button is still down arms holding mode, and the matching mouseup stops.
 *
 * Speed is Chrome's curve. Blink uses pow(|d|, 2.2) * 0.000008 as a fling
 * velocity, and FixedVelocityCurve multiplies by 5000, which is pixels per
 * second. The dead zone is 15 CSS pixels on each axis. prefers-reduced-motion
 * refuses the gesture. The embed must do the same and must not call
 * preventDefault when it refuses, so a link's middle click still opens a tab.
 */

export const AUTOSCROLL_START = "moonboys-autoscroll-start";
export const AUTOSCROLL_MOVE = "moonboys-autoscroll-move";
export const AUTOSCROLL_UP = "moonboys-autoscroll-up";
export const AUTOSCROLL_CANCEL = "moonboys-autoscroll-cancel";
export const AUTOSCROLL_BEGAN = "moonboys-autoscroll-began";
export const AUTOSCROLL_ENDED = "moonboys-autoscroll-ended";

/** Chrome's kNoMiddleClickAutoscrollRadius, in CSS pixels, per axis. */
export const AUTOSCROLL_DEAD_ZONE_PX = 15;

/** Blink exponent on the distance past the origin. The dead zone is not subtracted. */
export const AUTOSCROLL_EXPONENT = 2.2;

/**
 * Pixels per second per unit of pow(|distance|, exponent).
 * 0.000008 * 5000, from AutoscrollController and FixedVelocityCurve.
 */
export const AUTOSCROLL_PX_PER_SECOND = 0.04;

const COORD_LIMIT_PX = 100_000;

export type AutoscrollMode = "initial" | "holding" | "toggled";

export type AutoscrollInbound =
  | { type: "start"; x: number; y: number }
  | { type: "move"; x: number; y: number; buttons: number | null }
  | { type: "up"; button: number }
  | { type: "cancel" };

function record(data: unknown): Record<string, unknown> | null {
  if (!data || typeof data !== "object") return null;
  return data as Record<string, unknown>;
}

function coord(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (Math.abs(value) > COORD_LIMIT_PX) return null;
  return value;
}

function buttonMask(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isInteger(value)) return null;
  if (value < 0 || value > 31) return null;
  return value;
}

/** Middle button is bit 2 (value 4), matching MouseEvent.buttons. */
export function middleButtonDown(buttons: number | null): boolean | null {
  if (buttons === null) return null;
  return (buttons & 4) !== 0;
}

export function parseAutoscrollMessage(data: unknown): AutoscrollInbound | null {
  const message = record(data);
  if (!message) return null;
  const type = message.type;

  if (type === AUTOSCROLL_START || type === AUTOSCROLL_MOVE) {
    const x = coord(message.x);
    const y = coord(message.y);
    if (x === null || y === null) return null;
    if (type === AUTOSCROLL_START) return { type: "start", x, y };
    if ("buttons" in message && message.buttons !== undefined) {
      const buttons = buttonMask(message.buttons);
      if (buttons === null) return null;
      return { type: "move", x, y, buttons };
    }
    return { type: "move", x, y, buttons: null };
  }

  if (type === AUTOSCROLL_UP) {
    const button = buttonMask(message.button);
    if (button === null || button > 4) return null;
    return { type: "up", button };
  }

  if (type === AUTOSCROLL_CANCEL) return { type: "cancel" };
  return null;
}

/** Positive speed scrolls down or right. A disabled axis is always zero. */
export function autoscrollSpeed(distance: number, enabled: boolean): number {
  if (!enabled) return 0;
  const magnitude = Math.abs(distance);
  if (magnitude <= AUTOSCROLL_DEAD_ZONE_PX) return 0;
  return Math.sign(distance) * Math.pow(magnitude, AUTOSCROLL_EXPONENT) * AUTOSCROLL_PX_PER_SECOND;
}

export function pageScrollAxes(
  scrollWidth: number,
  clientWidth: number,
  scrollHeight: number,
  clientHeight: number,
): { x: boolean; y: boolean } {
  return {
    x: scrollWidth - clientWidth > 1,
    y: scrollHeight - clientHeight > 1,
  };
}

export function toParentViewport(rect: { left: number; top: number }, x: number, y: number) {
  return { x: rect.left + x, y: rect.top + y };
}

/**
 * CSS cursor for the pointer offset from the anchor. Axes the page cannot
 * scroll are ignored, matching Chrome's pan cursors. The embed copies this
 * table; the keywords are the contract.
 */
export function autoscrollCursor(dx: number, dy: number, scrollX: boolean, scrollY: boolean): string {
  const east = scrollX && dx > AUTOSCROLL_DEAD_ZONE_PX;
  const west = scrollX && dx < -AUTOSCROLL_DEAD_ZONE_PX;
  const north = scrollY && dy < -AUTOSCROLL_DEAD_ZONE_PX;
  const south = scrollY && dy > AUTOSCROLL_DEAD_ZONE_PX;

  if (north) {
    if (east) return "ne-resize";
    if (west) return "nw-resize";
    return "n-resize";
  }
  if (south) {
    if (east) return "se-resize";
    if (west) return "sw-resize";
    return "s-resize";
  }
  if (east) return "e-resize";
  if (west) return "w-resize";
  if (scrollY && !scrollX) return "ns-resize";
  if (scrollX && !scrollY) return "ew-resize";
  return "all-scroll";
}

/**
 * middleDown is true while MouseEvent.buttons includes the middle button.
 * null means the embed did not send a mask; velocity then decides alone.
 * Release during holding stops, so a missed mouseup still ends a drag.
 */
export function nextModeOnMove(
  mode: AutoscrollMode,
  velocityChanged: boolean,
  middleDown: boolean | null,
): AutoscrollMode | "stop" {
  if (mode === "holding" && middleDown === false) return "stop";
  if (mode !== "initial") return mode;
  if (middleDown === false) return "toggled";
  if (velocityChanged) return "holding";
  return mode;
}

/** Any mouseup ends a hold. A middle mouseup from the dead zone latches on. */
export function nextModeOnUp(mode: AutoscrollMode, button: number): AutoscrollMode | "stop" {
  if (mode === "holding") return "stop";
  if (mode === "initial" && button === 1) return "toggled";
  return mode;
}
