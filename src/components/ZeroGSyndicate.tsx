import Link from "next/link";
import { ZeroGPreview } from "@/components/ZeroGPreview";
import { ZeroGShare } from "@/components/ZeroGShare";
import { ZeroGSoldOut } from "@/components/ZeroGSoldOut";
import {
  ZERO_G_BASESCAN,
  ZERO_G_MINT_PATH,
  ZERO_G_OPENSEA_COLLECTION,
} from "@/lib/zeroGSyndicate";

const headingClass = {
  h1: "text-4xl font-extrabold tracking-tight text-foreground md:text-5xl",
  h2: "text-3xl font-extrabold tracking-tight text-foreground md:text-5xl",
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
      className={`scroll-mt-[72px] px-6 ${framed ? "border-t border-line py-16" : "py-8 md:py-10"}`}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-btc/40 bg-btc/10 px-3 py-1 text-xs font-semibold tracking-wide text-btc">
            <span className="h-1.5 w-1.5 rounded-full bg-btc" aria-hidden="true" />
            Sold Out · Mint Closed
          </span>
          <span className="inline-flex items-center rounded-full border border-line bg-control px-3 py-1 text-xs font-semibold tracking-wide text-muted">
            444 / 444 on Base · 0% Royalty
          </span>
        </div>

        {heading === "h1" ? (
          <h1 id="zero-g-syndicate-heading" className={`mt-3 ${titleClass}`}>
            {title}
          </h1>
        ) : (
          <h2 id="zero-g-syndicate-heading" className={`mt-3 ${titleClass}`}>
            <Link
              href={ZERO_G_MINT_PATH}
              className="rounded-sm transition-colors hover:text-btc-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-btc"
            >
              {title}
            </Link>
          </h2>
        )}

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
          444 / 444 on Base. Traits matched to the artwork. 0% royalty. The collection is sold out
          and the free mint is closed.
        </p>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
          <div className="flex flex-col gap-3">
            <ZeroGSoldOut />
            <ZeroGShare />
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
                href={ZERO_G_OPENSEA_COLLECTION}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-btc hover:text-btc-hover"
              >
                OpenSea
              </a>
              {heading === "h2" ? (
                <Link href={ZERO_G_MINT_PATH} className="font-medium text-btc hover:text-btc-hover">
                  Collection page
                </Link>
              ) : null}
            </p>
          </div>
          <ZeroGPreview priority={heading === "h1"} />
        </div>
      </div>
    </section>
  );
}
