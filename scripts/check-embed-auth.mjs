import assert from "node:assert/strict";
import test from "node:test";
import { embedAuthMessage } from "../src/lib/embedAuth.ts";

function session(overrides = {}) {
  return {
    access_token: "access-token",
    refresh_token: "refresh-token",
    expires_at: 1_800_000_000,
    user: {
      id: "user-1",
      email: "theo@example.com",
      user_metadata: {
        full_name: "Theo Example",
        avatar_url: "https://example.com/a.png",
      },
    },
    ...overrides,
  };
}

test("a live session is forwarded without the refresh token", () => {
  const message = embedAuthMessage(session(), false);
  assert.equal(message.type, "moonboys-auth-session");
  assert.equal(message.access_token, "access-token");
  assert.equal(message.expires_at, 1_800_000_000);
  assert.equal("refresh_token" in message, false);
  assert.deepEqual(message.user, {
    id: "user-1",
    email: "theo@example.com",
    name: "Theo Example",
    avatar_url: "https://example.com/a.png",
  });
});

test("a visitor who was never signed in gets no message", () => {
  assert.equal(embedAuthMessage(null, false), null);
});

test("losing a session this page already had announces sign-out", () => {
  assert.deepEqual(embedAuthMessage(null, true), { type: "moonboys-auth-signout" });
  assert.deepEqual(embedAuthMessage(session({ access_token: "" }), true), {
    type: "moonboys-auth-signout",
  });
});

test("expires_at is null when the session does not carry one", () => {
  const message = embedAuthMessage(session({ expires_at: undefined }), true);
  assert.equal(message.expires_at, null);
});
