import Link from "next/link";
import { ZeroGMint } from "@/components/ZeroGMint";
import { ZeroGPreview } from "@/components/ZeroGPreview";
import {
  ZERO_G_BASESCAN,
  ZERO_G_OPENSEA,
  ZERO_G_PATH,
} from "@/lib/zeroGSyndicate";

const headingClass = {
  h1: "text-4xl font-extrabold tracking-tight text-foreground md:text-5xl",
  h2: "text-3xl font-bold tracking-tight text-foreground md:text-4xl",
} as const;

export function ZeroGSyndicate({
  heading = "h2",
  framed = false,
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
      className={`scroll-mt-[72px] px-6 py-16 ${framed ? "border-t border-line" : ""}`}
    >
      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-2 lg:items-start lg:gap-x-12">
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div className="order-1 lg:order-none">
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
              <h1 id="zero-g-syndicate-heading" className={`mt-4 ${titleClass}`}>
                {title}
              </h1>
            ) : (
              <h2 id="zero-g-syndicate-heading" className={`mt-4 ${titleClass}`}>
                <Link
                  href={ZERO_G_PATH}
                  className="rounded-sm transition-colors hover:text-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-btc"
                >
                  {title}
                </Link>
              </h2>
            )}

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted md:text-base">
              Moon Boys&apos; pixel-born brotherhood of outcasts, live on{" "}
              <strong className="font-semibold text-foreground">Base</strong>.{" "}
              <strong className="font-semibold text-foreground">444</strong> pieces, traits matched
              to the artwork, a 100% free mint, and 0% royalty.
            </p>

            <p className="mt-4 max-w-xl rounded-xl border border-line bg-elevated px-4 py-4 text-sm leading-relaxed text-foreground">
              OG Genesis <span className="font-semibold text-btc">#1–#84</span> are reserved for the
              original holders. Public claims{" "}
              <span className="font-semibold text-btc">#85–#444</span> are open at{" "}
              <strong className="font-semibold">0 ETH</strong>, up to 2 per wallet.
            </p>

            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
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
            </p>
          </div>

          <div className="order-3 lg:order-none">
            <ZeroGMint />
          </div>
        </div>

        <div className="order-2 lg:order-none">
          <ZeroGPreview priority={heading === "h1"} />
        </div>
      </div>
    </section>
  );
}
