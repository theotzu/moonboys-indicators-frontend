import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Geist, Inter } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import { JsonLd } from "@/components/JsonLd";
import { Navbar } from "@/components/Navbar";
import { siteGraphLd } from "@/lib/schema";
import { pageMetadata, SITE_URL } from "@/lib/seo";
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
  "60 MIT-licensed Microsoft Fluent Emoji 3D folder icons for Windows 10 and 11. Free download with auto-apply and one-command undo scripts.";
const imageAlt = "Folder Emoji Icon Pack: grid of 60 Microsoft Fluent Emoji 3D folder icons";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata({
    title,
    description,
    path: "/icons",
    image: "/icons/og-image.png",
    imageAlt,
    imageWidth: 1200,
    imageHeight: 630,
  }),
  icons: {
    icon: [
      { url: "/icons/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#07080a",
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
        <AuthProvider>
          <JsonLd data={siteGraphLd()} />
          <div className="site-nav">
            <Navbar />
          </div>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
