import {
  editionPosterBadge,
  editionPosterKicker,
  editionPosterTitle,
  type NewsIssue,
} from "@/lib/newsPresent";

export const NEWS_THUMBNAIL_WIDTH = 1200;
export const NEWS_THUMBNAIL_HEIGHT = 630;

const BLACK = "#000000";
const WHITE = "#ffffff";
const ORANGE = "#f7931a";

function headlineSize(title: string): number {
  const length = title.length;
  if (length <= 42) return 64;
  if (length <= 72) return 54;
  if (length <= 104) return 46;
  return 38;
}

/**
 * 16:9 cover for one edition. Black field, white headline, Bitcoin-orange
 * kicker and badge, with a quiet orbital grid on the right.
 */
export function NewsThumbnailCard({ issue }: { issue: NewsIssue }) {
  const title = editionPosterTitle(issue) || "Moon Boys News";
  const kicker = editionPosterKicker(issue);
  const badge = editionPosterBadge(issue);

  return (
    <div
      style={{
        width: NEWS_THUMBNAIL_WIDTH,
        height: NEWS_THUMBNAIL_HEIGHT,
        display: "flex",
        backgroundColor: BLACK,
        color: WHITE,
        fontFamily: "Geist",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: NEWS_THUMBNAIL_WIDTH,
          height: 6,
          backgroundColor: ORANGE,
          display: "flex",
        }}
      />
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={`row-${index}`}
          style={{
            position: "absolute",
            left: 860,
            top: 36 + index * 96,
            width: 340,
            height: 1,
            backgroundColor: "rgba(247,147,26,0.18)",
            display: "flex",
          }}
        />
      ))}
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={`col-${index}`}
          style={{
            position: "absolute",
            left: 900 + index * 90,
            top: 0,
            width: 1,
            height: NEWS_THUMBNAIL_HEIGHT,
            backgroundColor: "rgba(247,147,26,0.14)",
            display: "flex",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          right: -170,
          top: 48,
          width: 500,
          height: 500,
          borderRadius: 250,
          border: "2px solid rgba(247,147,26,0.32)",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -30,
          top: 168,
          width: 280,
          height: 280,
          borderRadius: 140,
          border: "1px solid rgba(247,147,26,0.5)",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 236,
          top: 154,
          width: 16,
          height: 16,
          borderRadius: 8,
          backgroundColor: ORANGE,
          display: "flex",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 820,
          height: NEWS_THUMBNAIL_HEIGHT,
          padding: "64px 36px 56px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            color: ORANGE,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 2.4,
            lineHeight: 1.3,
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            width: 760,
            maxHeight: 360,
            overflow: "hidden",
            color: WHITE,
            fontSize: headlineSize(title),
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: -1,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", flexGrow: 1 }} />
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            color: ORANGE,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 3,
            lineHeight: 1,
            padding: "12px 16px",
            border: "1px solid rgba(247,147,26,0.55)",
          }}
        >
          {badge}
        </div>
      </div>
    </div>
  );
}
