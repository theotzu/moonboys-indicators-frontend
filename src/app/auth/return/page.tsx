"use client";

import { useEffect } from "react";
import { AUTH_RETURN_KEY, safeReturnTo } from "@/lib/supabaseBrowser";

export default function AuthReturnPage() {
  useEffect(() => {
    const stored = sessionStorage.getItem(AUTH_RETURN_KEY);
    sessionStorage.removeItem(AUTH_RETURN_KEY);
    window.location.replace(safeReturnTo(stored));
  }, []);

  return (
    <div className="flex min-h-[calc(100dvh-72px)] flex-col items-center justify-center px-6 text-center">
      <span
        className="mb-5 h-8 w-8 animate-spin rounded-full border-2 border-btc/25 border-t-btc motion-reduce:animate-none"
        aria-hidden="true"
      />
      <h1 className="text-xl font-semibold tracking-tight text-foreground">Signing you in</h1>
      <p className="mt-3 text-sm text-muted">Returning you to Moon Boys.</p>
    </div>
  );
}
