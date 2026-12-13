"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import {
  ALL_SECTIONS_KEY,
  friendsFromOverrides,
  isPlausibleEmail,
  normalizeOverrideEmail,
  type DeskFeatureFlag,
  type DeskUserOverride,
  type FriendAccess,
} from "@/lib/deskFlags";

type Notice = { tone: "saved" | "error"; text: string } | null;

type SectionPreview = { src: string; width: number; height: number };

/** Real Desk screenshots, keyed by `desk_feature_flags.feature_key`. */
const SECTION_PREVIEWS: Record<string, SectionPreview> = {
  live_chart: { src: "/admin/sections/live-chart.webp", width: 1280, height: 703 },
  market_overview: { src: "/admin/sections/market-overview.webp", width: 1274, height: 1534 },
  fear_greed: { src: "/admin/sections/fear-greed.webp", width: 413, height: 619 },
  crypto_bubbles: { src: "/admin/sections/crypto-bubbles.webp", width: 1274, height: 710 },
  onchain_valuation: { src: "/admin/sections/onchain-valuation.webp", width: 1274, height: 2256 },
  cycles_technicals: { src: "/admin/sections/cycles-technicals.webp", width: 1274, height: 2322 },
  compounding_sim: { src: "/admin/sections/compounding-sim.webp", width: 1274, height: 587 },
  global_asset_ranking: { src: "/admin/sections/global-asset-ranking.webp", width: 1274, height: 760 },
  moonboys_line: { src: "/admin/sections/moonboys-line.webp", width: 965, height: 476 },
};

