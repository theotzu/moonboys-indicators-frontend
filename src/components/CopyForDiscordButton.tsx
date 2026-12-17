"use client";

import { useEffect, useRef, useState } from "react";
import { discordBrief, discordBriefParts, type NewsIssue } from "@/lib/newsPresent";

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

function useCopyAction(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function copy() {
    void writeClipboard(text)
      .then(() => {
        setCopied(true);
        if (timer.current !== null) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setCopied(false));
  }

  return { copied, copy };
}

const controlClass = (copied: boolean) =>
  `cursor-pointer border border-btc transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc ${
    copied ? "bg-btc text-black" : "bg-black text-btc hover:bg-btc hover:text-black"
  }`;

export function CopyForDiscordButton({ text }: { text: string }) {
  const { copied, copy } = useCopyAction(text);
  const label = copied ? "Copied" : "Copy for Discord";

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className={`relative inline-flex size-8 shrink-0 items-center justify-center rounded-full ${controlClass(copied)}`}
    >
      <span className="sr-only" aria-live="polite">
        {label}
      </span>
      {copied ? <CheckIcon /> : <CopyIcon />}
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
 * Icon-only control that copies the whole Discord post. Part buttons appear
 * only when the post is longer than Discord's 4,000-character limit.
 */
export function DiscordCopyControls({ issue }: { issue: NewsIssue }) {
  const text = discordBrief(issue);
  const parts = discordBriefParts(issue);
  const split = parts.length > 1;

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1.5"
      {...(split ? { role: "group" as const, "aria-label": "Copy for Discord" } : {})}
    >
      <CopyForDiscordButton text={text} />
      {split
        ? parts.map((part, index) => (
            <CopyDiscordPartButton key={index} text={part} part={index + 1} />
          ))
        : null}
    </div>
  );
}
