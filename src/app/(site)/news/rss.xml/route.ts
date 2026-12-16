import { listNewsEditions, newsEditionTitle, newsPublishedDate, type NewsIssue } from "@/lib/news";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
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

function itemXml(issue: NewsIssue) {
  const url = `${SITE_URL}/news/${issue.date}`;
  return `    <item>
      <title>${escapeXml(newsEditionTitle(issue))}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${newsPublishedDate(issue.date).toUTCString()}</pubDate>
      <description>${escapeXml(itemDescription(issue))}</description>
    </item>`;
}

export function GET() {
  const items = listNewsEditions().slice(0, 30).map(itemXml).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Moon Boys News</title>
    <link>${SITE_URL}/news</link>
    <description>Moon Boys News: crypto and macro roundups, Monday to Saturday at 8:45 AM CT.</description>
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
