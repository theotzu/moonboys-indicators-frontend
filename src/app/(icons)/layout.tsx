import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Geist, Inter } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "../globals.css";
import "./icons.css";

const barlow = Barlow_Condensed({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-barlow",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const title = "Folder Emoji Icon Pack: Free Download for Windows";
const description =
  "43 custom 3D emoji folder icons for Windows 10 and 11. Free download with auto-apply and one-command undo scripts.";
const socialDescription =
  "43 custom 3D emoji folder icons for Windows 10 and 11. Free download, no sign-up.";
const pageUrl = "https://www.moonboyspod.com/icons";
const imageUrl = "https://www.moonboyspod.com/icons/og-image.png";
const imageAlt =
  "Folder Emoji Icon Pack: grid of 43 custom 3D emoji folder icons";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.moonboyspod.com"),
  title,
  description,
  alternates: {
    canonical: pageUrl,
  },
  icons: {
    icon: [
      { url: "/icons/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png" }],
  },
  openGraph: {
    type: "website",
    title,
    description: socialDescription,
    url: pageUrl,
    siteName: "Folder Emoji Icon Pack",
    images: [
      {
        url: imageUrl,
        width: 1200,
        height: 630,
        alt: imageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: socialDescription,
    images: [imageUrl],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0e1a",
  width: "device-width",
  initialScale: 1,
};

export default function IconsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-CA" className={`${barlow.variable} ${inter.variable} ${geistSans.variable}`}>
      <body>
        <div className="site-nav">
          <Navbar />
        </div>
        {children}
      </body>
    </html>
  );
}
