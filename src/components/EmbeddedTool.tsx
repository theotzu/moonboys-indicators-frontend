"use client";

import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { embedAuthMessage, type EmbedAuthMessage } from "@/lib/embedAuth";
import { isEmbedOrigin, type EmbedOrigin } from "@/lib/embedOrigins";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowser";

/** Only the Desk asks the parent for the visible slice of its iframe. */
const DESK_ORIGIN: EmbedOrigin = "https://moon-boys-desk.vercel.app";

function embedOrigin(src: string): EmbedOrigin | null {
  try {
    const origin = new URL(src).origin;
    return isEmbedOrigin(origin) ? origin : null;
  } catch {
    return null;
  }
}

function messageType(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const type = (data as { type?: unknown }).type;
  return typeof type === "string" ? type : null;
}

function isWindowSource(source: MessageEventSource | null): source is Window {
  return !!source && "closed" in source;
}

/** Ignore 1–4px iframe jitter. Only commit height moves of 8px or more. */
const HEIGHT_DELTA_PX = 8;

const HEIGHT_MESSAGE_TYPES = new Set(["moonboys-desk-height", "moonboys-embed-height"]);

/**
 * Document height of embeds that do not post one.
 * Wide is above 900px, mid is 601–900px, narrow is 600px and under.
 * Each figure is the measured in-flow height of that app's default view,
 * plus room for a few more table rows, so the frame does not scroll inside.
 */
const EMBED_FLOORS: Record<string, { wide: number; mid?: number; narrow?: number }> = {
  "https://moon-boys-portfolio.vercel.app": { wide: 2000, mid: 2600, narrow: 3200 },
  "https://position-desk.vercel.app": { wide: 1040, narrow: 1600 },
};

function embedFrameHeight(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.max(700, Math.min(40000, Math.ceil(value)));
}

/**
 * Visible slice of the Desk iframe, in iframe coordinates.
 * `top` is pixels from the iframe's top edge to the first pixel below the
 * fixed navbar. `height` is how many pixels of the iframe are on screen.
 * Matches the contract in moon-boys-desk `public/edge-follow.js`.
 */
function deskViewport(iframe: HTMLIFrameElement) {
  const rect = iframe.getBoundingClientRect();
  const nav = document.querySelector("nav");
  const viewTop = nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0;
  const viewBottom = window.innerHeight;
  const visibleTop = Math.max(rect.top, viewTop);
  const visibleBottom = Math.min(rect.bottom, viewBottom);
  const height = Math.max(0, visibleBottom - visibleTop);
  const top = height > 0 ? visibleTop - rect.top : 0;
  return { type: "moonboys-desk-viewport" as const, top, height };
}

