/**
 * The indicators, as data.
 *
 * Lifted out of IndicatorChart when the home page stopped carrying the full
 * section (2026-09-05). Two places now need to know what the indicators ARE —
 * the cards on /free-stuff and the teaser on the home page — and a list that
 * lives inside one component cannot be read by the other without importing a
 * component to get at its constants.
 */
/**
 * INDICATOR IMAGES
 * Drop screenshots into /public/indicators/ with these exact filenames:
 *   moon-boys-line.png
 *
 * Recommended: screenshot the chart preview from each TradingView script page.
 * Ideal size: 800×450px (16:9). PNG or JPG both work.
 */
export const INDICATORS = [
  {
    id: "moon-boys-line",
    label: "Moon Boys Line",
    description:
      "44 / 125 / 200-day SMAs with a colour-coded band. Gold = bullish, blue = risk-off, gray = neutral. Works on any asset — great for reading macro trend regime at a glance.",
    scriptUrl: "https://www.tradingview.com/script/5xZSUQ3b-MoonBoys-Line/",
    author: "theotzu",
    tags: ["Trend", "SMA", "Any Asset"],
    image: "/indicators/moon-boys-line.png",
  },
];

export type Indicator = (typeof INDICATORS)[number];
