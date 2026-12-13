import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseCookieOptions, supabaseKey, supabaseUrl } from "@/lib/supabaseConfig";

export { AUTH_RETURN_KEY, safeReturnTo } from "@/lib/supabaseConfig";

const LEGACY_MIGRATION_KEY = "moonboys_legacy_auth_checked";

let browserClient: SupabaseClient | undefined;
let migrationStarted = false;

export function getSupabaseBrowserClient(): SupabaseClient {
  if (!browserClient) {
    const secure = typeof window !== "undefined" && window.location.protocol === "https:";
    browserClient = createBrowserClient(supabaseUrl, supabaseKey, {
      cookieOptions: supabaseCookieOptions(secure),
      auth: {
        flowType: "pkce",
        detectSessionInUrl: false,
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  if (!migrationStarted && typeof window !== "undefined") {
    migrationStarted = true;
    void migrateLegacySession(browserClient);
  }
  return browserClient;
}

/** Move a pre-cookie localStorage session into the site-wide cookie once. */
async function migrateLegacySession(client: SupabaseClient) {
  try {
    if (window.sessionStorage.getItem(LEGACY_MIGRATION_KEY)) return;
    window.sessionStorage.setItem(LEGACY_MIGRATION_KEY, "1");
    const ref = new URL(supabaseUrl).hostname.split(".")[0];
    const storageKey = `sb-${ref}-auth-token`;
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return;

    const { data } = await client.auth.getSession();
    if (data.session) {
      window.localStorage.removeItem(storageKey);
      return;
    }

    const parsed = JSON.parse(raw) as { access_token?: unknown; refresh_token?: unknown };
    if (typeof parsed.access_token !== "string" || typeof parsed.refresh_token !== "string") {
      window.localStorage.removeItem(storageKey);
      return;
    }

    const { error } = await client.auth.setSession({
      access_token: parsed.access_token,
      refresh_token: parsed.refresh_token,
    });
    if (!error) window.localStorage.removeItem(storageKey);
  } catch {
    // A malformed legacy session should not block sign-in.
  }
}
