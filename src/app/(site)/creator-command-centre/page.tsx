import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { MailingListGate } from "@/components/MailingListGate";
import { SiteFooter } from "@/components/SiteFooter";
import { TemplatePreview } from "@/components/TemplatePreview";
import {
  CREATOR_COMMAND_CENTRE,
  CREATOR_COMMAND_CENTRE_VIEWS,
} from "@/lib/creatorCommandCentre";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd } from "@/lib/schema";

const title = "Creator Command Centre | Moon Boys";
const description =
  "Free dark-mode Notion dashboard for video editors and creators. Manage active edits, repurposing, client channels, tasks, and publishing in one place.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: CREATOR_COMMAND_CENTRE.path,
  image: CREATOR_COMMAND_CENTRE.image,
  imageAlt: CREATOR_COMMAND_CENTRE.imageAlt,
  imageWidth: 1920,
  imageHeight: 1072,
});

const FEATURES = [
  {
    title: "Three-column workspace",
    body: "Active Edits, Open Tasks, and a Channels & Clients gallery sit side by side.",
  },
  {
    title: "Quick Actions",
    body: "One-click buttons for the repeats in an edit day, from the same dashboard.",
  },
  {
    title: "Publishing Calendar",
    body: "A full-width calendar for what is going out, and when.",
  },
  {
    title: "Quick Links",
    body: "Color-coded links for YouTube, ThumbsUp TV, Twitch, Twitch Tracker, X, Instagram, and TikTok.",
  },
  {
    title: "Five master databases",
    body: "Content & Edits, Posts & Distribution, Channels & Clients, Tasks, and Asset & Hook Bank stay linked under the dashboard.",
  },
] as const;

export default function CreatorCommandCentrePage() {
  return (
    <>
      <JsonLd
        data={graphLd([
          {
            "@type": "SoftwareApplication",
            name: CREATOR_COMMAND_CENTRE.title,
            description,
            url: absoluteUrl(CREATOR_COMMAND_CENTRE.path),
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          },
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Software", path: "/software" },
            { name: CREATOR_COMMAND_CENTRE.title, path: CREATOR_COMMAND_CENTRE.path },
          ]),
        ])}
      />

      <header className="relative overflow-hidden px-6 pt-10 pb-6 md:pt-14">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute top-0 left-1/2 h-[280px] w-[420px] -translate-x-1/2 rounded-full bg-btc/14 blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="fade-up flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-em/40 bg-em-deep/35 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-em">
              Free
            </span>
            <span className="rounded-full border border-line bg-control px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-muted">
              {CREATOR_COMMAND_CENTRE.badge}
            </span>
          </div>
          <h1 className="fade-up mt-4 text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {CREATOR_COMMAND_CENTRE.title}
          </h1>
          <p
            className="fade-up mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg"
            style={{ animationDelay: "70ms" }}
          >
            {CREATOR_COMMAND_CENTRE.description}
          </p>
          <div className="fade-up mt-8 w-full max-w-xl" style={{ animationDelay: "120ms" }}>
            <MailingListGate
              source={CREATOR_COMMAND_CENTRE.source}
              storageKey={CREATOR_COMMAND_CENTRE.storageKey}
              unlockHref={CREATOR_COMMAND_CENTRE.notionUrl}
              note={CREATOR_COMMAND_CENTRE.note}
            />
          </div>
        </div>
      </header>

      <section
        aria-label="Template preview"
        className="fade-up mx-auto w-full max-w-5xl px-6 pt-4 pb-6"
        style={{ animationDelay: "160ms" }}
      >
        <TemplatePreview title={CREATOR_COMMAND_CENTRE.title} views={CREATOR_COMMAND_CENTRE_VIEWS} />
      </section>

      <section
        aria-labelledby="whats-inside"
        className="fade-up mx-auto w-full max-w-5xl px-6 py-12"
        style={{ animationDelay: "200ms" }}
      >
        <h2 id="whats-inside" className="text-center text-xs font-bold uppercase tracking-[0.18em] text-btc">
          What&apos;s inside
        </h2>
        <div className="mt-6 flex flex-col gap-3">
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {FEATURES.slice(0, 3).map((feature) => (
              <li key={feature.title} className="rounded-xl border border-line bg-surface p-4">
                <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{feature.body}</p>
              </li>
            ))}
          </ul>
          <ul className="mx-auto grid w-full grid-cols-1 gap-3 md:max-w-[66.666%] md:grid-cols-2">
            {FEATURES.slice(3).map((feature) => (
              <li key={feature.title} className="rounded-xl border border-line bg-surface p-4">
                <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{feature.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
