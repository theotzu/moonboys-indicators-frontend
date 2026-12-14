import Image from "next/image";

/**
 * FREE TOOLS THAT ARE NOT INDICATORS.
 *
 * Theo, 2026-09-05, on the stream countdown: "i would like to give away
 * [it] as part of the indicators section. i know its not an indicator, well it
 * kinda is. but its like stuff for streamers. maybe that whole section could
 * be like 'Free stuff'."
 *
 * He is right that it does not belong under "Indicators" and right that it
 * belongs on the page. So the section around it widened to "Free Tools" and
 * this is the second group inside it. Anything else the show gives away —
 * overlays, spreadsheets, scripts — goes in this list rather than getting a
 * section of its own.
 *
 * Theo, 2026-09-19: Position Desk joins as the first TRADING tool. It isn't a
 * streamer widget and it isn't a TradingView script, so each entry now names
 * its `group`. The button text and
 * image alt were countdown-specific strings in the card; they are per-entry
 * fields now.
 *
 * The Position Desk card opens /position-desk on this site. The app is embedded
 * there. Do not point the card at the app's own host.
 *
 * Deliberately the same card shape as the indicators: same border, same 16:9
 * preview, same tag pills, same button at the bottom. Two groups that look
 * like two different websites would undo the point of putting them together.
 */
export type ToolGroup = "trading" | "streamer" | "windows";

export const TOOL_GROUPS: Record<ToolGroup, { title: string; anchor: string; tagline: string }> = {
  trading: { title: "Trading tools", anchor: "trading-tools", tagline: "Trading tool" },
  streamer: { title: "Streamer widgets", anchor: "streamer-widgets", tagline: "Streamer widget" },
  windows: { title: "Windows tools", anchor: "windows-tools", tagline: "Windows download" },
};

export const TOOLS: {
  id: string;
  group: ToolGroup;
  label: string;
  description: string;
  href: string;
  cta: string;
  author: string;
  tags: string[];
  image: string;
  imageAlt: string;
}[] = [
  {
    id: "position-desk",
    group: "trading",
    label: "Position Desk",
    description:
      "Track your spot and leverage trades in one place. Type in the coin, margin, leverage, entry and stop-loss, and it marks everything against live prices: total portfolio value, profit/loss, and where each leverage trade gets liquidated. No sign-up, no exchange login; your numbers stay in your browser.",
    href: "/position-desk",
    cta: "Open Position Desk →",
    author: "theotzu",
    tags: ["Spot", "Leverage", "Live Prices"],
    image: "/tools/position-desk.jpg",
    imageAlt: "Position Desk preview: total portfolio value above spot and leverage trade tables",
  },
  {
    id: "stream-countdown",
    group: "streamer",
    label: "Stream Countdown",
    description:
      "A “stream starting soon” overlay for OBS. Counts down to your start time in each viewer’s own timezone, plays a YouTube stream full-bleed behind it, and flips to a live state on its own when the clock runs out. Every setting is in the URL, so one link is one show — no install, no build, no account.",
    // The stream label and headline are the two things anyone will change
    // first, so the link arrives with them already filled in.
    href:
      "https://stream-countdown-alpha.vercel.app/?show=Your%20Show&headline=Stream%20Starting%20Soon&t=20:00",
    cta: "Open the countdown →",
    author: "theotzu",
    tags: ["For Streamers", "OBS", "Free"],
    image: "/tools/stream-countdown.jpg",
    imageAlt: "Stream Countdown preview — a countdown clock over a full-screen background",
  },
  {
    id: "folder-emoji-icon-pack",
    group: "windows",
    label: "Folder Emoji Icon Pack",
    description:
      "60 MIT-licensed Microsoft Fluent Emoji 3D folder icons for Windows 10 and 11, with auto-apply and one-command undo scripts. Free download, no sign-up.",
    href: "/icons",
    cta: "Get the icon pack →",
    author: "theotzu",
    tags: ["Windows", "Free", ".ico"],
    image: "/icons/preview.png",
    imageAlt:
      "Preview of all 60 folder icons, including videos, music, photos, documents, downloads, games, clients and files.",
  },
];

export function ToolCards({ group }: { group: ToolGroup }) {
  return (
    /*
      Flex-wrap rather than the indicators' 2-column grid. Theo, 2026-09-05:
      "lets centre it for now."

      With one tool a grid leaves it hard against the left edge with an empty
      cell beside it, which reads as a missing card rather than a deliberate
      one. Wrapping and centring puts a lone card in the middle, and the width
      is set to exactly one grid column — so the day a second tool lands the
      row matches the indicators above it with nothing to change here.
    */
    <div className="flex flex-wrap justify-center gap-4">
      {TOOLS.filter((tool) => tool.group === group).map((tool) => (
        <div
          key={tool.id}
          className="w-full sm:w-[calc(50%-0.5rem)] rounded-xl border border-line bg-surface overflow-hidden flex flex-col"
        >
          <div className="relative w-full aspect-video bg-background border-b border-line">
            <Image
              src={tool.image}
              alt={tool.imageAlt}
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover z-10"
            />
          </div>

          <div className="p-5 flex flex-col gap-3 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-foreground text-sm">{tool.label}</p>
                <p className="text-faint text-xs mt-0.5">by @{tool.author}</p>
              </div>
              <div className="flex flex-wrap gap-1 justify-end">
                {tool.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`px-1.5 py-0.5 text-xs rounded-full border whitespace-nowrap ${
                      tag === "Free"
                        ? "border-em/40 text-em bg-em-deep/30"
                        : "border-line text-muted bg-control"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-muted text-xs leading-relaxed flex-1">
              {tool.description}
            </p>

            {/*
              💀 A second "Source" button linked the GitHub repo and is gone.
              Theo, 2026-09-05: "remove the source from the countdown tho. dont
              really want people finding my github."

              ⚠️ This stops the site ADVERTISING it; it does not hide it. The
              repo is still public and the tool is still served from a Vercel
              URL that names it. Making it actually unfindable means making the
              repo private, which is a GitHub setting, not a change here.
            */}
            <a
              href={tool.href}
              {...(tool.href.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="mt-auto flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold bg-btc/10 border border-btc/55 text-btc hover:bg-btc/20 hover:text-btc-hover transition-colors"
            >
              {tool.cta}
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
