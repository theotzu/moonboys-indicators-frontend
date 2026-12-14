"use client";

import { useEffect, useRef, useState } from "react";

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

export function CopyForDiscordButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        void writeClipboard(text)
          .then(() => {
            setCopied(true);
            if (timer.current !== null) window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setCopied(false), 2000);
          })
          .catch(() => setCopied(false));
      }}
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold normal-case tracking-normal transition-colors ${
        copied
          ? "border-em/60 text-em"
          : "border-line text-muted hover:border-btc/50 hover:text-btc-hover"
      }`}
    >
      <span aria-live="polite">{copied ? "Copied!" : "Copy for Discord"}</span>
    </button>
  );
}
