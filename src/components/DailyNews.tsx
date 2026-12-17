import Link from "next/link";
import { DiscordCopyControls } from "@/components/CopyForDiscordButton";
import { EditionThumbnail } from "@/components/EditionThumbnail";
import { EditionLabel, NewsItemCard } from "@/components/NewsIssue";
import { listNewsEditions } from "@/lib/news";
import {
  editionLabelFor,
  editionPreview,
  formatNewsDate,
  formatNewsDateShort,
  storyCountLabel,
  stripLeadingEmoji,
} from "@/lib/newsPresent";

/** Homepage shows the current brief plus at most this many earlier editions. */
const MAX_HOMEPAGE_PREVIOUS_EDITIONS = 3;

function RssLink({ className = "" }: { className?: string }) {
  return (
    <a
      href="/news/rss.xml"
      className={`text-sm font-medium text-muted transition-colors hover:text-btc ${className}`}
    >
      RSS
    </a>
  );
}

function AllEditionsLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/news"
      className={`text-sm font-medium text-muted transition-colors hover:text-btc ${className}`}
    >
      All editions →
    </Link>
  );
}

export function DailyNews() {
  const editions = listNewsEditions();
  const latestIssue = editions[0];
  const previous = editions.slice(1, 1 + MAX_HOMEPAGE_PREVIOUS_EDITIONS);

  if (!latestIssue) {
    return (
      <section
        id="news"
        aria-labelledby="daily-news-heading"
        className="scroll-mt-[72px] border-y border-btc/25 bg-surface"
      >
        <div className="mx-auto w-full max-w-6xl px-6 py-10">
          <div className="flex flex-col gap-5 rounded-xl border border-btc/40 bg-elevated px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-btc">Daily brief</p>
              <h2 id="daily-news-heading" className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                Moon Boys News
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Crypto and macro roundups, published Monday to Saturday at 8:45 AM CT.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <AllEditionsLink />
              <RssLink />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="news"
      aria-labelledby="daily-news-heading"
      className="scroll-mt-[72px] border-y border-btc/25 bg-surface"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="daily-news-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
              Moon Boys News
            </h2>
            <p className="mt-2 text-sm text-muted">
              Crypto and macro roundups, Monday to Saturday at 8:45 AM CT.
            </p>
          </div>
          <div className="flex items-center gap-4 pb-1">
            <AllEditionsLink />
            <RssLink />
          </div>
        </div>

        <article className="overflow-hidden rounded-xl border border-btc/40 bg-elevated shadow-[0_0_48px_-16px_rgba(247,147,26,0.35)]">
          <EditionThumbnail issue={latestIssue} priority href={`/news/${latestIssue.date}`} />
          <div className="p-5 sm:p-7">
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              <span className="rounded-full bg-btc px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-background">
                Daily brief
              </span>
              <Link
                href={`/news/${latestIssue.date}`}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-btc transition-colors hover:text-foreground"
              >
                <time dateTime={latestIssue.date}>{formatNewsDate(latestIssue.date)}</time>
              </Link>
              <EditionLabel label={editionLabelFor(latestIssue)} />
              <DiscordCopyControls issue={latestIssue} />
            </div>
            <h3 className="mt-4 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              {stripLeadingEmoji(latestIssue.title)}
            </h3>
            {latestIssue.summary ? (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{latestIssue.summary}</p>
            ) : null}

            {latestIssue.items.length > 0 ? (
              <ul className="mt-6 columns-1 gap-4 md:columns-2">
                {latestIssue.items.map((item, index) => (
                  <NewsItemCard key={`${item.headline}-${index}`} item={item} titleAs="h4" />
                ))}
              </ul>
            ) : null}
          </div>
        </article>

        {previous.length > 0 ? (
          <div className="mt-12">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <h3 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">Previous Editions</h3>
              <AllEditionsLink />
            </div>
            <ul className="grid justify-start gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),22rem))]">
              {previous.map((issue) => {
                const label = editionLabelFor(issue);
                const preview = editionPreview(issue);
                return (
                  <li key={issue.date} className="min-w-0">
                    <Link
                      href={`/news/${issue.date}`}
                      className="group flex h-full flex-col rounded-xl border border-line bg-elevated p-5 transition-colors hover:border-btc/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc"
                    >
                      <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-btc">
                        <time dateTime={issue.date}>{formatNewsDateShort(issue.date)}</time>
                        <EditionLabel label={label} />
                      </p>
                      <h4 className="mt-3 text-base font-bold leading-snug tracking-tight text-foreground group-hover:text-btc-hover">
                        {stripLeadingEmoji(issue.title)}
                      </h4>
                      {preview ? (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{preview}</p>
                      ) : null}
                      <p className="mt-auto pt-4 text-xs font-medium text-faint">
                        {storyCountLabel(issue.items.length)}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
