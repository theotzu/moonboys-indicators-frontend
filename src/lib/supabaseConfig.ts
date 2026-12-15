import type { CookieOptions } from "@supabase/ssr";

export const AUTH_RETURN_KEY = "moonboys_auth_return_to";

// Publishable client key. Env vars win; the fallback keeps preview deploys working.
export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://depnhpqaeimbfioxsydb.supabase.co";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_oYTC8y_mhLdbx9ZFLWWOng_AeU-k1xc";

/**
 * Session cookie flags. `secure` is true only on HTTPS.
 *
 * maxAge is left unset. @supabase/ssr forces Max-Age to 400 days on every
 * write, so the cookie is persistent rather than a session cookie.
 * Domain is unset on purpose: the cookie is host-only, and the apex host
 * 308s to www before this app runs, so sign-in and return visits share www.
 */
export function supabaseCookieOptions(secure: boolean): CookieOptions {
  return {
    path: "/",
    sameSite: "lax",
    secure,
  };
}

/** Same-origin relative path only. Anything else goes to Desk. */
export function safeReturnTo(value: string | null): string {
  if (!value) return "/desk";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/desk";
  if (value.includes("://") || value.includes("\\")) return "/desk";
  if (/[\u0000-\u001F\u007F]/.test(value)) return "/desk";
  if (value.startsWith("/auth/callback") || value.startsWith("/auth/return")) return "/desk";
  return value;
}
