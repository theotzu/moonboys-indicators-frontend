"use client";

import type { Session, User } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";

const EMBED_ORIGINS = [
  "https://moon-boys-desk.vercel.app",
  "https://moon-boys-portfolio.vercel.app",
  "https://position-desk.vercel.app",
] as const;

type EmbedOrigin = (typeof EMBED_ORIGINS)[number];

function isEmbedOrigin(origin: string): origin is EmbedOrigin {
  return (EMBED_ORIGINS as readonly string[]).includes(origin);
}

function embedOrigin(src: string): EmbedOrigin | null {
  try {
    const origin = new URL(src).origin;
    return isEmbedOrigin(origin) ? origin : null;
  } catch {
    return null;
  }
}

function metadataString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function sessionMessage(session: Session | null, user: User | null) {
  if (!session || !user) return { type: "moonboys-auth-signout" as const };
  const meta = user.user_metadata ?? {};
  return {
    type: "moonboys-auth-session" as const,
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    user: {
      id: user.id,
      email: user.email,
      name: metadataString(meta.full_name) || metadataString(meta.name),
      avatar_url: metadataString(meta.avatar_url),
    },
  };
}

function messageType(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const type = (data as { type?: unknown }).type;
  return typeof type === "string" ? type : null;
}

function isWindowSource(source: MessageEventSource | null): source is Window {
  return !!source && "closed" in source;
}

const DESK_ORIGIN = "https://moon-boys-desk.vercel.app";

/** Ignore 1–4px iframe jitter. Only commit height moves of 8px or more. */
const HEIGHT_DELTA_PX = 8;

function deskFrameHeight(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.max(700, Math.min(20000, Math.ceil(value)));
}

export function EmbeddedTool({
  name,
  src,
  syncHeight = false,
}: {
  name: string;
  src: string;
  syncHeight?: boolean;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pendingRef = useRef<Array<{ target: Window; origin: EmbedOrigin }>>([]);
  const [frameHeight, setFrameHeight] = useState<number | null>(null);
  const [frameReady, setFrameReady] = useState(false);
  const { session, user, loading, signInWithGoogle, signOut } = useAuth();
  const targetOrigin = embedOrigin(src);

  function postAuth(target: Window, origin: EmbedOrigin) {
    if (loading) {
      pendingRef.current.push({ target, origin });
      return;
    }
    target.postMessage(sessionMessage(session, user), origin);
  }

  function postToFrame() {
    if (!targetOrigin) return;
    const frame = iframeRef.current?.contentWindow;
    if (!frame) return;
    postAuth(frame, targetOrigin);
  }

  useEffect(() => {
    if (loading) return;
    const message = sessionMessage(session, user);
    if (targetOrigin) {
      const frame = iframeRef.current?.contentWindow;
      if (frame) frame.postMessage(message, targetOrigin);
    }
    const queued = pendingRef.current.splice(0, pendingRef.current.length);
    for (const item of queued) {
      item.target.postMessage(message, item.origin);
    }
  }, [loading, session, user, targetOrigin]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isEmbedOrigin(event.origin)) return;
      const type = messageType(event.data);
      if (type === "moonboys-desk-height" && syncHeight && event.origin === DESK_ORIGIN && event.origin === targetOrigin) {
        const frame = iframeRef.current?.contentWindow;
        if (!frame || event.source !== frame) return;
        const height = deskFrameHeight((event.data as { height?: unknown }).height);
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
        if (loading) {
          pendingRef.current.push({ target: event.source, origin: event.origin });
          return;
        }
        event.source.postMessage(sessionMessage(session, user), event.origin);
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
  }, [loading, session, user, signInWithGoogle, signOut, syncHeight, targetOrigin]);

  const frameMotion = frameReady
    ? "translate-y-0 opacity-100"
    : "translate-y-2 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100";

  return (
    <div
      className={
        syncHeight
          ? "min-h-[calc(100dvh-72px)] bg-black"
          : "h-[calc(100dvh-72px)] bg-black"
      }
    >
      <h1 className="sr-only">{name}</h1>
      <iframe
        ref={iframeRef}
        title={name}
        src={src}
        onLoad={() => {
          postToFrame();
          setFrameReady(true);
        }}
        allow="clipboard-write; clipboard-read"
        style={
          syncHeight && frameHeight
            ? { height: `${frameHeight}px`, backgroundColor: "#000000", colorScheme: "dark" }
            : { backgroundColor: "#000000", colorScheme: "dark" }
        }
        className={
          syncHeight
            ? `embed-enter block min-h-[calc(100dvh-72px)] w-full border-0 bg-black ${frameMotion}`
            : `embed-enter block h-full w-full border-0 bg-black ${frameMotion}`
        }
      />
    </div>
  );
}
