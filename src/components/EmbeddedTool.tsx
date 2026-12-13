"use client";

import type { Session, User } from "@supabase/supabase-js";
import { useEffect, useRef } from "react";
import { useAuth } from "@/components/AuthProvider";

const EMBED_ORIGINS = [
  "https://moon-boys-desk.vercel.app",
  "https://moon-boys-portfolio.vercel.app",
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

export function EmbeddedTool({
  name,
  src,
  externalHref,
  layout = "viewport",
}: {
  name: string;
  src: string;
  externalHref: string;
  /** `viewport` fills the screen under the nav. `document` sits in page flow so copy below can scroll. */
  layout?: "viewport" | "document";
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pendingRef = useRef<Array<{ target: Window; origin: EmbedOrigin }>>([]);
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
  }, [loading, session, user, signInWithGoogle, signOut]);

  return (
    <div
      className={
        layout === "document"
          ? "flex h-[min(52rem,70vh)] min-h-[20rem] w-full flex-col border-b border-line bg-background"
          : "flex h-[calc(100dvh-72px)] min-h-[32rem] flex-col bg-background"
      }
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:px-6">
        <h1 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">{name}</h1>
        <a
          href={externalHref}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs font-medium text-btc transition-colors hover:text-btc-hover"
        >
          Open in new tab
        </a>
      </div>
      <iframe
        ref={iframeRef}
        title={name}
        src={src}
        onLoad={postToFrame}
        allow="clipboard-write; clipboard-read"
        className="min-h-0 w-full flex-1 border-0 bg-background"
      />
    </div>
  );
}
