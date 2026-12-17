import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { NewsThumbnailCard, NEWS_THUMBNAIL_HEIGHT, NEWS_THUMBNAIL_WIDTH } from "@/lib/newsThumbnailCard";
import { getNewsEdition } from "@/lib/news";
import { editionThumbnailPath } from "@/lib/newsPresent";

export const runtime = "nodejs";

const CACHE = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

const FONT_PATH = path.join(process.cwd(), "public/fonts/GeistSans-Bold.ttf");

let fontData: Promise<ArrayBuffer> | undefined;

function loadFont(): Promise<ArrayBuffer> {
  fontData ??= readFile(FONT_PATH).then((bytes) => {
    const copy = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(copy).set(bytes);
    return copy;
  });
  return fontData;
}

function contentType(ext: string): string {
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "image/jpeg";
}

/** Serve a file from public/news-thumbnails when the edition points at one. */
function staticThumbnailResponse(publicPath: string): Response | undefined {
  const match = publicPath.match(/^\/news-thumbnails\/([\w.-]+)\.(jpg|jpeg|png|webp)$/i);
  if (!match) return undefined;
  const filename = `${match[1]}.${match[2].toLowerCase()}`;
  const dir = path.resolve(process.cwd(), "public", "news-thumbnails");
  const file = path.resolve(dir, filename);
  if (!file.startsWith(`${dir}${path.sep}`)) return undefined;
  try {
    const bytes = readFileSync(file);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": contentType(match[2].toLowerCase()),
        "Cache-Control": CACHE,
      },
    });
  } catch {
    return undefined;
  }
}

type RouteContext = { params: Promise<{ date: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { date } = await context.params;
  const edition = getNewsEdition(date);
  if (!edition) {
    return new Response("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const thumbnailPath = editionThumbnailPath(edition);
  if (thumbnailPath.startsWith("/news-thumbnails/")) {
    const file = staticThumbnailResponse(thumbnailPath);
    if (file) return file;
  }

  try {
    const font = await loadFont();
    return new ImageResponse(<NewsThumbnailCard issue={edition} />, {
      width: NEWS_THUMBNAIL_WIDTH,
      height: NEWS_THUMBNAIL_HEIGHT,
      fonts: [{ name: "Geist", data: font, weight: 700, style: "normal" }],
      headers: { "Cache-Control": CACHE },
    });
  } catch (error) {
    console.error("news thumbnail failed", error);
    return new Response("Thumbnail unavailable", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
