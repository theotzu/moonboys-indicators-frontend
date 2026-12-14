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

function buttonClass(copied: boolean) {
  return `inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold normal-case tracking-normal transition-colors ${
    copied
      ? "border-em/60 text-em"
      : "border-line text-muted hover:border-btc/50 hover:text-btc-hover"
  }`;
}

function partLabel(index: number, total: number, copied: boolean) {
  if (copied) return "Copied!";
  if (total === 1) return "Copy for Discord";
  return `Copy part ${index + 1}/${total}`;
}

export function CopyForDiscordButton({ text }: { text: string | readonly string[] }) {
  const parts = (Array.isArray(text) ? text : [text]).filter((part) => part.length > 0);
  const [copied, setCopied] = useState<ReadonlySet<number>>(() => new Set());
  const timers = useRef(new Map<number, number>());

  useEffect(() => {
    const active = timers.current;
    return () => {
      for (const timer of active.values()) window.clearTimeout(timer);
    };
  }, []);

  if (parts.length === 0) return null;

  function markCopied(index: number) {
    setCopied((prev) => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });
    const existing = timers.current.get(index);
    if (existing !== undefined) window.clearTimeout(existing);
    timers.current.set(
      index,
      window.setTimeout(() => {
        timers.current.delete(index);
        setCopied((prev) => {
          if (!prev.has(index)) return prev;
          const next = new Set(prev);
          next.delete(index);
          return next;
        });
      }, 2000),
    );
  }

  function copyPart(index: number) {
    const part = parts[index];
    if (!part) return;
    void writeClipboard(part)
      .then(() => markCopied(index))
      .catch(() => {
        setCopied((prev) => {
          if (!prev.has(index)) return prev;
          const next = new Set(prev);
          next.delete(index);
          return next;
        });
      });
  }

  const buttons = parts.map((part, index) => {
    const isCopied = copied.has(index);
    return (
      <button
        key={`${index}-${part.length}`}
        type="button"
        onClick={() => copyPart(index)}
        className={buttonClass(isCopied)}
      >
        <span aria-live="polite">{partLabel(index, parts.length, isCopied)}</span>
      </button>
    );
  });

  if (parts.length === 1) return buttons[0];

  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Copy for Discord">
      {buttons}
    </div>
  );
}
