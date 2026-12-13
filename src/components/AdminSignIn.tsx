"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4 shrink-0" aria-hidden="true">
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

export function AdminSignIn() {
  const { signInWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSignIn() {
    setError(null);
    setPending(true);
    try {
      await signInWithGoogle();
    } catch (caught) {
      setPending(false);
      setError(caught instanceof Error ? caught.message : "Google sign-in didn't start");
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-lg items-center px-6 py-16">
      <div className="rounded-2xl border border-line bg-surface p-8 shadow-2xl shadow-black/30">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-btc">Moon Boys Desk</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Admin</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Sign in with Google to open Desk section controls.
        </p>
        <button
          type="button"
          onClick={() => void onSignIn()}
          disabled={pending}
          className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-line bg-elevated px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-btc/50 hover:bg-btc/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80 disabled:opacity-60"
        >
          <GoogleMark />
          {pending ? "Redirecting…" : "Sign in with Google"}
        </button>
        {error ? (
          <p className="mt-3 text-sm text-rose-300" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
