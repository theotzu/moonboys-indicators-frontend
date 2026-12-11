import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/tools",
        destination: "/#tools",
        permanent: true,
      },
      {
        source: "/free-stuff",
        destination: "/#tools",
        permanent: true,
      },
      {
        source: "/analytics",
        destination: "/#tools",
        permanent: true,
      },
      {
        source: "/subscribe",
        destination: "/",
        permanent: true,
      },
      {
        source: "/news/:date(\\d{4}-\\d{2}-\\d{2})",
        destination: "/#news",
        permanent: true,
      },
    ];
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
        search: "",
      },
    ],
  },
  // The Folder Emoji Icon Pack zip is a direct download. This header makes
  // browsers save the file instead of trying to display it.
  async headers() {
    return [
      {
        source: "/icons/folder-emoji-icon-pack.zip",
        headers: [
          {
            key: "Content-Disposition",
            value: 'attachment; filename="folder-emoji-icon-pack.zip"',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
