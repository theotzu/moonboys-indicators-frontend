export const ZERO_G_PATH = "/zero-g-syndicate";
export const ZERO_G_SOURCE = "zero-g-syndicate";
export const ZERO_G_STORAGE_KEY = "mb_notified_zero_g_syndicate";

export const ZERO_G_TITLE = "Zero G Syndicate — 444 Free Mint on Base | Moon Boys";
export const ZERO_G_DESCRIPTION =
  "Moon Boys' pixel-born brotherhood of outcasts, remastered on a unified 64×64 grid and expanded to 444 on Base. 84 OG holders are airdropped their token IDs. 360 free claims open at launch.";

export type ZeroGTier = "OG Genesis" | "Expansion";

export type ZeroGPiece = {
  id: string;
  token: string;
  name: string;
  tier: ZeroGTier;
  note?: string;
  src: string;
  alt: string;
};

export const ZERO_G_PREVIEWS: readonly ZeroGPiece[] = [
  {
    id: "0030",
    token: "#0030",
    name: "THE FOUNDER",
    tier: "OG Genesis",
    note: "1/1",
    src: "/nft/zero-g/0030.png",
    alt: "Zero G Syndicate #0030, THE FOUNDER, a remastered pixel-art portrait",
  },
  {
    id: "0004",
    token: "#0004",
    name: "Gold Skeleton",
    tier: "OG Genesis",
    src: "/nft/zero-g/0004.png",
    alt: "Zero G Syndicate #0004, Gold Skeleton, a remastered pixel-art portrait",
  },
  {
    id: "0001",
    token: "#0001",
    name: "Cyborg",
    tier: "OG Genesis",
    src: "/nft/zero-g/0001.png",
    alt: "Zero G Syndicate #0001, Cyborg, a remastered pixel-art portrait",
  },
  {
    id: "0006",
    token: "#0006",
    name: "Alien Pilot",
    tier: "OG Genesis",
    src: "/nft/zero-g/0006.png",
    alt: "Zero G Syndicate #0006, Alien Pilot, a remastered pixel-art portrait",
  },
  {
    id: "0050",
    token: "#0050",
    name: "Gold Visor",
    tier: "OG Genesis",
    src: "/nft/zero-g/0050.png",
    alt: "Zero G Syndicate #0050, Gold Visor, a remastered pixel-art portrait",
  },
  {
    id: "0085",
    token: "#0085",
    name: "Crowned Robot",
    tier: "Expansion",
    src: "/nft/zero-g/0085.png",
    alt: "Zero G Syndicate #0085, Crowned Robot, a remastered pixel-art portrait",
  },
  {
    id: "0087",
    token: "#0087",
    name: "Skeleton Fedora",
    tier: "Expansion",
    src: "/nft/zero-g/0087.png",
    alt: "Zero G Syndicate #0087, Skeleton Fedora, a remastered pixel-art portrait",
  },
  {
    id: "0088",
    token: "#0088",
    name: "Tactical 3D Alien",
    tier: "Expansion",
    src: "/nft/zero-g/0088.png",
    alt: "Zero G Syndicate #0088, Tactical 3D Alien, a remastered pixel-art portrait",
  },
];

export const ZERO_G_FOUNDER = ZERO_G_PREVIEWS[0];
