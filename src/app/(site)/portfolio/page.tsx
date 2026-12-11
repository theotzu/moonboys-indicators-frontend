import type { Metadata } from "next";

const title = "Moon Boys Portfolio";
const description =
  "Live crypto, stock, and on-chain portfolio tracker with USD/CAD support. Holdings stay in your browser.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/portfolio" },
  openGraph: {
    title: "Moon Boys Portfolio — Moon Boys",
    description,
    url: "/portfolio",
  },
  twitter: {
    title: "Moon Boys Portfolio — Moon Boys",
    description,
  },
};

export default function PortfolioPage() {
  return (
    <div className="flex h-[calc(100dvh-72px)] flex-col overflow-hidden bg-[#0a0e1a]">
      <div className="flex h-8 shrink-0 items-center justify-between gap-3 border-b border-blue-500/15 px-4 sm:px-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gray-500">
          Moon Boys Portfolio
        </p>
        <a
          href="https://moon-boys-portfolio.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-cyan-300/90 transition-colors hover:text-cyan-200"
        >
          Open in new tab
        </a>
      </div>
      <iframe
        title="Moon Boys Portfolio"
        src="https://moon-boys-portfolio.vercel.app"
        className="h-[calc(100vh-4rem)] w-full min-h-0 flex-1 border-0 bg-[#0a0e1a]"
      />
    </div>
  );
}
