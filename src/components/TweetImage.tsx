"use client";

import { useLayoutEffect, useRef, useState } from "react";

function positionFor(image: HTMLImageElement) {
  // Portraits (TIME cover, tall charts) keep the masthead. Square logo
  // plates are centered so the empty padding is not the whole frame.
  return image.naturalHeight > image.naturalWidth ? "center top" : "center";
}

/**
 * External tweet media. A plain img avoids next/image remotePatterns for
 * every publisher. Height stays zero until the file reports dimensions, so a
 * slow or broken image never leaves a blank dark box.
 */
export function TweetImage({ src, href, alt }: { src: string; href?: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  const [objectPosition, setObjectPosition] = useState<string | null>(null);

  useLayoutEffect(() => {
    const image = ref.current;
    if (!image || !image.complete || image.naturalWidth === 0) return;
    setObjectPosition(positionFor(image));
  }, [src]);

  if (failed) return null;

  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      width={1200}
      height={675}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      onLoad={(event) => {
        const loaded = event.currentTarget;
        if (loaded.naturalWidth === 0) {
          setFailed(true);
          return;
        }
        setObjectPosition(positionFor(loaded));
      }}
      style={objectPosition ? { objectPosition } : undefined}
      className="block aspect-video max-h-64 w-full object-cover"
    />
  );

  const framed = (
    <>
      {image}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={1200}
          height={675}
          loading="lazy"
          className="block aspect-video max-h-64 w-full object-cover"
        />
      </noscript>
    </>
  );

  if (!href) return framed;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="block overflow-hidden">
      {framed}
    </a>
  );
}
