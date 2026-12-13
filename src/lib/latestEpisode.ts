export const PLAYLIST_ID = "PLGcPf3I2HipUDWN66CzUKqrWDRptDujFA";
export const CHANNEL_HANDLE = "MoonBoysPodcast";
export const CHANNEL_ID = "UCUC6FnxuxRncfBNmYwJx5Eg";

export const PODCAST_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`;

const HOME_EPISODE_LIMIT = 6;
const HOME_CANDIDATE_LIMIT = 15;
const PODCAST_EPISODE_LIMIT = 15;
const SHORT_MAX_SECONDS = 190;
const REVALIDATE_SECONDS = 1800;

const PLAYLIST_FEED = `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST_ID}`;
const CHANNEL_FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export interface Episode {
  id: string;
  title: string;
  published: string | null;
  publishedLabel: string | null;
  thumbnail: string;
  watchUrl: string;
}

export interface LatestEpisodesResult {
  episodes: Episode[];
  stale: boolean;
}

interface FeedItem {
  id: string;
  title: string;
  published: string | null;
  link: string;
}

interface Draft {
  id: string;
  title: string;
  published: string | null;
  publishedLabel: string | null;
}

interface Candidate {
  id: string;
  title: string;
  durationSeconds: number | null;
  ageSeconds: number | null;
  ageLabel: string | null;
}

// Homepage episode art that shows RomReactor. Checked against the thumbnails
// themselves (hq720 / maxres), not the titles. The podcast index is unchanged.
const ROM_THUMBNAIL_IDS = new Set([
  "5yqh6216uh0",
  "O14lP_RYPlQ",
  "_wcicmF7DjY",
  "ysR1Es2t4Fc",
  "S_UrbR1dsIk",
  "gBQfVg_6haU",
  "l6IwDdPOFQE",
  "bEh5uyno4v4",
  "jV4p65hn9UY",
  "WinkU9L-64s",
  "kd2S85ATCDM",
]);

const FLOOR: Draft = {
  id: "O14lP_RYPlQ",
  title: "DeFi Summer Is Here: New Moon Boys Indicators Reveal What's Next",
  published: "2026-08-31T05:54:39+00:00",
  publishedLabel: null,
};

const AGE_UNITS: Record<string, number> = {
  second: 1,
  minute: 60,
  hour: 3600,
  day: 86400,
  week: 604800,
  month: 2629800,
  year: 31557600,
};

const COMPACT_UNITS: Record<string, number> = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
  w: 604800,
  mo: 2629800,
  y: 31557600,
};

function watchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
}

function formatPublished(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function prettifyAge(text: string): string {
  return text
    .replace(/^Streamed\s+/i, "")
    .replace(/(\d+)\s*mo\b/i, "$1 months")
    .replace(/(\d+)\s*w\b/i, "$1 weeks")
    .replace(/(\d+)\s*d\b/i, "$1 days")
    .replace(/(\d+)\s*h\b/i, "$1 hours")
    .replace(/(\d+)\s*m\b/i, "$1 minutes");
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number.parseInt(dec, 10)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

async function getText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
      signal: AbortSignal.timeout(12000),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) {
      console.error(`[latestEpisode] ${url} -> HTTP ${res.status}`);
      return null;
    }
    return await res.text();
  } catch (err) {
    console.error(`[latestEpisode] ${url} threw`, err);
    return null;
  }
}

function parseFeed(xml: string): FeedItem[] {
  const blocks = xml.match(/<entry\b[^>]*>[\s\S]*?<\/entry>/g) ?? [];
  const items: FeedItem[] = [];

  for (const block of blocks) {
    const id = block.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/)?.[1];
    if (!id) continue;

    const titleRaw = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
    const published = block.match(/<published>([^<]+)<\/published>/)?.[1] ?? null;
    const link =
      block.match(/<link\b[^>]*rel="alternate"[^>]*href="([^"]+)"/)?.[1] ??
      block.match(/<link\b[^>]*href="([^"]+)"[^>]*rel="alternate"/)?.[1] ??
      "";

    const title = decodeXml(titleRaw).trim() || "Moon Boys Podcast";
    items.push({ id, title, published, link: decodeXml(link) });
  }

  return items;
}

function looksLikeShort(item: FeedItem): boolean {
  return item.link.includes("/shorts/") || /#shorts\b/i.test(item.title);
}

function byNewest(a: { published: string | null }, b: { published: string | null }): number {
  const left = a.published ? Date.parse(a.published) : 0;
  const right = b.published ? Date.parse(b.published) : 0;
  return (Number.isNaN(right) ? 0 : right) - (Number.isNaN(left) ? 0 : left);
}

function toDraft(item: FeedItem): Draft {
  return {
    id: item.id,
    title: item.title,
    published: item.published,
    publishedLabel: formatPublished(item.published),
  };
}

async function fromFeeds(limit: number): Promise<Draft[] | null> {
  const [playlistXml, channelXml] = await Promise.all([
    getText(PLAYLIST_FEED),
    getText(CHANNEL_FEED),
  ]);

  if (!playlistXml && !channelXml) return null;

  const playlistItems = playlistXml ? parseFeed(playlistXml) : [];
  const channelItems = channelXml ? parseFeed(channelXml) : [];
  const shortIds = new Set(
    channelItems.filter(looksLikeShort).map((item) => item.id),
  );

  const playlistEpisodes = playlistItems
    .filter((item) => !shortIds.has(item.id) && !looksLikeShort(item))
    .sort(byNewest);

  if (playlistEpisodes.length > 0) {
    return playlistEpisodes.slice(0, limit).map(toDraft);
  }

  const channelEpisodes = channelItems
    .filter((item) => !looksLikeShort(item))
    .sort(byNewest);
  if (!playlistXml && channelEpisodes.length < HOME_EPISODE_LIMIT) return null;
  if (channelEpisodes.length === 0) return null;
  return channelEpisodes.slice(0, limit).map(toDraft);
}

function parseInitialData(html: string): unknown | null {
  const marker = html.indexOf("ytInitialData");
  if (marker === -1) return null;
  const eq = html.indexOf("=", marker);
  if (eq === -1) return null;
  const scriptEnd = html.indexOf("</script>", eq);
  if (scriptEnd === -1) return null;
  let blob = html.slice(eq + 1, scriptEnd).trim();
  if (blob.endsWith(";")) blob = blob.slice(0, -1).trim();
  try {
    return JSON.parse(blob);
  } catch {
    return null;
  }
}

function durationToSeconds(text: string | undefined): number | null {
  if (!text) return null;
  const parts = text.trim().split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  if (!parts.every((part) => /^\d+$/.test(part))) return null;
  return parts.reduce((total, part) => total * 60 + Number(part), 0);
}

function relativeAgeToSeconds(text: string | undefined): number | null {
  if (!text) return null;
  const long = text.match(
    /(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago/i,
  );
  if (long) return Number(long[1]) * AGE_UNITS[long[2].toLowerCase()];
  const compact = text.match(/(\d+)\s*(mo|[smhdwy])\s+ago/i);
  if (!compact) return null;
  return Number(compact[1]) * COMPACT_UNITS[compact[2].toLowerCase()];
}

function readTitle(blob: string): string {
  const titleMatch = blob.match(/"title":\{"content":"((?:[^"\\]|\\.)*)"/);
  if (!titleMatch) return "Moon Boys Podcast";
  try {
    const parsed = JSON.parse(`"${titleMatch[1]}"`) as unknown;
    return typeof parsed === "string" && parsed.trim() ? parsed : "Moon Boys Podcast";
  } catch {
    return "Moon Boys Podcast";
  }
}

function collectCandidates(data: unknown): Candidate[] {
  const out: Candidate[] = [];
  const seen = new Set<string>();

  const visit = (node: unknown): void => {
    if (Array.isArray(node)) {
      for (const child of node) visit(child);
      return;
    }
    if (!node || typeof node !== "object") return;

    const obj = node as Record<string, unknown>;
    const lockup = obj.lockupViewModel as Record<string, unknown> | undefined;

    if (lockup && typeof lockup.contentId === "string") {
      const id = lockup.contentId;
      if (/^[a-zA-Z0-9_-]{11}$/.test(id) && !seen.has(id)) {
        seen.add(id);
        const blob = JSON.stringify(lockup);
        const durMatch = blob.match(/"text":"(\d{1,2}:\d{2}(?::\d{2})?)"/);
        const ageMatch = blob.match(
          /"content":"((?:Streamed\s+)?\d+\s*(?:mo|second|minute|hour|day|week|month|year|s|m|h|d|w|y)s?\s+ago)"/i,
        );
        out.push({
          id,
          title: readTitle(blob),
          durationSeconds: durationToSeconds(durMatch?.[1]),
          ageSeconds: relativeAgeToSeconds(ageMatch?.[1]),
          ageLabel: ageMatch?.[1] ?? null,
        });
      }
    }

    for (const value of Object.values(obj)) visit(value);
  };

  visit(data);
  return out;
}

function pickNewest(candidates: Candidate[], limit: number): Draft[] {
  const episodes = candidates.filter(
    (candidate) =>
      candidate.durationSeconds === null ||
      candidate.durationSeconds > SHORT_MAX_SECONDS,
  );
  const dated = episodes.filter((candidate) => candidate.ageSeconds !== null);
  const undated = episodes.filter((candidate) => candidate.ageSeconds === null);
  dated.sort((a, b) => a.ageSeconds! - b.ageSeconds!);
  const ordered = dated.length > 0 ? [...dated, ...undated] : episodes;

  return ordered.slice(0, limit).map((candidate) => ({
    id: candidate.id,
    title: candidate.title,
    published: null,
    publishedLabel: candidate.ageLabel ? prettifyAge(candidate.ageLabel) : null,
  }));
}

async function fromBrowse(url: string, limit: number): Promise<Draft[] | null> {
  const html = await getText(url);
  if (!html) return null;
  const data = parseInitialData(html);
  if (!data) {
    console.error(`[latestEpisode] no ytInitialData at ${url}`);
    return null;
  }
  const picked = pickNewest(collectCandidates(data), limit);
  if (picked.length === 0) {
    console.error(`[latestEpisode] parsed 0 episodes at ${url}`);
    return null;
  }
  return picked;
}

function toEpisodes(drafts: Draft[]): Episode[] {
  return drafts.map((draft) => ({
    id: draft.id,
    title: draft.title,
    published: draft.published,
    publishedLabel: draft.publishedLabel ?? formatPublished(draft.published),
    thumbnail: `https://i.ytimg.com/vi/${draft.id}/hq720.jpg`,
    watchUrl: watchUrl(draft.id),
  }));
}

