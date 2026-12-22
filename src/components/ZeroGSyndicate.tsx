import Link from "next/link";
import { ZeroGMint } from "@/components/ZeroGMint";
import { ZeroGPreview } from "@/components/ZeroGPreview";
import { ZeroGShare } from "@/components/ZeroGShare";
import {
  ZERO_G_BASESCAN,
  ZERO_G_OPENSEA,
} from "@/lib/zeroGSyndicate";

const headingClass = {
  h1: "text-4xl font-extrabold tracking-tight text-foreground md:text-5xl",
  h2: "text-3xl font-extrabold tracking-tight text-foreground md:text-5xl",
} as const;

export function ZeroGSyndicate({
  heading = "h2",
}: {
  heading?: "h1" | "h2";
  framed?: boolean;
}) {
  const title = "Zero G Syndicate";
  const titleClass = headingClass[heading];

  return (
    <section
      id="zero-g-syndicate"
      aria-labelledby="zero-g-syndicate-heading"
      className="scroll-mt-[72px] px-6 py-8 md:py-10"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-em/40 bg-em/10 px-3 py-1 text-xs font-semibold tracking-wide text-em">
            <span className="h-1.5 w-1.5 rounded-full bg-btc" aria-hidden="true" />
            Free Mint · Base
          </span>
          <span className="inline-flex items-center rounded-full border border-line bg-control px-3 py-1 text-xs font-semibold tracking-wide text-muted">
            444 Supply · 0% Royalty
          </span>
        </div>

        {heading === "h1" ? (
          <h1 id="zero-g-syndicate-heading" className={`mt-3 ${titleClass}`}>
            {title}
          </h1>
        ) : (
          <h2 id="zero-g-syndicate-heading" className={`mt-3 ${titleClass}`}>
            <Link
              href="/mint"
              className="rounded-sm transition-colors hover:text-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-btc"
            >
              {title}
            </Link>
          </h2>
        )}

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
          444 pieces on Base. Traits matched to the artwork. 100% free mint, 0% royalty. Public
          claims #85–#444 are 0 ETH, up to 2 per wallet.
        </p>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
          <div className="flex flex-col gap-3">
            <ZeroGMint />
            <ZeroGShare />
          </div>
          <ZeroGPreview priority />
        </div>

        <div className="mt-4">
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <a
            href={ZERO_G_BASESCAN}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-btc hover:text-btc-hover"
          >
            BaseScan
          </a>
          <a
            href={ZERO_G_OPENSEA}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-btc hover:text-btc-hover"
          >
            OpenSea
          </a>
          {heading === "h2" ? (
            <Link href="/mint" className="font-medium text-btc hover:text-btc-hover">
              Mint page
            </Link>
          ) : null}
          </p>
        </div>
      </div>
    </section>
  );
}
