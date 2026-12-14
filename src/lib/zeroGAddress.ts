import { getAddress } from "viem";

// Keep these messages and the hex / email rules aligned with
// join_zero_g_whitelist in supabase/migrations/20261214143000_zero_g_whitelist.sql.
// The database checks 0x + 40 hex and the same email shape as subscribe_mailing_list.
// Checksum normalisation happens here, before the RPC, because Postgres has no EIP-55 helper.
// Uniqueness in the database is on lower(address), so either casing is one entry.

const HEX_ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MAX_EMAIL = 320;

export const ZERO_G_ADDRESS_EMPTY = "Enter a wallet address, or connect a wallet.";
export const ZERO_G_ADDRESS_NAME =
  "Paste the 0x address. ENS and Basenames are not accepted here.";
export const ZERO_G_ADDRESS_HEX =
  "Enter an address that starts with 0x and has 40 hex characters.";
export const ZERO_G_EMAIL_INVALID = "Enter a valid email, or leave it blank.";

export type ZeroGAddressResult =
  | { ok: true; address: `0x${string}` }
  | { ok: false; message: string };

export type ZeroGEmailResult =
  | { ok: true; email: string | null }
  | { ok: false; message: string };

export function parseZeroGAddress(input: string): ZeroGAddressResult {
  const trimmed = input.trim().replace(/^0X/, "0x");
  if (!trimmed) return { ok: false, message: ZERO_G_ADDRESS_EMPTY };
  if (!trimmed.startsWith("0x")) return { ok: false, message: ZERO_G_ADDRESS_NAME };
  if (!HEX_ADDRESS.test(trimmed)) return { ok: false, message: ZERO_G_ADDRESS_HEX };

  try {
    return { ok: true, address: getAddress(trimmed.toLowerCase()) };
  } catch {
    return { ok: false, message: ZERO_G_ADDRESS_HEX };
  }
}

export function parseOptionalEmail(input: string): ZeroGEmailResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, email: null };
  if (trimmed.length > MAX_EMAIL || !EMAIL.test(trimmed)) {
    return { ok: false, message: ZERO_G_EMAIL_INVALID };
  }
  return { ok: true, email: trimmed.toLowerCase() };
}
