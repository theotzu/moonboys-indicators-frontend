"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { AUTH_RETURN_KEY, getSupabaseBrowserClient, safeReturnTo } from "@/lib/supabaseBrowser";

export default function AuthCallbackPage() {
  const { signInWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);

  async function tryAgain() {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Google sign-in didn't start");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      const params = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const oauthError =
        params.get("error_description") || hashParams.get("error_description") || params.get("error");
      if (oauthError) {
        if (!cancelled) setError(oauthError);
        return;
      }

      const supabase = getSupabaseBrowserClient();
      // detectSessionInUrl exchanges a PKCE code, or reads a hash session, during init.
      // A code left in the URL means that exchange did not run, so finish it here.
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (cancelled) return;

      const pendingCode = new URLSearchParams(window.location.search).get("code");
      if (pendingCode) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(pendingCode);
        if (exchangeError) {
          if (!cancelled) setError(exchangeError.message);
          return;
        }
      } else if (!data.session && sessionError) {
        if (!cancelled) setError(sessionError.message);
        return;
      }

      const stored = sessionStorage.getItem(AUTH_RETURN_KEY);
      sessionStorage.removeItem(AUTH_RETURN_KEY);
      window.location.replace(safeReturnTo(stored));
    }

    void finish();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex min-h-[calc(100dvh-72px)] flex-col items-center justify-center px-6 text-center">
      {error ? (
        <>
          <h1 className="text-xl font-semibold tracking-tight text-white">Sign-in didn&apos;t complete</h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-400" role="alert">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void tryAgain()}
            className="mt-6 inline-flex items-center rounded-full border border-cyan-400/40 px-4 py-2 text-sm font-medium text-cyan-200 transition-colors hover:bg-cyan-400/10"
          >
            Try again
          </button>
        </>
      ) : (
        <>
          <span
            className="mb-5 h-8 w-8 animate-spin rounded-full border-2 border-cyan-300/25 border-t-cyan-300 motion-reduce:animate-none"
            aria-hidden="true"
          />
          <h1 className="text-xl font-semibold tracking-tight text-white">Signing you in</h1>
          <p className="mt-3 text-sm text-gray-400">Returning you to Moon Boys.</p>
        </>
      )}
    </div>
  );
}
