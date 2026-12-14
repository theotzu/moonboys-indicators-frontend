import assert from "node:assert/strict";
import test from "node:test";
import { getAddress } from "viem";
import {
  ZERO_G_ADDRESS_EMPTY,
  ZERO_G_ADDRESS_HEX,
  ZERO_G_ADDRESS_NAME,
  ZERO_G_EMAIL_INVALID,
  parseOptionalEmail,
  parseZeroGAddress,
} from "../src/lib/zeroGAddress.ts";

const VITALIK = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";

test("checksum-normalises a lowercase address", () => {
  const parsed = parseZeroGAddress(VITALIK.toLowerCase());
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.address, VITALIK);
  assert.equal(parsed.address, getAddress(parsed.address));
});

test("accepts a 0X prefix and mixed case without rejecting a bad checksum", () => {
  const parsed = parseZeroGAddress(`0X${VITALIK.slice(2).toLowerCase()}`);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.address, VITALIK);

  const scrambled = parseZeroGAddress(`0x${VITALIK.slice(2).split("").reverse().join("")}`);
  assert.equal(scrambled.ok, true);
  if (scrambled.ok) assert.equal(scrambled.address, getAddress(scrambled.address.toLowerCase()));
});

test("rejects names and malformed hex", () => {
  assert.deepEqual(parseZeroGAddress(""), { ok: false, message: ZERO_G_ADDRESS_EMPTY });
  assert.deepEqual(parseZeroGAddress("   "), { ok: false, message: ZERO_G_ADDRESS_EMPTY });
  assert.deepEqual(parseZeroGAddress("vitalik.eth"), { ok: false, message: ZERO_G_ADDRESS_NAME });
  assert.deepEqual(parseZeroGAddress("moonboys.base.eth"), {
    ok: false,
    message: ZERO_G_ADDRESS_NAME,
  });
  assert.deepEqual(parseZeroGAddress("not an address"), {
    ok: false,
    message: ZERO_G_ADDRESS_NAME,
  });
  assert.deepEqual(parseZeroGAddress("0x1234"), { ok: false, message: ZERO_G_ADDRESS_HEX });
  assert.deepEqual(parseZeroGAddress(`0x${"zz".repeat(20)}`), {
    ok: false,
    message: ZERO_G_ADDRESS_HEX,
  });
});

test("email is optional and lowercased", () => {
  assert.deepEqual(parseOptionalEmail(""), { ok: true, email: null });
  assert.deepEqual(parseOptionalEmail("   "), { ok: true, email: null });
  assert.deepEqual(parseOptionalEmail("Moon@Example.com"), {
    ok: true,
    email: "moon@example.com",
  });
  assert.deepEqual(parseOptionalEmail("not-an-email"), {
    ok: false,
    message: ZERO_G_EMAIL_INVALID,
  });
  assert.deepEqual(parseOptionalEmail(`${"a".repeat(320)}@b.co`), {
    ok: false,
    message: ZERO_G_EMAIL_INVALID,
  });
});
