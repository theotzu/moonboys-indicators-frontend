"use client";

import { useEffect, useRef, useState } from "react";
import { isEmbedOrigin } from "@/lib/embedOrigins";
import {
  AUTOSCROLL_BEGAN,
  AUTOSCROLL_ENDED,
  autoscrollCursor,
  autoscrollSpeed,
  middleButtonDown,
  nextModeOnMove,
  nextModeOnUp,
  pageScrollAxes,
  parseAutoscrollMessage,
  toParentViewport,
  type AutoscrollMode,
} from "@/lib/middleClickAutoscroll";

type Session = {
  source: Window;
  origin: string;
  anchorX: number;
  anchorY: number;
  pointerX: number;
  pointerY: number;
  iframeX: number;
  iframeY: number;
  mode: AutoscrollMode;
  scrollX: boolean;
  scrollY: boolean;
  lastSpeedX: number;
  lastSpeedY: number;
};

type Anchor = {
  x: number;
  y: number;
  scrollX: boolean;
  scrollY: boolean;
};

/** Clicks a few pixels outside the frame box are still the frame's edge. */
const FRAME_SLOP_PX = 32;

function isWindow(source: MessageEventSource | null): source is Window {
  return !!source && "postMessage" in source && "closed" in source;
}

function frameForSource(source: MessageEventSource | null): HTMLIFrameElement | null {
  if (!isWindow(source)) return null;
  for (const frame of document.querySelectorAll("iframe")) {
    if (frame.contentWindow === source) return frame;
  }
  return null;
}

function readAxes() {
  const el = document.scrollingElement ?? document.documentElement;
  return pageScrollAxes(el.scrollWidth, el.clientWidth, el.scrollHeight, el.clientHeight);
}

function insideFrame(rect: DOMRect, x: number, y: number, slop: number) {
  return x >= -slop && y >= -slop && x <= rect.width + slop && y <= rect.height + slop;
}

function post(target: Window, origin: string, data: object) {
  try {
    if (target.closed) return;
    target.postMessage(data, origin);
  } catch {
    // The frame can detach between the click and the reply.
  }
}

function AnchorIcon({ scrollX, scrollY }: { scrollX: boolean; scrollY: boolean }) {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="12.5" fill="rgba(0,0,0,0.78)" stroke="rgba(255,255,255,0.92)" strokeWidth="1.25" />
      {scrollY ? (
        <path d="M15 4.2 12.15 8.15h5.7Z M15 25.8 17.85 21.85h-5.7Z" fill="rgba(255,255,255,0.95)" />
      ) : null}
      {scrollX ? (
        <path d="M4.2 15 8.15 12.15v5.7Z M25.8 15 21.85 17.85v-5.7Z" fill="rgba(255,255,255,0.95)" />
      ) : null}
      <circle cx="15" cy="15" r="1.35" fill="rgba(255,255,255,0.95)" />
    </svg>
  );
}

/**
 * Draws Chrome's autoscroll anchor and scrolls the page while an embed
 * reports the pointer. Native autoscroll still handles clicks on this
 * document. Only a forwarded middle click from a tool iframe starts here.
 */
