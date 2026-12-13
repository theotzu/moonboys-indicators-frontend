export const ALL_SECTIONS_KEY = "*";

export type DeskFeatureFlag = {
  feature_key: string;
  label: string;
  description: string;
  category: string;
  enabled_globally: boolean;
  sort_order: number;
};

export type DeskUserOverride = {
  id: string;
  email: string;
  feature_key: string;
  enabled: boolean;
  note: string;
};

export type FriendAccess = {
  email: string;
  note: string;
  draft: boolean;
  keys: string[];
};

export function normalizeOverrideEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isPlausibleEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function friendsFromOverrides(rows: DeskUserOverride[]): FriendAccess[] {
  const byEmail = new Map<string, FriendAccess>();
  for (const row of rows) {
    const email = normalizeOverrideEmail(row.email);
    if (!email) continue;
    let friend = byEmail.get(email);
    if (!friend) {
      friend = { email, note: "", draft: false, keys: [] };
      byEmail.set(email, friend);
    }
    const note = row.note.trim();
    if (note) friend.note = note;
    if (row.enabled && row.feature_key && !friend.keys.includes(row.feature_key)) {
      friend.keys.push(row.feature_key);
    }
  }
  return [...byEmail.values()].sort((left, right) => left.email.localeCompare(right.email));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}

export function parseFlags(value: unknown): DeskFeatureFlag[] {
  if (!Array.isArray(value)) return [];
  const flags: DeskFeatureFlag[] = [];
  for (const row of value) {
    if (!isRecord(row)) continue;
    if (
      typeof row.feature_key !== "string" ||
      typeof row.label !== "string" ||
      typeof row.description !== "string" ||
      typeof row.category !== "string" ||
      typeof row.enabled_globally !== "boolean" ||
      typeof row.sort_order !== "number"
    ) {
      continue;
    }
    flags.push({
      feature_key: row.feature_key,
      label: row.label,
      description: row.description,
      category: row.category,
      enabled_globally: row.enabled_globally,
      sort_order: row.sort_order,
    });
  }
  return flags.sort((left, right) => left.sort_order - right.sort_order || left.feature_key.localeCompare(right.feature_key));
}

export function parseOverrides(value: unknown): DeskUserOverride[] {
  if (!Array.isArray(value)) return [];
  const overrides: DeskUserOverride[] = [];
  for (const row of value) {
    if (!isRecord(row)) continue;
    if (
      typeof row.id !== "string" ||
      typeof row.email !== "string" ||
      typeof row.feature_key !== "string" ||
      typeof row.enabled !== "boolean"
    ) {
      continue;
    }
    overrides.push({
      id: row.id,
      email: row.email,
      feature_key: row.feature_key,
      enabled: row.enabled,
      note: typeof row.note === "string" ? row.note : "",
    });
  }
  return overrides;
}
