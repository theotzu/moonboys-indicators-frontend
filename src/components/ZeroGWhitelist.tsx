"use client";

import Image from "next/image";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useState, type FormEvent } from "react";
import { useDisconnect } from "wagmi";
import { base } from "wagmi/chains";
import { Web3Providers } from "@/components/Web3Providers";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import {
  parseOptionalEmail,
  parseZeroGAddress,
  ZERO_G_ADDRESS_HEX,
  ZERO_G_EMAIL_INVALID,
} from "@/lib/zeroGAddress";

// Self-contained panel. The route renders it as the page heading.
// A later Zero G page can embed it with heading="h2".

type JoinStatus =
  | { kind: "joined"; address: string; emailed: boolean }
  | { kind: "already"; address: string };

type WalletRender = {
  address?: string;
  mounted: boolean;
  openConnectModal: () => void;
};

const SAVE_FAILED = "We couldn't add that address just now. Try again in a moment.";
const RATE_LIMIT = "Too many tries from this connection. Wait a few minutes and try again.";

const fieldClass =
  "w-full rounded-lg border border-line bg-control px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc";

const primaryClass =
  "inline-flex w-full items-center justify-center rounded-lg bg-btc px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc disabled:cursor-wait disabled:opacity-60";

const secondaryClass =
  "inline-flex w-full items-center justify-center rounded-lg border border-line-strong bg-control px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-btc hover:bg-control-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc disabled:opacity-60";

function failureMessage(message: string): string {
  if (/too many requests/i.test(message)) return RATE_LIMIT;
  if (/invalid wallet address/i.test(message)) return ZERO_G_ADDRESS_HEX;
  if (/invalid email/i.test(message)) return ZERO_G_EMAIL_INVALID;
  return SAVE_FAILED;
}

function readStatus(data: unknown): "joined" | "already" | null {
  if (!data || typeof data !== "object") return null;
  const status = (data as { status?: unknown }).status;
  if (status === "joined" || status === "already") return status;
  return null;
}

export function ZeroGWhitelist({ heading = "h1" }: { heading?: "h1" | "h2" }) {
  const Title = heading;

  return (
    <section
      aria-labelledby="zero-g-whitelist-heading"
      className="px-6 py-12 md:py-16"
    >
      <div className="mx-auto grid w-full max-w-4xl items-start gap-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-12">
        <div className="mx-auto w-full max-w-[220px] md:mx-0">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-line-strong bg-elevated">
            <Image
              src="/nft/zero-g/ZeroG_0001.png"
              alt="Zero G Syndicate #1"
              fill
              sizes="220px"
              priority
              unoptimized
              className="object-cover [image-rendering:pixelated]"
            />
            <span className="pointer-events-none absolute right-3 bottom-3 rounded-md border border-line bg-background/80 px-2 py-1 font-mono text-xs text-foreground backdrop-blur-sm">
              #1
            </span>
          </div>
          <Link
            href="/#zero-g-syndicate"
            className="mt-3 inline-flex text-sm text-faint transition-colors hover:text-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc"
          >
            See the collection
          </Link>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-btc">
              Free mint on Base
            </p>
            <Title
              id="zero-g-whitelist-heading"
              className="text-4xl font-extrabold tracking-tight md:text-5xl"
            >
              Join the <span className="text-btc">whitelist</span>
            </Title>
            <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
              Connect a wallet, or paste an address. Joining is free. There is no signature and
              no transaction.
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-muted">
            <p>
              Zero G Syndicate is 444 pieces on Base, and every phase is free. 1–84 are the OG
              Genesis pieces, airdropped free to Abstract snapshot holders, with gas covered by
              the team. 85–444 are 360 pieces, a free claim at 0 ETH, up to 2 per wallet.
              Claimers pay a small Base network gas fee, a few cents.
            </p>
            <p>
              Joining this list is free. It does not reserve a piece, and it does not promise
              anything beyond what Theo announces. The contract has no separate allowlist phase,
              and this page does not set a mint date.
            </p>
          </div>

          <Web3Providers initialChain={base}>
            <WhitelistForm />
          </Web3Providers>
        </div>
      </div>
    </section>
  );
}

function WhitelistForm() {
  return (
    <ConnectButton.Custom>
      {({ account, mounted, openConnectModal }) => (
        <WhitelistFields
          wallet={{
            address: account?.address,
            mounted,
            openConnectModal,
          }}
        />
      )}
    </ConnectButton.Custom>
  );
}

