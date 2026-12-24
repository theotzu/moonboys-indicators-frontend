"use client";

import { useCallback, useEffect, useState } from "react";
import type { Address, Hex } from "viem";
import {
  claimCalldata,
  ensureBaseChain,
  getEthereum,
  mintErrorMessage,
  readClaimedBy,
  readZeroGStats,
  waitForReceipt,
  type ZeroGStats,
} from "@/lib/zeroGChain";
import { OpenInWallet } from "@/components/OpenInWallet";
import { isMobileDevice } from "@/lib/mobileWallet";
import { zeroGShareIntent } from "@/components/ZeroGShare";
import {
  ZERO_G_ADDRESS,
  ZERO_G_PUBLIC_SUPPLY,
  zeroGTokenBaseScan,
  zeroGTokenOpenSea,
  zeroGTxUrl,
} from "@/lib/zeroGSyndicate";

type Phase = "idle" | "connecting" | "switching" | "pending" | "confirmed";

const buttonClass =
  "inline-flex w-full items-center justify-center rounded-lg bg-btc px-5 py-3.5 text-base font-bold text-black transition-colors hover:bg-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc disabled:cursor-not-allowed disabled:opacity-60";

export function ZeroGMint() {
  const [stats, setStats] = useState<ZeroGStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [account, setAccount] = useState<Address | null>(null);
  const [claimed, setClaimed] = useState<number | null>(null);
  const [quantity, setQuantity] = useState<1 | 2>(1);
  const [phase, setPhase] = useState<Phase>("idle");
  const [txHash, setTxHash] = useState<Hex | null>(null);
  const [tokenIds, setTokenIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [openInWallet, setOpenInWallet] = useState(false);

  const refreshStats = useCallback(async () => {
    try {
      const next = await readZeroGStats();
      setStats(next);
      setStatsError(null);
      return next;
    } catch {
      setStatsError("Could not read live mint stats from Base.");
      return null;
    }
  }, []);

  const refreshWallet = useCallback(async (wallet: Address) => {
    try {
      setClaimed(await readClaimedBy(wallet));
    } catch {
      setClaimed(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const next = await readZeroGStats();
        if (cancelled) return;
        setStats(next);
        setStatsError(null);
      } catch {
        if (!cancelled) setStatsError("Could not read live mint stats from Base.");
      }
    }

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const ethereum = getEthereum();
    if (!ethereum) return;
    void ethereum.request({ method: "eth_accounts" }).then((accounts) => {
      const first = Array.isArray(accounts) ? accounts[0] : null;
      if (typeof first === "string") {
        const wallet = first as Address;
        setAccount(wallet);
        void refreshWallet(wallet);
      }
    });
  }, [refreshWallet]);

  const maxPerWallet = stats?.maxPerWallet ?? 2;
  const allowance = claimed == null ? maxPerWallet : Math.max(0, maxPerWallet - claimed);
  const remaining = stats?.remaining ?? ZERO_G_PUBLIC_SUPPLY;
  const mintOpen = stats?.publicMintOpen ?? false;
  const canMint =
    Boolean(account) &&
    mintOpen &&
    allowance > 0 &&
    remaining > 0 &&
    quantity <= allowance &&
    quantity <= remaining &&
    phase !== "connecting" &&
    phase !== "switching" &&
    phase !== "pending";

  async function connect() {
    const ethereum = getEthereum();
    if (!ethereum) {
      if (isMobileDevice()) {
        setError(null);
        setOpenInWallet(true);
        return;
      }
      setError("No browser wallet found. Install MetaMask, Rabby, or Coinbase Wallet.");
      return;
    }
    setError(null);
    setOpenInWallet(false);
    setPhase("connecting");
    try {
      const accounts = await ethereum.request({ method: "eth_requestAccounts" });
      const first = Array.isArray(accounts) ? accounts[0] : null;
      if (typeof first !== "string") throw new Error("No wallet account was returned.");
      setPhase("switching");
      await ensureBaseChain(ethereum);
      const wallet = first as Address;
      setAccount(wallet);
      await refreshWallet(wallet);
      await refreshStats();
      setPhase("idle");
    } catch (caught) {
      setPhase("idle");
      setError(mintErrorMessage(caught));
    }
  }

  async function mint() {
    const ethereum = getEthereum();
    if (!ethereum || !account) {
      await connect();
      return;
    }
    setError(null);
    setTokenIds([]);
    setTxHash(null);
    try {
      setPhase("switching");
      await ensureBaseChain(ethereum);
      const latest = (await refreshStats()) ?? stats;
      const already = await readClaimedBy(account);
      setClaimed(already);
      const left = Math.max(0, (latest?.maxPerWallet ?? maxPerWallet) - already);
      if (left < quantity) {
        setPhase("idle");
        setError("This wallet has reached the limit of 2 free mints.");
        return;
      }
      if (!latest?.publicMintOpen) {
        setPhase("idle");
        setError("The public mint is closed.");
        return;
      }
      if ((latest?.remaining ?? 0) < quantity) {
        setPhase("idle");
        setError("Not enough public supply remains for that quantity.");
        return;
      }

      setPhase("pending");
      const hash = (await ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: account,
            to: ZERO_G_ADDRESS,
            data: claimCalldata(quantity),
            value: "0x0",
          },
        ],
      })) as Hex;
      setTxHash(hash);
      const receipt = await waitForReceipt(hash);
      if (receipt.status !== "success") {
        setPhase("idle");
        setError("The mint transaction reverted.");
        return;
      }
      setTokenIds(receipt.tokenIds);
      setPhase("confirmed");
      await refreshWallet(account);
      await refreshStats();
    } catch (caught) {
      setPhase("idle");
      setError(mintErrorMessage(caught));
    }
  }

  return (
    <div className="rounded-2xl border border-btc/40 bg-surface p-5 shadow-[0_0_0_1px_rgba(247,147,26,0.08)] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-btc">0 ETH Free Mint</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {stats ? stats.remaining : "—"}
            <span className="ml-2 text-lg font-semibold text-muted">left</span>
          </p>
        </div>
        <p className="text-xs font-medium text-faint">
          {stats ? (stats.publicMintOpen ? "Public mint open" : "Public mint closed") : "Reading Base…"}
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg border border-line bg-elevated px-3 py-2">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-faint">Claimed</dt>
          <dd className="mt-1 font-semibold text-foreground">
            {stats ? `${stats.publicMinted} / ${ZERO_G_PUBLIC_SUPPLY}` : "—"}
          </dd>
        </div>
        <div className="rounded-lg border border-line bg-elevated px-3 py-2">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-faint">Price</dt>
          <dd className="mt-1 font-semibold text-btc">0 ETH</dd>
        </div>
      </dl>

      {statsError ? <p className="mt-3 text-xs text-rose-300">{statsError}</p> : null}

      <p className="mt-3 text-xs leading-relaxed text-muted">
        Public claims are #85–#444. Max {maxPerWallet} per wallet.
        {account && claimed != null ? ` This wallet has ${allowance} left.` : ""}
      </p>

      <div className="mt-3 flex gap-2" role="group" aria-label="Mint quantity">
        {([1, 2] as const).map((value) => {
          const disabled = value > allowance || value > remaining;
          const active = quantity === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              disabled={disabled || phase === "pending"}
              onClick={() => setQuantity(value)}
              className={`min-w-12 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc disabled:cursor-not-allowed disabled:opacity-40 ${
                active ? "border-btc bg-btc/14 text-btc" : "border-line bg-control text-foreground hover:bg-control-hover"
              }`}
            >
              {value}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        {openInWallet && !account ? null : !account ? (
          <button type="button" onClick={() => void connect()} disabled={phase === "connecting" || phase === "switching"} className={buttonClass}>
            {phase === "connecting" ? "Connecting…" : phase === "switching" ? "Switching to Base…" : "Connect Wallet to Free Mint"}
          </button>
        ) : (
          <button type="button" onClick={() => void mint()} disabled={!canMint} className={buttonClass}>
            {phase === "switching"
              ? "Switching to Base…"
              : phase === "pending"
                ? "Mint pending…"
                : `Free Mint ${quantity} · 0 ETH`}
          </button>
        )}
      </div>

      {openInWallet && !account ? <OpenInWallet primaryClass={buttonClass} /> : null}

      {account ? (
        <p className="mt-2 break-all text-xs text-faint">
          {account.slice(0, 6)}…{account.slice(-4)}
        </p>
      ) : null}

      {phase === "pending" && txHash ? (
        <p className="mt-3 text-sm text-foreground">
          Mint submitted.{" "}
          <a href={zeroGTxUrl(txHash)} target="_blank" rel="noopener noreferrer" className="font-semibold text-btc hover:text-btc-hover">
            View on BaseScan
          </a>
        </p>
      ) : null}

      {phase === "confirmed" ? (
        <div className="mt-3 rounded-lg border border-em/40 bg-em/10 px-3 py-3 text-sm text-foreground" role="status">
          <p>Mint confirmed.</p>
          {txHash ? (
            <p className="mt-1">
              <a href={zeroGTxUrl(txHash)} target="_blank" rel="noopener noreferrer" className="font-semibold text-btc hover:text-btc-hover">
                Transaction on BaseScan
              </a>
            </p>
          ) : null}
          {tokenIds.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-1">
              {tokenIds.map((tokenId) => (
                <li key={tokenId}>
                  #{tokenId}{" "}
                  <a href={zeroGTokenBaseScan(tokenId)} target="_blank" rel="noopener noreferrer" className="font-semibold text-btc hover:text-btc-hover">
                    BaseScan
                  </a>
                  {" · "}
                  <a href={zeroGTokenOpenSea(tokenId)} target="_blank" rel="noopener noreferrer" className="font-semibold text-btc hover:text-btc-hover">
                    OpenSea
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <a
            href={zeroGShareIntent(
              tokenIds.length > 0
                ? `Just minted Zero G Syndicate ${tokenIds.map((tokenId) => `#${tokenId}`).join(" ")} on Base. 0 ETH free mint.`
                : "Just minted Zero G Syndicate on Base. 0 ETH free mint.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-btc px-4 py-2.5 text-sm font-bold text-black transition-colors hover:bg-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc"
          >
            Share your mint on X
          </a>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 text-xs text-rose-300">
          {error}
        </p>
      ) : null}

      <p className="mt-3 text-xs leading-relaxed text-faint">
        The mint price is 0 ETH. Your wallet still pays Base network gas.
      </p>
    </div>
  );
}