async function loadDrafts(limit: number): Promise<Draft[] | null> {
  try {
    const fromFeed = await fromFeeds(limit);
    if (fromFeed) return fromFeed;
  } catch (err) {
    console.error("[latestEpisode] feeds failed", err);
  }

  const pages = [
    `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`,
    `https://www.youtube.com/@${CHANNEL_HANDLE}/streams`,
    `https://www.youtube.com/@${CHANNEL_HANDLE}/videos`,
  ];

  for (const url of pages) {
    try {
      const browsed = await fromBrowse(url, limit);
      if (browsed) return browsed;
    } catch (err) {
      console.error(`[latestEpisode] browse failed for ${url}`, err);
    }
  }

  return null;
}

async function loadEpisodes(limit: number): Promise<LatestEpisodesResult> {
  const drafts = await loadDrafts(limit);
  if (drafts) {
    return { episodes: toEpisodes(drafts), stale: false };
  }

  console.error(
    "[latestEpisode] ALL SOURCES FAILED — serving hardcoded floor. " +
      "Check the playlist id and the channel id.",
  );
  return {
    episodes: toEpisodes([FLOOR]),
    stale: true,
  };
}

function withoutRomThumbnails(episodes: Episode[]): Episode[] {
  return episodes.filter((episode) => !ROM_THUMBNAIL_IDS.has(episode.id));
}