function WhitelistFields({ wallet }: { wallet: WalletRender }) {
  const { disconnect } = useDisconnect();
  const usingWallet = Boolean(wallet.mounted && wallet.address);

  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [addressError, setAddressError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<JoinStatus | null>(null);

  function reset() {
    setStatus(null);
    setAddress("");
    setAddressError(null);
    setFormError(null);
    if (usingWallet) disconnect();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const rawAddress = usingWallet ? (wallet.address ?? "") : address;
    const parsedAddress = parseZeroGAddress(rawAddress);
    const parsedEmail = parseOptionalEmail(email);
    setAddressError(parsedAddress.ok ? null : parsedAddress.message);
    setEmailError(parsedEmail.ok ? null : parsedEmail.message);
    setFormError(null);
    if (!parsedAddress.ok || !parsedEmail.ok) return;

    setPending(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.rpc("join_zero_g_whitelist", {
        p_address: parsedAddress.address,
        p_source: usingWallet ? "connect" : "manual",
        p_email: parsedEmail.email,
        p_website: website.trim() ? website : null,
      });
      if (error) {
        setFormError(failureMessage(error.message));
        return;
      }
      const next = readStatus(data);
      if (!next) {
        setFormError(SAVE_FAILED);
        return;
      }
      const saved =
        data &&
        typeof data === "object" &&
        typeof (data as { address?: unknown }).address === "string"
          ? (data as { address: string }).address
          : parsedAddress.address;
      setStatus(
        next === "already"
          ? { kind: "already", address: saved }
          : { kind: "joined", address: saved, emailed: parsedEmail.email != null },
      );
    } catch {
      setFormError(SAVE_FAILED);
    } finally {
      setPending(false);
    }
  }

  if (status) {
    const already = status.kind === "already";
    return (
      <div
        role="status"
        className={`flex flex-col gap-3 rounded-xl border px-4 py-4 ${
          already ? "border-btc/40 bg-btc/10" : "border-em/40 bg-em/10"
        }`}
      >
        <p className="text-base font-semibold text-foreground">
          {already ? "You're already on the list." : "You're on the list."}
        </p>
        <p className="text-sm leading-relaxed text-muted">
          {already
            ? "This address was saved earlier. Nothing else to do."
            : "This address is saved. Joining does not reserve a piece."}
        </p>
        {!already && status.emailed ? (
          <p className="text-sm leading-relaxed text-muted">
            We&apos;ll use your email for a launch note.
          </p>
        ) : null}
        <p className="break-all font-mono text-xs text-foreground">{status.address}</p>
        <button type="button" onClick={reset} className={secondaryClass}>
          Use a different address
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      aria-busy={pending}
      className="relative flex flex-col gap-4"
      noValidate
    >
      <div className="flex flex-col gap-2" role="group" aria-labelledby="zero-g-wallet-label">
        <span className="text-sm font-semibold text-foreground" id="zero-g-wallet-label">
          Wallet
        </span>
        {usingWallet && wallet.address ? (
          <div className="flex flex-col gap-2 rounded-lg border border-line bg-control px-3 py-2.5">
            <p className="break-all font-mono text-sm text-foreground">{wallet.address}</p>
            <button
              type="button"
              onClick={() => disconnect()}
              className="self-start text-xs text-faint transition-colors hover:text-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc"
            >
              Disconnect and paste an address
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              disabled={!wallet.mounted}
              onClick={wallet.openConnectModal}
              className={secondaryClass}
            >
              Connect a wallet
            </button>
            <label htmlFor="zero-g-address" className="text-xs text-faint">
              or paste an address
            </label>
            <input
              id="zero-g-address"
              name="address"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="0x…"
              value={address}
              aria-invalid={addressError ? true : undefined}
              aria-describedby={addressError ? "zero-g-address-error" : undefined}
              onChange={(event) => {
                setAddress(event.target.value);
                if (addressError) setAddressError(null);
                if (formError) setFormError(null);
              }}
              onBlur={() => {
                if (!address.trim()) return;
                const parsed = parseZeroGAddress(address);
                if (parsed.ok) {
                  setAddress(parsed.address);
                  setAddressError(null);
                } else {
                  setAddressError(parsed.message);
                }
              }}
              className={fieldClass}
            />
          </>
        )}
        {addressError ? (
          <p id="zero-g-address-error" role="alert" className="text-xs text-rose-300">
            {addressError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="zero-g-email" className="text-sm font-semibold text-foreground">
          Email for a launch note <span className="font-normal text-faint">(optional)</span>
        </label>
        <input
          id="zero-g-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="you@example.com"
          value={email}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? "zero-g-email-error" : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
            if (emailError) setEmailError(null);
            if (formError) setFormError(null);
          }}
          onBlur={() => {
            const parsed = parseOptionalEmail(email);
            setEmailError(parsed.ok ? null : parsed.message);
          }}
          className={fieldClass}
        />
        {emailError ? (
          <p id="zero-g-email-error" role="alert" className="text-xs text-rose-300">
            {emailError}
          </p>
        ) : null}
      </div>

      <div
        className="pointer-events-none absolute top-0 left-0 h-px w-px overflow-hidden [clip:rect(0,0,0,0)]"
        aria-hidden="true"
      >
        <label htmlFor="zero-g-website">Website</label>
        <input
          id="zero-g-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <button type="submit" disabled={pending} className={primaryClass}>
        {pending ? "Joining…" : "Join the whitelist"}
      </button>

      {formError ? (
        <p role="alert" className="text-xs text-rose-300">
          {formError}
        </p>
      ) : null}

      <p className="text-xs leading-relaxed text-faint">
        We store the address, whether you connected or pasted it, and the email if you left one.
        The list is not public.
      </p>
    </form>
  );
}
