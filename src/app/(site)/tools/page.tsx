import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SoftwareCatalogue } from "@/components/SoftwareCatalogue";

const title = "Tools";
const description =
  "Free software for streamers, content creators, traders, and analysts.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "Tools — Moon Boys",
    description,
    url: "/tools",
  },
  twitter: {
    title: "Tools — Moon Boys",
    description,
  },
};

export default function ToolsPage() {
  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-6">
        <div className="mb-10 max-w-2xl">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Tools</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-400 md:text-base">
            {description}
          </p>
        </div>

        <SoftwareCatalogue heading="h2" />

        <div className="mt-16 text-center">
          <Link href="/" className="text-sm text-gray-500 transition-colors hover:text-gray-300">
            ← Home
          </Link>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
