import type { Session, User } from "@supabase/supabase-js";

/**
 * Messages posted to Desk and Portfolio iframes.
 *
 * The parent is the only client that may refresh the Supabase session.
 * `refresh_token` is never included. Supabase rotates refresh tokens, and
 * presenting one that is neither current nor the parent of the current
 * token revokes the whole session family (`Refresh Token: Already Used`).
 * An embed that persists the forwarded token and refreshes it does that
 * after the access token turns over, which signs the parent out.
 *
 * `moonboys-auth-session` fields:
 * - `access_token` — current parent access token, still valid
 * - `expires_at` — unix seconds, or null when the session has none
 * - `user` — id, and email, name, avatar_url when present
 *
 * `null` from {@link embedAuthMessage} means "say nothing". That is the
 * anonymous case. `moonboys-auth-signout` is only for a session this page
 * already had and then lost. Embeds must apply that with
 * `signOut({ scope: "local" })` so a stored copy cannot revoke the server
 * session. Embeds ask for a new access token with `moonboys-auth-request`
 * before `expires_at` instead of calling refresh.
 */
export type EmbedSessionUser = {
  id: string;
  email?: string;
  name?: string;
  avatar_url?: string;
};

export type EmbedAuthMessage =
  | {
      type: "moonboys-auth-session";
      access_token: string;
      expires_at: number | null;
      user: EmbedSessionUser;
    }
  | { type: "moonboys-auth-signout" };

function metadataString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function embedUser(user: User): EmbedSessionUser {
  const meta = user.user_metadata ?? {};
  const described: EmbedSessionUser = { id: user.id };
  if (user.email) described.email = user.email;
  const name = metadataString(meta.full_name) || metadataString(meta.name);
  if (name) described.name = name;
  const avatar = metadataString(meta.avatar_url);
  if (avatar) described.avatar_url = avatar;
  return described;
}

export function embedAuthMessage(session: Session | null, hadSession: boolean): EmbedAuthMessage | null {
  const accessToken = session?.access_token;
  const user = session?.user;
  if (accessToken && user) {
    return {
      type: "moonboys-auth-session",
      access_token: accessToken,
      expires_at: typeof session.expires_at === "number" ? session.expires_at : null,
      user: embedUser(user),
    };
  }
  if (hadSession) return { type: "moonboys-auth-signout" };
  return null;
}
