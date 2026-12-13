import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseCookieOptions, supabaseKey, supabaseUrl } from "@/lib/supabaseConfig";

function secureFromForwardedProto(proto: string | null): boolean {
  if (!proto) return process.env.NODE_ENV === "production";
  return proto.split(",")[0]?.trim() === "https";
}

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const headerStore = await headers();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions: supabaseCookieOptions(secureFromForwardedProto(headerStore.get("x-forwarded-proto"))),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies. src/proxy.ts refreshes the session.
        }
      },
    },
  });
}

/** Writes the exchanged session onto the redirect response itself. */
export function createSupabaseRedirectClient(request: NextRequest, response: NextResponse) {
  return createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions: supabaseCookieOptions(request.nextUrl.protocol === "https:"),
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, cacheHeaders) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        Object.entries(cacheHeaders).forEach(([key, value]) => {
          response.headers.set(key, value);
        });
      },
    },
  });
}
