import {
  MAILING_LIST_INVALID_EMAIL,
  MAILING_LIST_INVALID_SOURCE,
  MAILING_LIST_UNAVAILABLE,
  normalizeMailingEmail,
  normalizeMailingSource,
} from "@/lib/mailingList";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

function jsonError(message: string, status: number) {
  return Response.json({ ok: false, error: message }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(MAILING_LIST_INVALID_EMAIL, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonError(MAILING_LIST_INVALID_EMAIL, 400);
  }

  const record = body as { email?: unknown; source?: unknown };
  const email = normalizeMailingEmail(record.email);
  const source = normalizeMailingSource(record.source);
  if (!email) return jsonError(MAILING_LIST_INVALID_EMAIL, 400);
  if (!source) return jsonError(MAILING_LIST_INVALID_SOURCE, 400);

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("subscribe_mailing_list", {
      p_email: email,
      p_source: source,
    });

    if (error) {
      const invalid = error.code === "22023" || /invalid email/i.test(error.message);
      if (invalid) return jsonError(MAILING_LIST_INVALID_EMAIL, 400);
      return jsonError(MAILING_LIST_UNAVAILABLE, 502);
    }
  } catch {
    return jsonError(MAILING_LIST_UNAVAILABLE, 502);
  }

  return Response.json({ ok: true, email, source });
}
