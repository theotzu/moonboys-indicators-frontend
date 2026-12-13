import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd } from "@/lib/schema";

const title = "Privacy Policy | Moon Boys";
const description =
  "Moon Boys tools work anonymously in your browser. Optional Google sign-in on Portfolio syncs only your own holdings, trades, and preferences.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/privacy",
});

const sectionTitle = "text-xl font-bold tracking-tight text-foreground";

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={graphLd([
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy" },
          ]),
        ])}
      />
      <article className="mx-auto w-full max-w-3xl px-6 py-12 md:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-btc">Moon Boys</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">
          Privacy <span className="text-btc">Policy</span>
        </h1>
        <p className="mt-4 text-sm text-muted">
          Last updated <time dateTime="2026-12-13">13 December 2026</time>
        </p>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
          Moon Boys tools are free. You can use them without an account. This page explains what
          stays on your device, what optional Google sign-in stores, and how to delete it.
        </p>

        <div className="mt-10 flex flex-col gap-8 border-t border-line pt-8">
          <section className="flex flex-col gap-3" aria-labelledby="local-by-default">
            <h2 id="local-by-default" className={sectionTitle}>
              Local by default
            </h2>
            <p className="text-sm leading-relaxed text-muted md:text-base">
              Moon Boys tools, including Moon Boys Portfolio and Moon Boys Desk, work anonymously
              without an account. Holdings, trades, and preferences stay in your browser&apos;s
              localStorage. We do not receive that data unless you choose cloud sync.
            </p>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="google-sign-in">
            <h2 id="google-sign-in" className={sectionTitle}>
              Optional Google sign-in and cloud sync
            </h2>
            <p className="text-sm leading-relaxed text-muted md:text-base">
              If you choose to sign in with Google on Moon Boys Portfolio, we use Google OAuth
              through Supabase Auth to authenticate your session. That sign-in accesses only your
              basic Google account identifier and email.
            </p>
            <p className="text-sm leading-relaxed text-muted md:text-base">
              We store your saved portfolio holdings, leverage trades, and app preferences in a
              private database. Row-level security protects those records so only your account can
              read or write them. Your Google account is used to sign you in. The saved portfolio
              data is used only to show your own holdings, trades, and preferences back to you.
            </p>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="never-ask">
            <h2 id="never-ask" className={sectionTitle}>
              What we never ask for
            </h2>
            <p className="text-sm leading-relaxed text-muted md:text-base">
              We never request exchange API keys, seed phrases, wallet private keys, or payment
              information. All Moon Boys tools are free.
            </p>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="no-selling">
            <h2 id="no-selling" className={sectionTitle}>
              No selling or third-party ad tracking
            </h2>
            <p className="text-sm leading-relaxed text-muted md:text-base">
              We do not sell, rent, or trade your data. We do not use third-party advertising
              trackers.
            </p>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="mailing-list">
            <h2 id="mailing-list" className={sectionTitle}>
              Free templates
            </h2>
            <p className="text-sm leading-relaxed text-muted md:text-base">
              Some free templates, including Creator Command Centre, ask for an email before the
              link is shown. We store that address in a private mailing list so we can send new
              free tools and templates. You can unsubscribe at any time. We do not sell the list.
            </p>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="deleting-data">
            <h2 id="deleting-data" className={sectionTitle}>
              Deleting your data
            </h2>
            <p className="text-sm leading-relaxed text-muted md:text-base">
              You can clear local data in your browser at any time, and you can sign out of Moon
              Boys Portfolio whenever you like. To request deletion of synced cloud data, contact
              Moon Boys Podcast through the official links in the footer of this site.
            </p>
          </section>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
