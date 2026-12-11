import Image from "next/image";
import { EpisodeThumbnail } from "@/components/EpisodeThumbnail";
import { HOSTS, GUESTS, Person } from "@/lib/cast";

/** One treatment for every @handle on hosts and notable guests. */
const HANDLE_CLASS = "text-xs text-cyan-300";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function PersonAvatar({ p, size = "lg" }: { p: Person; size?: "sm" | "md" | "lg" }) {
  const dim = size === "lg" ? "w-20 h-20" : size === "md" ? "w-16 h-16" : "w-14 h-14";
  const text = size === "lg" ? "text-2xl" : size === "md" ? "text-lg" : "text-base";
  const sizes = size === "lg" ? "80px" : size === "md" ? "64px" : "56px";
  return (
    <div
      className={`relative ${dim} rounded-full overflow-hidden bg-gradient-to-br from-blue-500/30 to-cyan-500/30 border border-blue-500/30 flex items-center justify-center shrink-0`}
    >
      {p.photo ? (
        <Image src={p.photo} alt={p.name} fill className="object-cover" sizes={sizes} />
      ) : (
        <span
          className={`${text} font-bold bg-gradient-to-br from-blue-200 to-cyan-200 bg-clip-text text-transparent`}
        >
          {initials(p.name)}
        </span>
      )}
    </div>
  );
}

function subtitleFor(p: Person) {
  if (p.handle) return `@${p.handle}`;
  if (p.href) return p.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return null;
}

function profileHref(p: Person) {
  return p.href ?? (p.handle ? `https://x.com/${p.handle}` : undefined);
}

function HostCard({ p }: { p: Person }) {
  const href = profileHref(p);
  const subtitle = subtitleFor(p);
  const className =
    "group flex h-full w-full flex-col items-center gap-3 rounded-xl border border-blue-500/20 bg-[#0f1729]/60 p-4 text-center transition-colors hover:border-cyan-400/50 hover:bg-[#0f1729] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300";
  const body = (
    <>
      <PersonAvatar p={p} size="lg" />
      <div>
        <p className="text-sm font-semibold text-white">{p.name}</p>
        {subtitle ? (
          <p className={`mt-0.5 ${p.handle ? HANDLE_CLASS : "text-xs text-gray-400"}`}>{subtitle}</p>
        ) : null}
      </div>
    </>
  );
  if (!href) {
    return <div className={className}>{body}</div>;
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  );
}

function GuestCard({ p }: { p: Person }) {
  const href = profileHref(p);
  const subtitle = subtitleFor(p);
  return (
    <article className="flex flex-col rounded-xl border border-blue-500/25 bg-[#0f1729]/60 overflow-hidden">
      {p.episodeId ? (
        <div className="relative aspect-video w-full bg-[#0f1729]">
          <iframe
            src={`https://www.youtube.com/embed/${p.episodeId}?rel=0`}
            title={`${p.name} on Moon Boys Podcast`}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        </div>
      ) : (
        <div className="relative aspect-video w-full bg-[#0f1729] flex flex-col items-center justify-center gap-2 text-blue-300/40">
          <span className="text-4xl">🎙</span>
          <span className="text-xs uppercase tracking-widest">Episode coming soon</span>
        </div>
      )}
      <div className="p-4 flex items-center gap-3">
        <PersonAvatar p={p} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white text-sm truncate">{p.name}</p>
          {subtitle &&
            (href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${p.handle ? HANDLE_CLASS : "text-xs text-gray-400"} block truncate`}
              >
                {subtitle}
              </a>
            ) : (
              <p className={`${p.handle ? HANDLE_CLASS : "text-xs text-gray-400"} truncate`}>{subtitle}</p>
            ))}
          {p.episodeTitle && (
            <p className="text-gray-500 text-xs mt-0.5 truncate">{p.episodeTitle}</p>
          )}
        </div>
      </div>
    </article>
  );
}

export function HostsSection() {
  return (
    <section
      id="hosts"
      aria-labelledby="hosts-heading"
      className="mt-14 scroll-mt-24 border-t border-blue-500/10 pt-14"
    >
      <div className="mb-10 text-center">
        <h2 id="hosts-heading" className="mb-3 text-3xl font-bold md:text-4xl">
          The <span className="text-blue-300">Hosts</span>
        </h2>
        <p className="mx-auto max-w-xl text-sm text-gray-400">
          The voices behind Moon Boys.
        </p>
      </div>
      <ul className="flex flex-wrap justify-center gap-4">
        {HOSTS.map((h) => (
          <li
            key={h.name}
            className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.75rem)] lg:w-[calc(20%-0.8rem)]"
          >
            <HostCard p={h} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function episodeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}

function episodePoster(id: string) {
  return `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
}

export function NotableGuestChips() {
  return (
    <div className="mt-12">
      <p className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-400">
        Notable guests
      </p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUESTS.map((person) => {
          const profile = profileHref(person);
          const watch = person.episodeId ? episodeWatchUrl(person.episodeId) : undefined;
          const episodeLabel = person.episodeTitle
            ? `${person.name} on ${person.episodeTitle}`
            : `${person.name} on Moon Boys Podcast`;
          return (
            <li key={person.name} className="min-w-0">
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-blue-500/25 bg-[#0f1729]/60">
                {watch && person.episodeId ? (
                  <a
                    href={watch}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Watch ${episodeLabel}`}
                    className="group relative aspect-video w-full overflow-hidden border-b border-blue-500/15 bg-[#0f1729]"
                  >
                    <EpisodeThumbnail videoId={person.episodeId} src={episodePoster(person.episodeId)} />
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0a0e1a]/75 text-cyan-300 ring-1 ring-cyan-300/50 transition-colors group-hover:bg-blue-500 group-hover:text-white group-hover:ring-blue-300">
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
                  </a>
                ) : (
                  <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 border-b border-blue-500/15 bg-[#0f1729] text-blue-300/40">
                    <span className="text-3xl" aria-hidden="true">
                      🎙
                    </span>
                    <span className="text-xs uppercase tracking-widest">Episode coming soon</span>
                  </div>
                )}
                <div className="p-4">
                  {profile ? (
                    <a
                      href={profile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-0 items-center gap-3.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    >
                      <PersonAvatar p={person} size="md" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">{person.name}</span>
                        {person.handle ? (
                          <span className={`mt-0.5 block truncate ${HANDLE_CLASS}`}>{`@${person.handle}`}</span>
                        ) : null}
                      </span>
                    </a>
                  ) : (
                    <div className="flex min-w-0 items-center gap-3.5">
                      <PersonAvatar p={person} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{person.name}</p>
                        {person.handle ? (
                          <p className={`mt-0.5 truncate ${HANDLE_CLASS}`}>{`@${person.handle}`}</p>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function GuestsSection() {
  return (
    <section
      id="guests"
      className="px-6 py-16 max-w-6xl mx-auto w-full border-t border-blue-500/10"
    >
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-bold mb-3">
          Notable <span className="text-cyan-300">Guests</span>
        </h2>
        <p className="text-gray-400 text-sm max-w-xl mx-auto">
          Friends and traders who&apos;ve come on the show — watch their episodes below.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {GUESTS.map((g) => (
          <GuestCard key={g.name} p={g} />
        ))}
      </div>
    </section>
  );
}
