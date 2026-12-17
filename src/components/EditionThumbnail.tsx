import Link from "next/link";
import { editionThumbnailAlt, editionThumbnailPath, type NewsIssue } from "@/lib/newsPresent";

/**
 * Edition cover. The frame is 16:9 and the artwork is 16:9, so object-cover
 * fills the frame without cropping the headline.
 */
export function EditionThumbnail({
  issue,
  priority = false,
  href,
}: {
  issue: Pick<NewsIssue, "date" | "thumbnail" | "title">;
  priority?: boolean;
  href?: string;
}) {
  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={editionThumbnailPath(issue)}
      alt={editionThumbnailAlt(issue)}
      width={1200}
      height={630}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      {...(priority ? { fetchPriority: "high" as const } : {})}
      className="block h-full w-full max-w-full object-cover"
    />
  );

  const frame = <div className="aspect-video w-full max-w-full overflow-hidden bg-black">{image}</div>;

  if (!href) return frame;

  return (
    <Link
      href={href}
      className="block max-w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc"
    >
      {frame}
    </Link>
  );
}
