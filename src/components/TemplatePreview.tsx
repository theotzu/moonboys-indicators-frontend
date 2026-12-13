"use client";

import Image from "next/image";
import { useState } from "react";

export type TemplatePreviewView = {
  id: string;
  label: string;
  src: string;
  alt: string;
};

export function TemplatePreview({
  title,
  views,
}: {
  title: string;
  views: readonly TemplatePreviewView[];
}) {
  const [activeId, setActiveId] = useState(views[0]?.id ?? "");
  const active = views.find((view) => view.id === activeId) ?? views[0];
  const groupId = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  if (!active) return null;

  return (
    <div>
      <div
        role="tablist"
        aria-label={`${title} previews`}
        className="flex flex-wrap justify-center gap-1 rounded-full"
      >
        {views.map((view) => {
          const selected = view.id === active.id;
          return (
            <button
              key={view.id}
              type="button"
              role="tab"
              id={`${groupId}-tab-${view.id}`}
              aria-selected={selected}
              aria-controls={`${groupId}-panel-${view.id}`}
              onClick={() => setActiveId(view.id)}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-btc ${
                selected
                  ? "border-btc/40 bg-btc/14 text-btc"
                  : "border-line bg-control text-faint hover:bg-control-hover hover:text-foreground"
              }`}
            >
              {view.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${groupId}-panel-${active.id}`}
        aria-labelledby={`${groupId}-tab-${active.id}`}
        className="mt-4 overflow-hidden rounded-lg border border-line bg-black"
      >
        <div className="relative aspect-[1920/1072]">
          {views.map((view) => {
            const selected = view.id === active.id;
            return (
              <Image
                key={view.id}
                src={view.src}
                alt={selected ? view.alt : ""}
                fill
                sizes="(min-width: 1024px) 960px, 100vw"
                quality={90}
                priority={view.id === views[0]?.id}
                aria-hidden={!selected}
                className={`object-cover object-top transition-opacity duration-200 ease-out motion-reduce:transition-none ${
                  selected ? "opacity-100" : "opacity-0"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
