import Link from "next/link";
import { ZeroGNotify } from "@/components/ZeroGNotify";
import { ZeroGPreview } from "@/components/ZeroGPreview";
import { ZERO_G_PATH } from "@/lib/zeroGSyndicate";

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
      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-2 lg:items-center lg:gap-x-12">
        <div className="contents lg:flex lg:flex-col lg:justify-center lg:gap-8">
          <div className="order-1 lg:order-none">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-em/40 bg-em/10 px-3 py-1 text-xs font-semibold tracking-wide text-em">
                <span className="h-1.5 w-1.5 rounded-full bg-btc" aria-hidden="true" />
                Free Mint · Base
              </span>
              <span className="inline-flex items-center rounded-full border border-line bg-control px-3 py-1 text-xs font-semibold tracking-wide text-muted">
                444 Supply · Remastered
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
              Moon Boys&apos; pixel-born brotherhood of outcasts — remastered from the ground up on a
              unified 64×64 pixel grid with structured traits and expanded to{" "}
              <strong className="font-semibold text-foreground">444</strong> on{" "}
              <strong className="font-semibold text-foreground">Base</strong>.
            </p>

            <p className="mt-4 max-w-xl rounded-xl border border-line bg-elevated px-4 py-4 text-sm leading-relaxed text-foreground">
              <strong className="font-semibold">84 OG holders</strong> from the Abstract snapshot are
              automatically airdropped their exact remastered token IDs{" "}
              <span className="font-semibold text-btc">(#1–#84)</span>.{" "}
              <strong className="font-semibold">360 free claims</strong> open at launch.
            </p>
          </div>

          <div className="order-3 lg:order-none">
            <ZeroGNotify />
          </div>
        </div>

        <div className="order-2 lg:order-none">
          <ZeroGPreview priority={heading === "h1"} />
        </div>
      </div>
    </section>
  );
}
