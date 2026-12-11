import { getCurrentNews, type NewsIssue } from "@/lib/news";

export const dynamic = "force-static";

const SITE = "https://www.moonboyspod.com";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** 9:00 AM America/Chicago on the briefing date, as an RFC 822 timestamp. */
function publishedAt(date: string) {
  const standard = new Date(`${date}T15:00:00Z`);
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      hour: "numeric",
      hourCycle: "h23",
    }).format(standard),
  );
  const utcHour = hour === 9 ? "15" : "14";
  return new Date(`${date}T${utcHour}:00:00Z`).toUTCString();
}

function itemDescription(issue: NewsIssue) {
  const lines = [
    issue.summary,
    ...issue.items.map((item) => {
      const headline = [item.emoji, item.headline].filter(Boolean).join(" ");
      return item.body ? `${headline} — ${item.body}` : headline;
    }),
  ].filter((line): line is string => Boolean(line));
  return lines.join("\n");
}

export function GET() {
  const issue = getCurrentNews();
  const items = issue
    ? `    <item>
      <title>${escapeXml(issue.title)}</title>
      <link>${SITE}/news</link>
      <guid isPermaLink="false">${escapeXml(`${SITE}/news/${issue.date}`)}</guid>
      <pubDate>${publishedAt(issue.date)}</pubDate>
      <description>${escapeXml(itemDescription(issue))}</description>
    </item>`
    : "";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Moon Boys News</title>
    <link>${SITE}/news</link>
    <description>Daily crypto market roundups from Moon Boys.</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
