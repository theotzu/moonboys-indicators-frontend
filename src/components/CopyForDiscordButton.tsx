"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  discordBrief,
  discordBriefParts,
  editionShareUrl,
  formatNewsDateShort,
  stripLeadingEmoji,
  substackHtml,
  substackPlain,
  type NewsIssue,
} from "@/lib/newsPresent";

/** Plain text only. A ClipboardItem (text/html or a Blob) makes Discord attach a file. */
async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Some browsers reject the async API without a focused document.
    }
  }

  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.focus();
  area.select();
  const copied = document.execCommand("copy");
  area.remove();
  if (!copied) throw new Error("copy failed");
}

function CopyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

function useAsyncCopy(perform: () => Promise<void>) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function copy() {
    void perform()
      .then(() => {
        setCopied(true);
        if (timer.current !== null) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setCopied(false));
  }

  return { copied, copy };
}

function useCopyAction(text: string) {
  return useAsyncCopy(() => writeClipboard(text));
}

/** HTML plus plain text. Plain text is the fallback when ClipboardItem is missing. */
async function writeRichClipboard(html: string, plain: string) {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" }),
        }),
      ]);
      return;
    } catch {
      // ClipboardItem can be refused without a focused document.
    }
  }

  await writeClipboard(plain);
}

function DiscordIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.445.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function ShareIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 13.5 15.4 17.5" />
      <path d="M15.4 6.5 8.6 10.5" />
    </svg>
  );
}

function SubstackIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
    </svg>
  );
}

const controlClass = (copied: boolean) =>
  `cursor-pointer border border-btc transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc ${
    copied ? "bg-btc text-black" : "bg-black text-btc hover:bg-btc hover:text-black"
  }`;

function RoundCopyButton({
  copied,
  label,
  onCopy,
  icon,
}: {
  copied: boolean;
  label: string;
  onCopy: () => void;
  icon: ReactNode;
}) {
  const shown = copied ? "Copied" : label;

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={shown}
      title={shown}
      className={`relative inline-flex size-8 shrink-0 items-center justify-center rounded-full ${controlClass(copied)}`}
    >
      <span className="sr-only" aria-live="polite">
        {shown}
      </span>
      {copied ? <CheckIcon /> : icon}
    </button>
  );
}

export function CopyForDiscordButton({ text }: { text: string }) {
  const { copied, copy } = useCopyAction(text);

  return (
    <RoundCopyButton copied={copied} label="Copy for Discord" onCopy={copy} icon={<DiscordIcon />} />
  );
}

export function CopyForSubstackButton({ issue }: { issue: NewsIssue }) {
  const html = substackHtml(issue);
  const plain = substackPlain(issue);
  const { copied, copy } = useAsyncCopy(() => writeRichClipboard(html, plain));

  return (
    <RoundCopyButton
      copied={copied}
      label="Copy for Substack"
      onCopy={copy}
      icon={<SubstackIcon />}
    />
  );
}

function ShareEditionButton({ issue }: { issue: NewsIssue }) {
  const [feedback, setFeedback] = useState<"copied" | "shared" | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function flash(next: "copied" | "shared") {
    setFeedback(next);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFeedback(null), 2000);
  }

  function share() {
    const url = editionShareUrl(issue);
    const title = `Moon Boys News — ${formatNewsDateShort(issue.date)}`;
    const text = stripLeadingEmoji(issue.title).replace(/\s+/g, " ").trim();

    const finish = async () => {
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({ title, text, url });
          flash("shared");
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      await writeClipboard(url);
      flash("copied");
    };

    void finish().catch(() => setFeedback(null));
  }

  const live = feedback === "copied" ? "Link copied" : feedback === "shared" ? "Shared" : "Share edition";

  return (
    <button
      type="button"
      onClick={share}
      aria-label="Share edition"
      title="Share edition"
      className={`relative inline-flex size-8 shrink-0 items-center justify-center rounded-full ${controlClass(feedback !== null)}`}
    >
      <span className="sr-only" aria-live="polite">
        {live}
      </span>
      {feedback ? <CheckIcon /> : <ShareIcon />}
    </button>
  );
}

function CopyDiscordPartButton({ text, part }: { text: string; part: number }) {
  const { copied, copy } = useCopyAction(text);
  const label = copied ? "Copied" : `Copy Part ${part}`;

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-[10px] font-bold tracking-wide ${controlClass(copied)}`}
    >
      <span className="sr-only" aria-live="polite">
        {label}
      </span>
      {copied ? <CheckIcon className="h-3 w-3" /> : <CopyIcon className="h-3 w-3" />}
      <span aria-hidden="true">{copied ? "Copied" : `Part ${part}`}</span>
    </button>
  );
}

/**
 * Discord, Substack, and share controls for one edition. The Discord button
 * copies the whole plain-text post. Part buttons appear only when that post
 * is longer than Discord's 4,000-character limit. The Substack button copies
 * rich HTML. Share uses the system share sheet, or copies the edition link.
 * Each control keeps its own feedback state.
 */
export function DiscordCopyControls({ issue }: { issue: NewsIssue }) {
  const text = discordBrief(issue);
  const parts = discordBriefParts(issue);
  const split = parts.length > 1;

  return (
    <div className="inline-flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
      <CopyForDiscordButton text={text} />
      <CopyForSubstackButton issue={issue} />
      <ShareEditionButton issue={issue} />
      {split ? (
        <div
          role="group"
          aria-label="Copy for Discord"
          className="inline-flex min-w-0 flex-wrap items-center gap-1.5"
        >
          {parts.map((part, index) => (
            <CopyDiscordPartButton key={index} text={part} part={index + 1} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
