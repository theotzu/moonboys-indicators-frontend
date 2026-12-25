export const ZERO_G_PATH = "/zero-g-syndicate";

export const ZERO_G_TITLE = "Zero G Syndicate — Free Mint on Base | Moon Boys";
export const ZERO_G_DESCRIPTION =
  "Zero G Syndicate is live on Base: 444 pieces, traits matched to the artwork, a 100% free mint, and 0% royalty. Public claims #85–#444 are 0 ETH, up to 2 per wallet.";

export const ZERO_G_ADDRESS = "0xbecba4e6afa39c41fc06f2ec2479c82e31e80429" as const;
export const ZERO_G_CHAIN_ID = 8453;
export const ZERO_G_CHAIN_ID_HEX = "0x2105";
export const ZERO_G_RPC = "https://mainnet.base.org";
export const ZERO_G_BASESCAN = `https://basescan.org/address/${ZERO_G_ADDRESS}`;
export const ZERO_G_OPENSEA = `https://opensea.io/assets/base/${ZERO_G_ADDRESS}`;
export const ZERO_G_OPENSEA_COLLECTION =
  "https://opensea.io/collection/zero-g-syndicate-536673868";
export const ZERO_G_X_URL = "https://x.com/zerogsyndicate";

export const ZERO_G_MAX_SUPPLY = 444;
export const ZERO_G_OG_SUPPLY = 84;
export const ZERO_G_PUBLIC_SUPPLY = 360;
export const ZERO_G_MAX_PER_WALLET = 2;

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

export function zeroGTokenBaseScan(tokenId: number): string {
  return `https://basescan.org/token/${ZERO_G_ADDRESS}?a=${tokenId}`;
}

export function zeroGTokenOpenSea(tokenId: number): string {
  return `${ZERO_G_OPENSEA}/${tokenId}`;
}

export function zeroGTxUrl(hash: string): string {
  return `https://basescan.org/tx/${hash}`;
}
