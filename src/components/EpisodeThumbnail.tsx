"use client";

import Image from "next/image";
import { useState } from "react";

export function EpisodeThumbnail({ videoId, src }: { videoId: string; src: string }) {
  const fallback = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const [current, setCurrent] = useState(src);

  return (
    <Image
      src={current}
      alt=""
      fill
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      onError={() => {
        if (current !== fallback) setCurrent(fallback);
      }}
    />
  );
}
