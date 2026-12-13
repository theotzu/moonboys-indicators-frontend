"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function AuthNotice() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const message = params.get("auth_error");
  if (!message) return null;

  function dismiss() {
    const next = new URLSearchParams(params.toString());
    next.delete("auth_error");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className="border-b border-rose-400/30 bg-rose-500/10" role="alert">
      <div className="mx-auto flex max-w-3xl items-start justify-between gap-4 px-6 py-3">
        <p className="text-sm leading-relaxed text-rose-100">{message}</p>
        <button
          type="button"
          onClick={dismiss}
          className="shrink-0 text-xs font-medium text-rose-100/80 transition-colors hover:text-white"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
