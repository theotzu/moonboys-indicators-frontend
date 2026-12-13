"use client";

import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { isAdminEmail } from "@/lib/admin";

function accountLabel(user: User): string {
  const meta = user.user_metadata ?? {};
  const named = [meta.full_name, meta.name].find(
    (value) => typeof value === "string" && value.trim().length > 0,
  );
  if (typeof named === "string") {
    const first = named.trim().split(/\s+/)[0];
    if (first) return first;
  }
  return user.email || "Account";
}

function accountInitial(label: string): string {
  const char = label.trim().charAt(0).toUpperCase();
  return char || "?";
}

function accountAvatar(user: User): string | null {
  const meta = user.user_metadata ?? {};
  const url = meta.avatar_url || meta.picture;
  return typeof url === "string" && url.length > 0 ? url : null;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.5-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.3 35.1 26.8 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.3 4.1-4.1 5.5l.1.1 6.3 5.3C39.2 37.3 44 32 44 24c0-1.3-.1-2.5-.4-3.5z"
      />
    </svg>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M5 7.5 10 12.5 15 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AuthControl({
  variant,
  onNavigate,
}: {
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const { user, loading, signInWithGoogle, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [failedAvatarId, setFailedAvatarId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const mobile = variant === "mobile";

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function onSignIn() {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Google sign-in didn't start");
    }
  }

  async function onSignOut() {
    setError(null);
    setOpen(false);
    onNavigate?.();
    try {
      await signOut();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign out didn't finish");
    }
  }

  if (loading) {
    return (
      <span
        className={
          mobile
            ? "mx-3 my-1 block h-11 animate-pulse rounded-lg bg-white/5 motion-reduce:animate-none"
            : "inline-block h-8 w-24 animate-pulse rounded-full bg-white/5 motion-reduce:animate-none"
        }
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <div className={mobile ? "px-0" : undefined}>
        <button
          type="button"
          onClick={() => void onSignIn()}
          className={
            mobile
              ? "flex w-full items-center gap-2.5 rounded-lg px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-btc/10 hover:text-btc focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80"
              : "inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-btc/50 hover:bg-btc/10 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80"
          }
        >
          <GoogleMark />
          Sign in
        </button>
        {error ? (
          <p className={`text-xs text-rose-300 ${mobile ? "px-3 pt-1" : "pt-1"}`} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  const label = accountLabel(user);
  const avatar = accountAvatar(user);
  const admin = isAdminEmail(user.email);
  const avatarFailed = failedAvatarId === user.id;
  const initial = accountInitial(label);
  const email = user.email || "Signed in with Google";

  return (
    <div ref={rootRef} className={mobile ? "relative px-0" : "relative"}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className={
          mobile
            ? "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-btc/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80"
            : "inline-flex max-w-[12.5rem] items-center gap-2 rounded-full border border-line bg-white/[0.04] py-1 pl-1 pr-2.5 text-sm font-medium text-foreground transition-colors hover:border-btc/50 hover:bg-btc/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80"
        }
      >
        {avatar && !avatarFailed ? (
          // Google avatars are account-specific URLs, so they stay a plain image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatar}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setFailedAvatarId(user.id)}
            className="h-7 w-7 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-btc/15 text-xs font-semibold text-btc">
            {initial}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <Chevron open={open} />
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className={
            mobile
              ? "mt-1 overflow-hidden rounded-xl border border-line bg-elevated p-1 shadow-2xl shadow-black/40"
              : "absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-elevated/95 p-1 shadow-2xl shadow-black/50 backdrop-blur-md"
          }
        >
          <p className="truncate px-3 py-2 text-xs text-muted" title={email}>
            {email}
          </p>
          <div className="my-1 h-px bg-line" />
          {admin ? (
            <Link
              href="/admin"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="block rounded-lg px-3 py-2 text-sm text-btc transition-colors hover:bg-btc/10 hover:text-btc-hover"
            >
              Admin
            </Link>
          ) : null}
          <Link
            href="/desk"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className="block rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-btc/10 hover:text-btc-hover"
          >
            Desk
          </Link>
          <Link
            href="/portfolio"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className="block rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-btc/10 hover:text-btc-hover"
          >
            Portfolio
          </Link>
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={() => void onSignOut()}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-btc/10 hover:text-foreground"
          >
            Sign out
          </button>
        </div>
      ) : null}
      {error ? (
        <p className="px-3 pt-1 text-xs text-rose-300" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
