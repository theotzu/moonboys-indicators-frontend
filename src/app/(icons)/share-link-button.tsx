"use client";

import { useEffect, useRef, useState } from "react";

const PAGE_URL = "https://www.moonboyspod.com/icons";
const SHARE_TITLE = "Folder Emoji Icon Pack (Windows)";

function copyWithFallback(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

export function IconPackActions() {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setCanShare(typeof navigator.share === "function");
    }, 0);
    return () => {
      window.clearTimeout(id);
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  async function onCopy() {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PAGE_URL);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = copyWithFallback(PAGE_URL);
    if (!ok) return;

    setCopied(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  async function onShare() {
    if (typeof navigator.share !== "function") return;
    try {
      await navigator.share({ title: SHARE_TITLE, url: PAGE_URL });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  return (
    <>
      <button
        type="button"
        className="btn btn-quiet"
        onClick={onCopy}
        aria-live="polite"
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        {copied ? "Link copied!" : "Copy link"}
      </button>
      {canShare ? (
        <button type="button" className="btn btn-quiet" onClick={onShare}>
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.6 13.5 6.8 4" />
            <path d="m15.4 6.5-6.8 4" />
          </svg>
          Share
        </button>
      ) : null}
    </>
  );
}
