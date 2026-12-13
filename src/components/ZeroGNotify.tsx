"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import { ZERO_G_SOURCE, ZERO_G_STORAGE_KEY } from "@/lib/zeroGSyndicate";

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const INVALID_EMAIL = "Enter a valid email address.";
const SAVE_FAILED = "We couldn't add that email just now. Try again in a moment.";
const CONFIRMED = "You're on the list — we'll email you when the Base free mint goes live.";
const NOTE = "100% free. Unsubscribe anytime — only launch alerts and new free tools.";

const fieldClass =
  "min-w-0 flex-1 rounded-lg border border-line bg-control px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc";

const buttonClass =
  "inline-flex shrink-0 items-center justify-center rounded-lg bg-btc px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc disabled:cursor-wait disabled:opacity-60";

function validEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 320 || !EMAIL_PATTERN.test(trimmed)) return null;
  return trimmed;
}

export function ZeroGNotify() {
  const { user, loading } = useAuth();
  const inputId = useId();
  const noteId = useId();
  const errorId = useId();
  const edited = useRef(false);

  const [email, setEmail] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(ZERO_G_STORAGE_KEY) === "1") setConfirmed(true);
    } catch {
      // Storage can be blocked. This visit can still confirm in memory.
    }
  }, []);

  useEffect(() => {
    if (loading || confirmed || edited.current) return;
    const next = user?.email?.trim();
    if (next) setEmail(next);
  }, [loading, confirmed, user?.email]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const trimmedEmail = validEmail(email);
    if (!trimmedEmail) {
      setError(INVALID_EMAIL);
      return;
    }

    setPending(true);
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: rpcError } = await supabase.rpc("subscribe_mailing_list", {
        p_email: trimmedEmail,
        p_source: ZERO_G_SOURCE,
      });
      if (rpcError) {
        setError(/invalid email/i.test(rpcError.message) ? INVALID_EMAIL : SAVE_FAILED);
        return;
      }

      try {
        window.localStorage.setItem(ZERO_G_STORAGE_KEY, "1");
      } catch {
        // The confirmation still shows for this visit when storage is blocked.
      }
      setConfirmed(true);
    } catch {
      setError(SAVE_FAILED);
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      {confirmed ? (
        <p
          role="status"
          className="rounded-lg border border-em/40 bg-em/10 px-4 py-3 text-sm leading-relaxed text-foreground"
        >
          {CONFIRMED}
        </p>
      ) : (
        <form onSubmit={onSubmit} aria-busy={pending} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor={inputId} className="sr-only">
            Email
          </label>
          <input
            id={inputId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            value={email}
            placeholder="Email address"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${noteId} ${errorId}` : noteId}
            onChange={(event) => {
              edited.current = true;
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            className={fieldClass}
          />
          <button type="submit" disabled={pending} className={buttonClass}>
            {pending ? "Sending…" : "Notify Me at Launch"}
          </button>
        </form>
      )}

      <p id={noteId} className="mt-3 text-xs leading-relaxed text-faint">
        {NOTE}
      </p>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-xs text-rose-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