export function EmbeddedTool({
  name,
  src,
  syncHeight = true,
}: {
  name: string;
  src: string;
  /** Apply a document-height message from the embed. Defaults on. */
  syncHeight?: boolean;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pendingRef = useRef<Array<{ target: Window; origin: EmbedOrigin }>>([]);
  const hadSessionRef = useRef(false);
  const sessionRef = useRef<Session | null>(null);
  const loadingRef = useRef(true);
  const [frameHeight, setFrameHeight] = useState<number | null>(null);
  const [frameReady, setFrameReady] = useState(false);
  const { session, loading, signInWithGoogle, signOut } = useAuth();
  const targetOrigin = embedOrigin(src);

  useLayoutEffect(() => {
    sessionRef.current = session;
    loadingRef.current = loading;
  }, [session, loading]);

  const messageForEmbed = useCallback(async (): Promise<EmbedAuthMessage | null> => {
    const known = sessionRef.current;
    let live = known;
    if (known?.access_token) {
      try {
        const { data, error } = await getSupabaseBrowserClient().auth.getSession();
        const current = sessionRef.current;
        if (!current?.access_token) live = null;
        else if (!error && data.session?.access_token) live = data.session;
        else live = current;
      } catch {
        live = sessionRef.current;
      }
    }
    if (live?.access_token && live.user) hadSessionRef.current = true;
    return embedAuthMessage(live, hadSessionRef.current);
  }, []);

  function deliver(message: EmbedAuthMessage | null, targets: Array<{ target: Window; origin: EmbedOrigin }>) {
    if (!message) return;
    for (const item of targets) item.target.postMessage(message, item.origin);
  }

  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    void (async () => {
      const message = await messageForEmbed();
      if (cancelled) return;
      const targets: Array<{ target: Window; origin: EmbedOrigin }> = [];
      if (targetOrigin) {
        const frame = iframeRef.current?.contentWindow;
        if (frame) targets.push({ target: frame, origin: targetOrigin });
      }
      targets.push(...pendingRef.current.splice(0, pendingRef.current.length));
      deliver(message, targets);
    })();
    return () => {
      cancelled = true;
    };
  }, [loading, messageForEmbed, session, targetOrigin]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isEmbedOrigin(event.origin)) return;
      const type = messageType(event.data);
      // Height only. Middle-click autoscroll messages are handled by
      // MiddleClickAutoscroll so a frame that cannot scroll can still move
      // this page. Leave those types untouched here.
      if (type && HEIGHT_MESSAGE_TYPES.has(type) && syncHeight && event.origin === targetOrigin) {
        const frame = iframeRef.current?.contentWindow;
        if (!frame || event.source !== frame) return;
        const height = embedFrameHeight((event.data as { height?: unknown }).height);
        if (height !== null) {
          setFrameHeight((current) => {
            if (current !== null && Math.abs(height - current) < HEIGHT_DELTA_PX) return current;
            return height;
          });
        }
        return;
      }
      if (type === "moonboys-auth-request") {
        if (!isWindowSource(event.source)) return;
        const target = event.source;
        const origin = event.origin;
        if (loadingRef.current) {
          pendingRef.current.push({ target, origin });
          return;
        }
        void (async () => {
          const message = await messageForEmbed();
          deliver(message, [{ target, origin }]);
        })();
        return;
      }
      if (type === "moonboys-auth-trigger-signin") {
        void signInWithGoogle();
        return;
      }
      if (type === "moonboys-auth-trigger-signout") {
        void signOut();
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [messageForEmbed, signInWithGoogle, signOut, syncHeight, targetOrigin]);

  useEffect(() => {
    if (targetOrigin !== DESK_ORIGIN) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    let frameId = 0;
    let disposed = false;
    const post = () => {
      frameId = 0;
      if (disposed) return;
      const node = iframeRef.current;
      const frame = node?.contentWindow;
      if (!node || !frame) return;
      frame.postMessage(deskViewport(node), DESK_ORIGIN);
    };
    const queue = () => {
      if (frameId) return;
      frameId = requestAnimationFrame(post);
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== DESK_ORIGIN) return;
      if (messageType(event.data) !== "moonboys-desk-viewport-request") return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      queue();
    };

    queue();
    iframe.addEventListener("load", queue);
    window.addEventListener("resize", queue);
    // Scroll does not bubble. Capture on window covers the page and any nested scroller.
    window.addEventListener("scroll", queue, { capture: true, passive: true });
    window.addEventListener("message", onMessage);

    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(queue) : null;
    // Border box is what getBoundingClientRect reports, including the open mobile menu.
    ro?.observe(iframe, { box: "border-box" });
    const nav = document.querySelector("nav");
    if (nav) ro?.observe(nav, { box: "border-box" });

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      iframe.removeEventListener("load", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("scroll", queue, { capture: true });
      window.removeEventListener("message", onMessage);
      ro?.disconnect();
    };
  }, [targetOrigin]);

  const frameMotion = frameReady
    ? "translate-y-0 opacity-100"
    : "translate-y-2 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100";

  const floor = targetOrigin ? EMBED_FLOORS[targetOrigin] : undefined;
  const measured = syncHeight && frameHeight ? frameHeight : null;

  return (
    <div className="bg-black">
      <h1 className="sr-only">{name}</h1>
      <iframe
        ref={iframeRef}
        title={name}
        src={src}
        onLoad={() => {
          setFrameReady(true);
          if (!targetOrigin) return;
          const frame = iframeRef.current?.contentWindow;
          if (!frame) return;
          if (loadingRef.current) {
            pendingRef.current.push({ target: frame, origin: targetOrigin });
            return;
          }
          void (async () => {
            const message = await messageForEmbed();
            deliver(message, [{ target: frame, origin: targetOrigin }]);
          })();
        }}
        allow="clipboard-write; clipboard-read"
        style={{
          backgroundColor: "#000000",
          colorScheme: "dark",
          ["--embed-min" as string]: floor ? `${floor.wide}px` : "0px",
          ["--embed-mid" as string]: floor?.mid ? `${floor.mid}px` : undefined,
          ["--embed-narrow" as string]: floor?.narrow ? `${floor.narrow}px` : undefined,
          ["--embed-measured" as string]: measured ? `${measured}px` : undefined,
        }}
        className={`embed-enter embed-frame block w-full border-0 bg-black ${measured ? "is-measured" : ""} ${frameMotion}`}
      />
    </div>
  );
}
