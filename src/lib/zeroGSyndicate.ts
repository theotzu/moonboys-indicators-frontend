export const ZERO_G_PATH = "/zero-g-syndicate";
export const ZERO_G_MINT_PATH = "/mint";

export const ZERO_G_TITLE = "Zero G Syndicate — Sold Out on Base | Moon Boys";
export const ZERO_G_DESCRIPTION =
  "Zero G Syndicate is sold out on Base: 444 / 444, traits matched to the artwork, and 0% royalty. The free mint is closed. View the collection on OpenSea.";

export const ZERO_G_ADDRESS = "0xbecba4e6afa39c41fc06f2ec2479c82e31e80429" as const;
export const ZERO_G_BASESCAN = `https://basescan.org/address/${ZERO_G_ADDRESS}`;
export const ZERO_G_OPENSEA_COLLECTION =
  "https://opensea.io/collection/zero-g-syndicate-536673868";
export const ZERO_G_X_URL = "https://x.com/zerogsyndicate";

export const ZERO_G_MAX_SUPPLY = 444;

export type ZeroGTier = "OG Genesis" | "Base Expansion";

export type ZeroGPiece = {
  id: string;
  tokenId: number;
  token: string;
  name: string;
  tier: ZeroGTier;
  note?: string;
  src: string;
  alt: string;
};

function piece(
  tokenId: number,
  name: string,
  tier: ZeroGTier,
  note?: string,
): ZeroGPiece {
  const token = `#${tokenId}`;
  return {
    id: String(tokenId),
    tokenId,
    token,
    name,
    tier,
    note,
    src: `/nft/zero-g/v2/${tokenId}.png`,
    alt: `Zero G Syndicate ${token}, ${name}`,
  };
}

export const ZERO_G_PREVIEWS: readonly ZeroGPiece[] = [
  piece(30, "THE FOUNDER", "OG Genesis", "1/1"),
  piece(1, "Cyborg", "OG Genesis"),
  piece(5, "Red Cap", "OG Genesis"),
  piece(12, "3D Glasses", "OG Genesis"),
  piece(22, "Crown", "OG Genesis"),
  piece(42, "Skeleton", "OG Genesis"),
  piece(85, "Green Alien", "Base Expansion"),
  piece(444, "Orange Hood", "Base Expansion"),
];

export const ZERO_G_FOUNDER = ZERO_G_PREVIEWS[0];
