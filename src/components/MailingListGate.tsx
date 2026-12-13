"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { CREATOR_COMMAND_CENTRE } from "@/lib/creatorCommandCentre";
import {
  MAILING_LIST_INVALID_EMAIL,
  MAILING_LIST_UNAVAILABLE,
  normalizeMailingEmail,
} from "@/lib/mailingList";

const fieldClass =
  "min-w-0 flex-1 rounded-lg border border-line bg-control px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc";

const primaryClass =
  "inline-flex shrink-0 items-center justify-center rounded-lg bg-btc px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc disabled:cursor-wait disabled:opacity-60";

const secondaryClass =
  "inline-flex shrink-0 items-center justify-center rounded-lg border border-line bg-control px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-control-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc";

export type MailingListGateProps = {
  source: string;
  storageKey: string;
  unlockHref: string;
  submitLabel?: string;
  unlockLabel?: string;
  copyLabel?: string;
  note?: string;
};

export function MailingListGate({
  source,
  storageKey,
  unlockHref,
  submitLabel = "Get Free Template",
  unlockLabel = "Duplicate to Notion →",
  copyLabel = "Copy Template Link",
  note = CREATOR_COMMAND_CENTRE.note,
}: MailingListGateProps) {
  const { user, loading } = useAuth();
  const inputId = useId();
  const noteId = useId();
  const errorId = useId();
  const unlockRef = useRef<HTMLAnchorElement>(null);
  const focusUnlock = useRef(false);
  const edited = useRef(false);

  const [email, setEmail] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === "1") setUnlocked(true);
    } catch {
      // Storage can be blocked. This visit can still unlock in memory.
    }
  }, [storageKey]);

  useEffect(() => {
    if (loading || edited.current) return;
    const next = user?.email?.trim();
    if (next) setEmail(next);
  }, [loading, user?.email]);

  useEffect(() => {
    if (!unlocked || !focusUnlock.current) return;
    focusUnlock.current = false;
    unlockRef.current?.focus();
  }, [unlocked]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const normalized = normalizeMailingEmail(email);
    if (!normalized) {
      setError(MAILING_LIST_INVALID_EMAIL);
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/mailing-list/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalized, source }),
      });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !payload?.ok) {
        setError(payload?.error || MAILING_LIST_UNAVAILABLE);
        return;
      }

      try {
        window.localStorage.setItem(storageKey, "1");
      } catch {
        // The link still opens for this visit when storage is blocked.
      }
      focusUnlock.current = true;
      setUnlocked(true);
    } catch {
      setError(MAILING_LIST_UNAVAILABLE);
    } finally {
      setPending(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(unlockHref);
      setCopyFailed(false);
      setCopied(true);
      return;
    } catch {
      // Fall through to the selection fallback.
    }

    try {
      const area = document.createElement("textarea");
      area.value = unlockHref;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (ok) {
        setCopyFailed(false);
        setCopied(true);
        return;
      }
    } catch {
      // Leave the address visible so it can be copied by hand.
    }
    setCopied(false);
    setCopyFailed(true);
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      {unlocked ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <a
            ref={unlockRef}
            href={unlockHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`${primaryClass} flex-1`}
          >
            {unlockLabel}
          </a>
          <button type="button" onClick={copyLink} className={`${secondaryClass} flex-1`}>
            {copied ? "Copied" : copyLabel}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? "Copied" : ""}
          </span>
        </div>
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
            required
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
          <button type="submit" disabled={pending} className={primaryClass}>
            {submitLabel}
          </button>
        </form>
      )}

      {copyFailed ? (
        <p className="mt-3 break-all text-center text-xs text-muted">{unlockHref}</p>
      ) : null}
      <p id={noteId} className="mt-3 text-center text-xs leading-relaxed text-faint">
        {note}
      </p>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-center text-xs text-rose-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
