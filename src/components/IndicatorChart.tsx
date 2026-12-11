"use client";

import Image from "next/image";
import { INDICATORS } from "@/lib/indicators";

export function IndicatorChart() {
  return (
    <div className="space-y-6">
      {/* Note about adding indicators */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20 text-sm text-gray-400">
        <span className="text-cyan-300 text-base mt-0.5 shrink-0">ℹ</span>
        <span>
          Our indicators are Pine Script™ tools published on TradingView. Click
          &ldquo;Add to chart&rdquo; on any card below — they&apos;ll open directly in TradingView
          where you can apply them to any chart you like.
        </span>
      </div>

      {/* Indicator cards. Flex-wrap and centre so a single card sits in the
          middle at one column's width, matching the tool cards, instead of
          hugging the left of a two-column grid. */}
      <div className="flex flex-wrap justify-center gap-4">
        {INDICATORS.map((ind) => (
          <div
            key={ind.id}
            className="w-full sm:w-[calc(50%-0.5rem)] rounded-xl border border-blue-500/25 bg-[#0f1729]/60 overflow-hidden flex flex-col"
          >
            {/* Screenshot preview */}
            <div className="relative w-full aspect-video bg-[#0f1729] border-b border-blue-500/15">
              <Image
                src={ind.image}
                alt={`${ind.label} indicator preview`}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover z-10"
                onError={(e) => {
                  // Hide broken image — placeholder shows instead
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              {/* Placeholder — behind the image (z-0), only visible on error */}
              <div className="absolute inset-0 z-0 flex flex-col items-center justify-center gap-2 text-gray-700">
                <span className="text-3xl">📊</span>
                <span className="text-xs">Screenshot coming soon</span>
              </div>
            </div>

            <div className="p-5 flex flex-col gap-3 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-white text-sm">{ind.label}</p>
                  <p className="text-gray-500 text-xs mt-0.5">by @{ind.author}</p>
                </div>
                <div className="flex flex-wrap gap-1 justify-end">
                  {ind.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`px-1.5 py-0.5 text-xs rounded-full border whitespace-nowrap ${
                        tag === "BTC Only"
                          ? "border-orange-500/40 text-orange-300 bg-orange-500/10"
                          : tag === "Any Asset"
                          ? "border-cyan-500/40 text-cyan-300 bg-cyan-500/10"
                          : "border-blue-500/30 text-blue-300/80 bg-blue-500/5"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-gray-400 text-xs leading-relaxed flex-1">
                {ind.description}
              </p>

              <a
                href={ind.scriptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold bg-blue-500/10 border border-blue-500/40 text-blue-300 hover:bg-blue-500/20 hover:text-blue-200 transition-colors"
              >
                Add to chart on TradingView →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
