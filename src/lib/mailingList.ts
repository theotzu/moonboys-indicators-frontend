const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SOURCE_PATTERN = /^[a-z0-9][a-z0-9_-]*$/;

export const MAILING_LIST_INVALID_EMAIL = "Enter a valid email address.";
export const MAILING_LIST_INVALID_SOURCE = "That signup could not be saved.";
export const MAILING_LIST_UNAVAILABLE = "We could not save your email. Try again in a moment.";

/** Lowercase trimmed address, or null when it cannot be stored. */
export function normalizeMailingEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (!email || email.length > 320 || !EMAIL_PATTERN.test(email)) return null;
  return email;
}

/**
 * Signup source stored with the address.
 * Missing or blank becomes `website`. A malformed source is rejected.
 */
export function normalizeMailingSource(value: unknown): string | null {
  if (value === undefined || value === null) return "website";
  if (typeof value !== "string") return null;
  const source = value.trim().toLowerCase();
  if (!source) return "website";
  if (source.length > 64 || !SOURCE_PATTERN.test(source)) return null;
  return source;
}