function Switch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80 ${
        checked ? "bg-btc" : "bg-line"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.45)] transition-transform duration-200 ease-out ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function SectionThumb({
  label,
  preview,
  onOpen,
}: {
  label: string;
  preview: SectionPreview;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Preview ${label}`}
      className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-line bg-background transition-colors hover:border-btc/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80"
    >
      <Image
        src={preview.src}
        alt=""
        fill
        sizes="112px"
        className="object-cover object-top"
      />
    </button>
  );
}

function updateFriend(friends: FriendAccess[], email: string, next: FriendAccess): FriendAccess[] {
  return friends.map((friend) => (friend.email === email ? next : friend));
}

export function AdminPanel({
  initialFlags,
  initialOverrides,
}: {
  initialFlags: DeskFeatureFlag[];
  initialOverrides: DeskUserOverride[];
}) {
  const [flags, setFlags] = useState(initialFlags);
  const [friends, setFriends] = useState<FriendAccess[]>(() => friendsFromOverrides(initialOverrides));
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const tickets = useRef(new Map<string, number>());
  const emailId = useId();
  const nameId = useId();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), notice.tone === "error" ? 6000 : 2000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const previewFlag = flags.find((flag) => flag.feature_key === previewKey) ?? null;
  const preview = previewFlag ? SECTION_PREVIEWS[previewFlag.feature_key] : undefined;

  useEffect(() => {
    const dialog = previewDialog.current;
    if (!dialog) return;
    if (preview && !dialog.open) dialog.showModal();
    if (!preview && dialog.open) dialog.close();
  }, [preview]);

  function takeTicket(id: string) {
    const ticket = (tickets.current.get(id) ?? 0) + 1;
    tickets.current.set(id, ticket);
    return ticket;
  }

  function currentTicket(id: string, ticket: number) {
    return tickets.current.get(id) === ticket;
  }

  function saved() {
    setNotice({ tone: "saved", text: "Saved" });
  }

  function failed(message: string) {
    setNotice({ tone: "error", text: message || "That change didn't save" });
  }

  async function setGlobal(featureKey: string, enabled: boolean) {
    const ticket = takeTicket(`flag:${featureKey}`);
    setFlags((current) =>
      current.map((flag) => (flag.feature_key === featureKey ? { ...flag, enabled_globally: enabled } : flag)),
    );
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("desk_feature_flags")
      .update({ enabled_globally: enabled, updated_at: new Date().toISOString() })
      .eq("feature_key", featureKey);
    if (!currentTicket(`flag:${featureKey}`, ticket)) return;
    if (error) {
      setFlags((current) =>
        current.map((flag) =>
          flag.feature_key === featureKey ? { ...flag, enabled_globally: !enabled } : flag,
        ),
      );
      failed(error.message);
      return;
    }
    saved();
  }

  async function setAllGlobal(enabled: boolean) {
    const ticket = takeTicket("flags:batch");
    const previous = flags;
    setFlags((current) => current.map((flag) => ({ ...flag, enabled_globally: enabled })));
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("desk_feature_flags")
      .update({ enabled_globally: enabled, updated_at: new Date().toISOString() })
      .neq("feature_key", "");
    if (!currentTicket("flags:batch", ticket)) return;
    if (error) {
      setFlags(previous);
      failed(error.message);
      return;
    }
    saved();
  }

  function addFriend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeOverrideEmail(email);
    const note = name.trim();
    if (!isPlausibleEmail(normalized)) {
      setFormError("Enter a full email address.");
      return;
    }
    if (friends.some((friend) => friend.email === normalized)) {
      setFormError("That email is already in the list.");
      return;
    }
    setFriends((current) =>
      [...current, { email: normalized, note, draft: true, keys: [] }].sort((left, right) =>
        left.email.localeCompare(right.email),
      ),
    );
    setEmail("");
    setName("");
    setFormError(null);
  }

  async function persistKey(friend: FriendAccess, featureKey: string, enabled: boolean) {
    const ticket = takeTicket(`user:${friend.email}:${featureKey}`);
    const nextKeys = enabled
      ? friend.keys.includes(featureKey)
        ? friend.keys
        : [...friend.keys, featureKey]
      : friend.keys.filter((key) => key !== featureKey);
    setFriends((current) =>
      updateFriend(current, friend.email, { ...friend, keys: nextKeys, draft: false }),
    );
    const supabase = getSupabaseBrowserClient();
    const result = enabled
      ? await supabase.from("desk_user_feature_overrides").upsert(
          {
            email: friend.email,
            feature_key: featureKey,
            enabled: true,
            note: friend.note,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "email,feature_key" },
        )
      : await supabase
          .from("desk_user_feature_overrides")
          .delete()
          .eq("email", friend.email)
          .eq("feature_key", featureKey);
    if (!currentTicket(`user:${friend.email}:${featureKey}`, ticket)) return;
    if (result.error) {
      setFriends((current) => updateFriend(current, friend.email, friend));
      failed(result.error.message);
      return;
    }
    saved();
  }

  async function saveNote(email: string, note: string, persist: boolean) {
    const trimmed = note.trim();
    setFriends((current) => current.map((item) => (item.email === email ? { ...item, note: trimmed } : item)));
    if (!persist) return;
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("desk_user_feature_overrides")
      .update({ note: trimmed, updated_at: new Date().toISOString() })
      .eq("email", email);
    if (error) {
      failed(error.message);
      return;
    }
    saved();
  }

  async function removeFriend(friend: FriendAccess) {
    const ticket = takeTicket(`user:${friend.email}:remove`);
    setFriends((current) => current.filter((item) => item.email !== friend.email));
    if (friend.draft && friend.keys.length === 0) return;
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("desk_user_feature_overrides").delete().eq("email", friend.email);
    if (!currentTicket(`user:${friend.email}:remove`, ticket)) return;
    if (error) {
      setFriends((current) =>
        [...current, friend].sort((left, right) => left.email.localeCompare(right.email)),
      );
      failed(error.message);
      return;
    }
    saved();
  }

  const enabledCount = flags.filter((flag) => flag.enabled_globally).length;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-btc">Moon Boys Desk</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Admin</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Global Desk sections, and à la carte access for friends when a section is off.
          </p>
        </div>
        <p className="text-sm text-faint" aria-live="polite">
          {notice?.tone === "error" ? (
            <span className="text-rose-300">{notice.text}</span>
          ) : notice?.tone === "saved" ? (
            <span className="text-em">Saved</span>
          ) : (
            "Changes save immediately"
          )}
        </p>
      </header>

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Global Desk Sections</h2>
            <p className="mt-1 text-sm text-muted">
              {enabledCount} of {flags.length} sections are public.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void setAllGlobal(true)}
              className="rounded-full border border-em/40 px-3 py-1.5 text-xs font-medium text-em transition-colors hover:bg-em/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-em/70"
            >
              Enable all
            </button>
            <button
              type="button"
              onClick={() => void setAllGlobal(false)}
              className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-amber-300/40 hover:text-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80"
            >
              Disable all
            </button>
          </div>
        </div>

        <ul className="mt-5 flex flex-col gap-2">
          {flags.map((flag) => {
            const shot = SECTION_PREVIEWS[flag.feature_key];
            return (
              <li
                key={flag.feature_key}
                className="flex items-center gap-4 rounded-xl border border-line bg-background/60 px-4 py-3"
              >
                {shot ? (
                  <SectionThumb
                    label={flag.label}
                    preview={shot}
                    onOpen={() => setPreviewKey(flag.feature_key)}
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{flag.label}</p>
                    <span className="rounded-full border border-line bg-elevated px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-faint">
                      {flag.category}
                    </span>
                    {flag.enabled_globally ? (
                      <span className="rounded-full bg-em/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-em">
                        Public
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                        Disabled globally
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{flag.description}</p>
                </div>
                <Switch
                  checked={flag.enabled_globally}
                  label={`${flag.label} public`}
                  onToggle={() => void setGlobal(flag.feature_key, !flag.enabled_globally)}
                />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Friend / User Overrides</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Grant friends access to sections that are turned off globally.
        </p>

        <form onSubmit={addFriend} className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]">
          <div>
            <label htmlFor={emailId} className="mb-1.5 block text-xs font-medium text-faint">
              Email
            </label>
            <input
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="friend@email.com"
              className="w-full rounded-xl border border-line bg-elevated px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-faint focus:border-btc/60"
            />
          </div>
          <div>
            <label htmlFor={nameId} className="mb-1.5 block text-xs font-medium text-faint">
              Name
            </label>
            <input
              id={nameId}
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-line bg-elevated px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-faint focus:border-btc/60"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-xl bg-btc px-4 py-2.5 text-sm font-semibold text-[#1a1004] transition-colors hover:bg-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80 sm:w-auto"
            >
              Add friend / user
            </button>
          </div>
        </form>
        {friends.some((friend) => friend.draft) ? (
          <p className="mt-2 text-xs text-faint">A new card is saved once you turn a section on.</p>
        ) : null}
        {formError ? (
          <p className="mt-2 text-sm text-rose-300" role="alert">
            {formError}
          </p>
        ) : null}

        {friends.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-faint">
            No friend overrides yet.
          </p>
        ) : (
          <ul className="mt-6 flex flex-col gap-4">
            {friends.map((friend) => {
              const fullAccess = friend.keys.includes(ALL_SECTIONS_KEY);
              return (
                <li key={friend.email} className="rounded-2xl border border-line bg-background/50 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{friend.email}</p>
                      <label className="mt-2 block text-[11px] font-medium uppercase tracking-wide text-faint">
                        Note
                        <input
                          value={friend.note}
                          onChange={(event) => {
                            const note = event.target.value;
                            setFriends((current) =>
                              current.map((item) => (item.email === friend.email ? { ...item, note } : item)),
                            );
                          }}
                          onBlur={(event) =>
                            void saveNote(
                              friend.email,
                              event.target.value,
                              !friend.draft || friend.keys.length > 0,
                            )
                          }
                          placeholder="Optional name"
                          className="mt-1 w-full max-w-xs rounded-lg border border-line bg-elevated px-3 py-1.5 text-sm font-normal normal-case tracking-normal text-foreground outline-none placeholder:text-faint focus:border-btc/60"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeFriend(friend)}
                      className="self-start rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-rose-300/40 hover:text-rose-200"
                    >
                      Remove all overrides
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-btc/35 bg-btc/10 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">All Sections (Full Access)</p>
                      <p className="mt-0.5 text-xs text-muted">Every Desk section, including ones that are off globally.</p>
                    </div>
                    <Switch
                      checked={fullAccess}
                      label={`All sections for ${friend.email}`}
                      onToggle={() => void persistKey(friend, ALL_SECTIONS_KEY, !fullAccess)}
                    />
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {flags.map((flag) => {
                      const on = friend.keys.includes(flag.feature_key);
                      return (
                        <button
                          key={flag.feature_key}
                          type="button"
                          aria-pressed={on}
                          onClick={() => void persistKey(friend, flag.feature_key, !on)}
                          className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80 ${
                            on ? "border-em/45 bg-em/10" : "border-line bg-elevated hover:border-line"
                          }`}
                        >
                          <span className="min-w-0">
                            <span className={`block text-sm ${on ? "text-foreground" : "text-muted"}`}>
                              {flag.label}
                            </span>
                            {!flag.enabled_globally ? (
                              <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                                Off globally
                              </span>
                            ) : null}
                          </span>
                          <span
                            className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border ${
                              on ? "border-em bg-em" : "border-line bg-transparent"
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <dialog
        ref={previewDialog}
        aria-label={previewFlag ? `${previewFlag.label} preview` : "Section preview"}
        className="w-[min(1040px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-auto rounded-2xl border border-line bg-background p-3 text-foreground shadow-2xl shadow-black/50 backdrop:bg-black/75"
        onClose={() => setPreviewKey(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) previewDialog.current?.close();
        }}
      >
        {preview && previewFlag ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3 px-1">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{previewFlag.label}</p>
                <p className="mt-0.5 text-xs text-muted">{previewFlag.description}</p>
              </div>
              <button
                type="button"
                onClick={() => previewDialog.current?.close()}
                className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-btc/40 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc/80"
              >
                Close
              </button>
            </div>
            <Image
              src={preview.src}
              alt={`${previewFlag.label} on the Desk`}
              width={preview.width}
              height={preview.height}
              className="mx-auto h-auto max-h-[78vh] w-auto max-w-full rounded-xl border border-line"
              style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "78vh" }}
            />
          </div>
        ) : null}
      </dialog>

      {notice?.tone === "error" ? (
        <div
          role="alert"
          className="fixed right-4 bottom-4 z-50 max-w-sm rounded-xl border border-rose-400/40 bg-elevated px-4 py-3 text-sm text-rose-100 shadow-2xl shadow-black/40"
        >
          {notice.text}
        </div>
      ) : null}
    </div>
  );
}