export function MiddleClickAutoscroll() {
  const sessionRef = useRef<Session | null>(null);
  const residualRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef(0);
  const [anchor, setAnchor] = useState<Anchor | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    let lastTime = 0;
    let previousScrollBehavior = "";

    const applyCursor = (session: Session) => {
      const cursor = autoscrollCursor(
        session.pointerX - session.anchorX,
        session.pointerY - session.anchorY,
        session.scrollX,
        session.scrollY,
      );
      root.style.setProperty("--autoscroll-cursor", cursor);
    };

    const stop = () => {
      const session = sessionRef.current;
      sessionRef.current = null;
      residualRef.current.x = 0;
      residualRef.current.y = 0;
      lastTime = 0;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      root.classList.remove("moonboys-autoscroll");
      root.style.removeProperty("--autoscroll-cursor");
      if (root.style.scrollBehavior === "auto") root.style.scrollBehavior = previousScrollBehavior;
      setAnchor(null);
      if (session) post(session.source, session.origin, { type: AUTOSCROLL_ENDED });
    };

    const currentSpeed = (session: Session) => {
      const axes = readAxes();
      session.scrollX = axes.x;
      session.scrollY = axes.y;
      if (!axes.x && !axes.y) return null;
      return {
        x: autoscrollSpeed(session.pointerX - session.anchorX, axes.x),
        y: autoscrollSpeed(session.pointerY - session.anchorY, axes.y),
      };
    };

    const notePointer = (session: Session, x: number, y: number, middleDown: boolean | null) => {
      session.pointerX = x;
      session.pointerY = y;
      const speed = currentSpeed(session);
      if (!speed) {
        stop();
        return;
      }
      const changed = speed.x !== session.lastSpeedX || speed.y !== session.lastSpeedY;
      const next = nextModeOnMove(session.mode, changed, middleDown);
      if (next === "stop") {
        stop();
        return;
      }
      session.mode = next;
      session.lastSpeedX = speed.x;
      session.lastSpeedY = speed.y;
      applyCursor(session);
    };

    const tick = (now: number) => {
      rafRef.current = 0;
      const session = sessionRef.current;
      if (!session) return;

      const dt = lastTime === 0 ? 0 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const speed = currentSpeed(session);
      if (!speed) {
        stop();
        return;
      }

      if (dt > 0) {
        const residual = residualRef.current;
        residual.x += speed.x * dt;
        residual.y += speed.y * dt;
        if (Math.abs(residual.x) >= 0.01 || Math.abs(residual.y) >= 0.01) {
          const beforeX = window.scrollX;
          const beforeY = window.scrollY;
          window.scrollBy({ left: residual.x, top: residual.y, behavior: "instant" });
          const movedX = window.scrollX - beforeX;
          const movedY = window.scrollY - beforeY;
          residual.x = Math.abs(movedX) < 0.01 && Math.abs(residual.x) >= 1 ? 0 : residual.x - movedX;
          residual.y = Math.abs(movedY) < 0.01 && Math.abs(residual.y) >= 1 ? 0 : residual.y - movedY;
        }
      }

      if (!sessionRef.current) return;
      rafRef.current = requestAnimationFrame(tick);
    };

    const begin = (session: Session) => {
      sessionRef.current = session;
      residualRef.current.x = 0;
      residualRef.current.y = 0;
      lastTime = 0;
      previousScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      root.classList.add("moonboys-autoscroll");
      applyCursor(session);
      setAnchor({
        x: session.anchorX,
        y: session.anchorY,
        scrollX: session.scrollX,
        scrollY: session.scrollY,
      });
      rafRef.current = requestAnimationFrame(tick);
      post(session.source, session.origin, {
        type: AUTOSCROLL_BEGAN,
        x: session.iframeX,
        y: session.iframeY,
        scrollX: session.scrollX,
        scrollY: session.scrollY,
      });
    };

    const refuse = (target: Window, origin: string) => {
      post(target, origin, { type: AUTOSCROLL_ENDED });
    };

    const onMessage = (event: MessageEvent) => {
      if (!isEmbedOrigin(event.origin) || !isWindow(event.source)) return;
      const parsed = parseAutoscrollMessage(event.data);
      if (!parsed) return;

      const session = sessionRef.current;

      if (parsed.type === "start") {
        if (session) {
          const same = event.source === session.source;
          stop();
          if (!same) refuse(event.source, event.origin);
          return;
        }
        const frame = frameForSource(event.source);
        if (!frame) return;
        const rect = frame.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2 || !insideFrame(rect, parsed.x, parsed.y, FRAME_SLOP_PX)) {
          refuse(event.source, event.origin);
          return;
        }
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          refuse(event.source, event.origin);
          return;
        }
        const axes = readAxes();
        if (!axes.x && !axes.y) {
          refuse(event.source, event.origin);
          return;
        }
        const point = toParentViewport(rect, parsed.x, parsed.y);
        begin({
          source: event.source,
          origin: event.origin,
          anchorX: point.x,
          anchorY: point.y,
          pointerX: point.x,
          pointerY: point.y,
          iframeX: parsed.x,
          iframeY: parsed.y,
          mode: "initial",
          scrollX: axes.x,
          scrollY: axes.y,
          lastSpeedX: 0,
          lastSpeedY: 0,
        });
        return;
      }

      if (!session || event.source !== session.source) return;

      if (parsed.type === "cancel") {
        stop();
        return;
      }

      if (parsed.type === "up") {
        const next = nextModeOnUp(session.mode, parsed.button);
        if (next === "stop") stop();
        else session.mode = next;
        return;
      }

      const frame = frameForSource(event.source);
      if (!frame) {
        stop();
        return;
      }
      const rect = frame.getBoundingClientRect();
      if (!insideFrame(rect, parsed.x, parsed.y, FRAME_SLOP_PX)) return;
      const point = toParentViewport(rect, parsed.x, parsed.y);
      notePointer(session, point.x, point.y, middleButtonDown(parsed.buttons));
    };

    const onMouseMove = (event: MouseEvent) => {
      const session = sessionRef.current;
      if (!session) return;
      notePointer(session, event.clientX, event.clientY, (event.buttons & 4) !== 0);
    };

    const onMouseDown = () => {
      if (sessionRef.current) stop();
    };

    const onMouseUp = (event: MouseEvent) => {
      const session = sessionRef.current;
      if (!session) return;
      const next = nextModeOnUp(session.mode, event.button);
      if (next === "stop") stop();
      else session.mode = next;
    };

    const onKeyDown = () => {
      if (sessionRef.current) stop();
    };

    const onBlur = () => {
      if (!sessionRef.current) return;
      // A middle click focuses the tool iframe and blurs this window. That
      // focus move is the gesture itself, not the reader leaving the page.
      if (document.activeElement instanceof HTMLIFrameElement) return;
      stop();
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") stop();
    };

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => {
      if (motion.matches) stop();
    };

    window.addEventListener("message", onMessage);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, true);
    window.addEventListener("mouseup", onMouseUp, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("blur", onBlur);
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);

    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown, true);
      window.removeEventListener("mouseup", onMouseUp, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pagehide", stop);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
      stop();
    };
  }, []);

  if (!anchor) return null;

  const axes = anchor.scrollX && anchor.scrollY ? "both" : anchor.scrollX ? "x" : "y";

  return (
    <div
      data-autoscroll-anchor=""
      data-autoscroll-axes={axes}
      className="pointer-events-none fixed z-[80]"
      style={{ left: anchor.x, top: anchor.y, transform: "translate(-50%, -50%)" }}
    >
      <AnchorIcon scrollX={anchor.scrollX} scrollY={anchor.scrollY} />
    </div>
  );
}
