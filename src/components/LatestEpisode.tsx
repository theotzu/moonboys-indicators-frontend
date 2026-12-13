import { HostsSection, NotableGuestChips } from "@/components/CastSection";
import { EpisodeThumbnail } from "@/components/EpisodeThumbnail";
import { getLatestEpisodes, PODCAST_PLAYLIST_URL } from "@/lib/latestEpisode";

export async function LatestEpisodes() {
  const { episodes, stale } = await getLatestEpisodes();

  return (
    <section
      id="podcast"
      className="scroll-mt-24 px-6 py-16 max-w-6xl mx-auto w-full border-t border-line"
    >
      <div className="text-center mb-8">
        <p className="text-btc text-xs font-bold uppercase tracking-widest mb-2">
          Podcast archive
        </p>
        <h2 className="text-3xl md:text-4xl font-bold mb-3">
          Episodes
        </h2>
        <p className="text-muted text-sm max-w-xl mx-auto">
          The podcast archive. Recent episodes from the Moon Boys show.
        </p>
      </div>

      {stale && (
        <p
          role="status"
          className="mb-6 mx-auto max-w-xl rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-200 text-center"
        >
          We couldn&apos;t reach YouTube just now, so this is the last episode we
          have on file.{" "}
          <a
            href={PODCAST_PLAYLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 font-semibold hover:text-amber-100"
          >
            See the newest on YouTube
          </a>
          .
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {episodes.map((episode) => (
          <a
            key={episode.id}
            href={episode.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl border border-line bg-surface overflow-hidden flex flex-col hover:border-btc/55 hover:bg-elevated transition-colors"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-background border-b border-line">
              <EpisodeThumbnail videoId={episode.id} src={episode.thumbnail} />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-background/75 text-btc ring-1 ring-btc/50 transition-colors group-hover:bg-btc group-hover:text-background group-hover:ring-btc-hover">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 translate-x-px"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </span>
            </div>
            <div className="p-4 flex flex-col gap-2 flex-1">
              <h3 className="font-semibold text-foreground text-sm md:text-[15px] leading-snug line-clamp-2">
                {episode.title}
              </h3>
              <div className="mt-auto flex items-center justify-between gap-3 text-xs">
                {episode.publishedLabel ? (
                  <time
                    dateTime={episode.published ?? undefined}
                    className="text-muted"
                  >
                    {episode.publishedLabel}
                  </time>
                ) : (
                  <span />
                )}
                <span className="text-btc font-semibold shrink-0 group-hover:text-btc-hover">
                  Watch on YouTube
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>

      <HostsSection />

      <NotableGuestChips />

      <div className="mt-8 text-center">
        <a
          href={PODCAST_PLAYLIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-8 py-3 border border-btc/60 text-btc font-bold rounded-lg hover:bg-btc/14 transition-colors"
        >
          Watch all episodes on YouTube
        </a>
      </div>
    </section>
  );
}
