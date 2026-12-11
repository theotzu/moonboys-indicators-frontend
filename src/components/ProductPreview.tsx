"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type ProductPreviewView = {
  id: string;
  label: string;
  src: string;
  alt: string;
};

/**
 * Real product screenshot with a view switcher.
 * Hover, focus, or click a pill to swap the shot. The screenshot itself
 * links to the product; the pills do not.
 */
export function ProductPreview({
  href,
  title,
  views,
}: {
  href: string;
  title: string;
  views: readonly ProductPreviewView[];
}) {
  const initialId = views[0]?.id ?? "";
  const [activeId, setActiveId] = useState(initialId);
  const [previousId, setPreviousId] = useState(initialId);

  function show(id: string) {
    if (id === activeId) return;
    setPreviousId(activeId);
    setActiveId(id);
  }

  return (
    <div className="relative aspect-video overflow-hidden border-b border-blue-500/15 bg-[#070b16]">
      <Link
        href={href}
        aria-label={`Open ${title}`}
        className="absolute inset-0 z-0 block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-300"
      >
        <div className="absolute inset-0 origin-top transition-transform duration-300 ease-out group-hover/card:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100">
          {views.map((view) => {
            const selected = view.id === activeId;
            const underneath = !selected && view.id === previousId;
            return (
              <Image
                key={view.id}
                src={view.src}
                alt={selected ? view.alt : ""}
                fill
                sizes="(min-width: 1280px) 280px, (min-width: 640px) 50vw, 100vw"
                quality={90}
                loading="eager"
                aria-hidden={!selected}
                className={`object-cover object-top transition-opacity duration-200 ease-out motion-reduce:transition-none ${
                  selected || underneath ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  objectFit: "cover",
                  objectPosition: "top",
                  zIndex: selected ? 2 : underneath ? 1 : 0,
                }}
              />
            );
          })}
        </div>
      </Link>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.72)] transition-shadow duration-300 group-hover/card:shadow-[inset_0_0_0_1px_rgba(103,232,249,0.5)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-t from-[#070b16]/80 via-[#070b16]/35 to-transparent"
      />

      <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-20 flex justify-center">
        <div
          role="group"
          aria-label={`${title} views`}
          className="pointer-events-auto flex max-w-full items-center gap-0.5 rounded-full border border-white/15 bg-[#070b16]/80 p-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-md"
        >
          {views.map((view) => {
            const selected = view.id === activeId;
            return (
              <button
                key={view.id}
                type="button"
                aria-pressed={selected}
                onPointerEnter={() => show(view.id)}
                onFocus={() => show(view.id)}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  show(view.id);
                }}
                className={`cursor-pointer touch-manipulation rounded-full border px-2 py-1 text-[11px] leading-none font-semibold tracking-wide whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/80 xl:px-1.5 xl:text-[10px] ${
                  selected
                    ? "border-cyan-300/90 bg-cyan-400/20 text-cyan-50 shadow-[0_0_14px_rgba(34,211,238,0.55)]"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                {view.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
