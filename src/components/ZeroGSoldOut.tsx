import {
  ZERO_G_BASESCAN,
  ZERO_G_MAX_SUPPLY,
  ZERO_G_OPENSEA_COLLECTION,
} from "@/lib/zeroGSyndicate";

const buttonClass =
  "inline-flex w-full items-center justify-center rounded-lg bg-btc px-5 py-3.5 text-base font-bold text-black transition-colors hover:bg-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc";

export function ZeroGSoldOut() {
  return (
    <div className="rounded-2xl border border-btc/40 bg-surface p-5 shadow-[0_0_0_1px_rgba(247,147,26,0.08)] sm:p-6">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-btc">Sold Out · Mint Closed</p>
      <p className="mt-1 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
        {ZERO_G_MAX_SUPPLY}
        <span className="ml-2 text-lg font-semibold text-muted">/ {ZERO_G_MAX_SUPPLY}</span>
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg border border-line bg-elevated px-3 py-2">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-faint">Supply</dt>
          <dd className="mt-1 font-semibold text-foreground">
            {ZERO_G_MAX_SUPPLY} / {ZERO_G_MAX_SUPPLY}
          </dd>
        </div>
        <div className="rounded-lg border border-line bg-elevated px-3 py-2">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-faint">Royalty</dt>
          <dd className="mt-1 font-semibold text-btc">0%</dd>
        </div>
      </dl>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        Every piece has been claimed. Browse the collection on OpenSea.
      </p>

      <a
        href={ZERO_G_OPENSEA_COLLECTION}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-4 ${buttonClass}`}
      >
        View on OpenSea
      </a>

      <p className="mt-3 text-xs leading-relaxed text-faint">
        Contract on{" "}
        <a
          href={ZERO_G_BASESCAN}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-btc hover:text-btc-hover"
        >
          BaseScan
        </a>
        .
      </p>
    </div>
  );
}
