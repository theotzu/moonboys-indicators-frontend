import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "../globals.css";
import { Web3Providers } from "@/components/Web3Providers";
import { Navbar } from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const description =
  "Crypto market intelligence and trading software from Moon Boys. Live macro liquidity, spot ETF flows, and the desk, indicator, and tools we ship.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.moonboyspod.com"),
  title: {
    default: "Moon Boys Analytics | Crypto Market Intelligence",
    template: "%s — Moon Boys Analytics",
  },
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Moon Boys Analytics | Crypto Market Intelligence",
    description,
    type: "website",
    url: "https://www.moonboyspod.com",
    siteName: "Moon Boys Analytics",
  },
  twitter: {
    card: "summary_large_image",
    title: "Moon Boys Analytics | Crypto Market Intelligence",
    description,
    creator: "@moonboyspodcast",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#0a0e1a] text-white">
        <Web3Providers>
          <Navbar />
          <main className="flex-1 pt-[72px]">{children}</main>
        </Web3Providers>
      </body>
    </html>
  );
}
