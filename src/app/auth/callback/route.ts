import { NextResponse, type NextRequest } from "next/server";
import { safeReturnTo } from "@/lib/supabaseConfig";
import { createSupabaseRedirectClient } from "@/lib/supabaseServer";

function authErrorRedirect(origin: string, message: string) {
  const url = new URL("/", origin);
  const clean = message.replace(/\s+/g, " ").trim().slice(0, 180);
  url.searchParams.set("auth_error", clean || "Google sign-in didn't complete");
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const oauthError = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (oauthError) return authErrorRedirect(url.origin, oauthError);

  const code = url.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(new URL("/auth/return", url.origin));
  }

  const next = url.searchParams.get("next");
  const destination = new URL(next ? safeReturnTo(next) : "/auth/return", url.origin);
  const response = NextResponse.redirect(destination);
  const supabase = createSupabaseRedirectClient(request, response);
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return authErrorRedirect(url.origin, error.message);
  return response;
}
