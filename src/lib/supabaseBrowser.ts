import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const AUTH_RETURN_KEY = "moonboys_auth_return_to";

// Publishable client key. Env vars win; the fallback keeps preview deploys working.
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://depnhpqaeimbfioxsydb.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_oYTC8y_mhLdbx9ZFLWWOng_AeU-k1xc";

let browserClient: SupabaseClient | undefined;

export function getSupabaseBrowserClient(): SupabaseClient {
  if (!browserClient) {
    browserClient = createClient(supabaseUrl, supabaseKey, {
      auth: {
        flowType: "pkce",
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return browserClient;
}

/** Same-origin relative path only. Anything else goes to Desk. */
export function safeReturnTo(value: string | null): string {
  if (!value) return "/desk";
  if (!value.startsWith("/") || value.startsWith("//")) return "/desk";
  if (value.includes("://") || value.includes("\\")) return "/desk";
  if (value.startsWith("/auth/callback")) return "/desk";
  return value;
}
