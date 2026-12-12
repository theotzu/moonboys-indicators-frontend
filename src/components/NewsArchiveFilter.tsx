"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CopyForDiscordButton } from "@/components/CopyForDiscordButton";
import { EditionLabel, NewsIssueView } from "@/components/NewsIssue";
import {
  NEWS_TOPICS,
  discordBrief,
  editionLabelFor,
  formatNewsDate,
  newsItemTopic,
  type NewsIssue,
  type NewsItem,
  type NewsTopic,
} from "@/lib/newsPresent";

type TopicFilter = NewsTopic | "All";

function itemHaystack(item: NewsItem): string {
  return [
    item.headline,
    item.body,
    item.source,
    item.authorHandle,
    newsItemTopic(item),
    ...(item.links?.map((link) => link.label) ?? []),
  ]
    .filter((part): part is string => Boolean(part))
    .join("\n")
    .toLowerCase();
}

function matchesQuery(item: NewsItem, query: string): boolean {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = itemHaystack(item);
  return terms.every((term) => haystack.includes(term));
}

export function NewsArchiveFilter({ editions }: { editions: NewsIssue[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<TopicFilter>("All");

  const availableTopics = useMemo(
    () =>
      NEWS_TOPICS.filter((name) =>
        editions.some((issue) => issue.items.some((item) => newsItemTopic(item) === name)),
      ),
    [editions],
  );

  const counts = useMemo(() => {
    const tally: Record<TopicFilter, number> = {
      All: 0,
      Crypto: 0,
      Macro: 0,
      AI: 0,
      Markets: 0,
      Security: 0,
    };
    for (const issue of editions) {
      for (const item of issue.items) {
        if (!matchesQuery(item, query)) continue;
        tally.All += 1;
        tally[newsItemTopic(item)] += 1;
      }
    }
    return tally;
  }, [editions, query]);

  const visible = useMemo(
    () =>
      editions
        .map((issue) => ({
          issue,
          items: issue.items.filter(
            (item) => matchesQuery(item, query) && (topic === "All" || newsItemTopic(item) === topic),
          ),
        }))
        .filter((day) => day.items.length > 0),
    [editions, query, topic],
  );

  const filtersActive = query.trim().length > 0 || topic !== "All";

  function reset() {
    setQuery("");
    setTopic("All");
  }

  return (
    <div>
      <div className="mb-10 flex flex-col gap-3">
        <form role="search" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="news-search" className="sr-only">
            Search news
          </label>
          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              id="news-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search news..."
              className="w-full rounded-full border border-blue-500/25 bg-[#070b16] py-2.5 pr-4 pl-10 text-sm text-white outline-none transition-colors placeholder:text-gray-500 focus:border-cyan-300/60"
            />
          </div>
        </form>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          <TopicPill
            label="All"
            count={counts.All}
            pressed={topic === "All"}
            onClick={() => setTopic("All")}
          />
          {availableTopics.map((name) => (
            <TopicPill
              key={name}
              label={name}
              count={counts[name]}
              pressed={topic === name}
              onClick={() => setTopic(name)}
            />
          ))}
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="flex flex-col gap-16">
          {visible.map(({ issue, items }) => (
            <section key={issue.date} aria-labelledby={`news-${issue.date}`} className="scroll-mt-24">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h2
                    id={`news-${issue.date}`}
                    className="text-xl font-bold tracking-tight text-white md:text-2xl"
                  >
                    <time dateTime={issue.date}>{formatNewsDate(issue.date)}</time>
                  </h2>
                  <EditionLabel label={editionLabelFor(issue)} />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <CopyForDiscordButton text={discordBrief(issue)} />
                  <Link
                    href={`/news/${issue.date}`}
                    className="text-xs font-medium text-gray-500 transition-colors hover:text-cyan-300"
                  >
                    View edition →
                  </Link>
                </div>
              </div>
              <NewsIssueView issue={{ ...issue, items }} heading="h3" showDate={false} />
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-blue-500/25 bg-[#0f1729]/60 px-6 py-12 text-center">
          <p className="mx-auto max-w-md text-sm leading-relaxed text-gray-300">
            {filtersActive
              ? "No stories match these filters."
              : "Moon Boys News publishes Monday to Saturday at 9 AM CT. Check back shortly for the next briefing."}
          </p>
          {filtersActive ? (
            <button
              type="button"
              onClick={reset}
              className="mt-5 rounded-full border border-cyan-300/40 px-4 py-1.5 text-xs font-semibold text-cyan-100 transition-colors hover:border-cyan-200/70 hover:text-white"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function TopicPill({
  label,
  count,
  pressed,
  onClick,
}: {
  label: string;
  count: number;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
        pressed
          ? "bg-cyan-300 text-[#041018]"
          : "border border-blue-500/30 text-gray-300 hover:border-cyan-300/50 hover:text-white"
      } ${count === 0 && !pressed ? "opacity-45" : ""}`}
    >
      {label}
      <span className={`tabular-nums ${pressed ? "text-[#041018]/70" : "text-gray-500"}`}>{count}</span>
    </button>
  );
}