export async function getLatestEpisodes(): Promise<LatestEpisodesResult> {
  const primary = await loadEpisodes(HOME_CANDIDATE_LIMIT);
  const picked = withoutRomThumbnails(primary.episodes);
  if (picked.length >= HOME_EPISODE_LIMIT) {
    return {
      episodes: picked.slice(0, HOME_EPISODE_LIMIT),
      stale: primary.stale,
    };
  }

  const seen = new Set(primary.episodes.map((episode) => episode.id));
  try {
    const streams = await fromBrowse(
      `https://www.youtube.com/@${CHANNEL_HANDLE}/streams`,
      20,
    );
    if (streams) {
      for (const episode of withoutRomThumbnails(toEpisodes(streams))) {
        if (seen.has(episode.id)) continue;
        seen.add(episode.id);
        picked.push(episode);
        if (picked.length >= HOME_EPISODE_LIMIT) break;
      }
    }
  } catch (err) {
    console.error("[latestEpisode] home thumbnail backfill failed", err);
  }

  if (picked.length > 0) {
    return {
      episodes: picked.slice(0, HOME_EPISODE_LIMIT),
      stale: primary.stale,
    };
  }
  return primary;
}

/** Episodes for the podcast index, episode pages, and the sitemap. */
export function getPodcastEpisodes(): Promise<LatestEpisodesResult> {
  return loadEpisodes(PODCAST_EPISODE_LIMIT);
}

export function isYouTubeVideoId(value: string): boolean {
  return /^[a-zA-Z0-9_-]{11}$/.test(value);
}

export async function getEpisode(videoId: string): Promise<Episode | null> {
  if (!isYouTubeVideoId(videoId)) return null;
  const { episodes } = await getPodcastEpisodes();
  const known = episodes.find((episode) => episode.id === videoId);
  if (known) return known;

  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl(videoId))}&format=json`,
      {
        headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
        signal: AbortSignal.timeout(12000),
        next: { revalidate: REVALIDATE_SECONDS },
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: unknown };
    const title =
      typeof data.title === "string" && data.title.trim() ? data.title.trim() : "Moon Boys Podcast";
    return {
      id: videoId,
      title,
      published: null,
      publishedLabel: null,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hq720.jpg`,
      watchUrl: watchUrl(videoId),
    };
  } catch (err) {
    console.error(`[latestEpisode] oembed failed for ${videoId}`, err);
    return null;
  }
}
