import {
  decodeErrorResult,
  decodeFunctionResult,
  encodeFunctionData,
  type Address,
  type Hex,
} from "viem";
import {
  ZERO_G_ADDRESS,
  ZERO_G_CHAIN_ID_HEX,
  ZERO_G_PUBLIC_SUPPLY,
  ZERO_G_RPC,
} from "@/lib/zeroGSyndicate";

export const zeroGAbi = [
  {
    type: "function",
    name: "claim",
    stateMutability: "nonpayable",
    inputs: [{ name: "quantity", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "publicMintOpen",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "bool" }],
  },
  {
    type: "function",
    name: "publicMinted",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "totalSupply",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "maxPerWallet",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "claimedBy",
    stateMutability: "view",
    inputs: [{ name: "wallet", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  { type: "error", name: "PublicMintClosed", inputs: [] },
  { type: "error", name: "ZeroQuantity", inputs: [] },
  { type: "error", name: "WalletLimitExceeded", inputs: [] },
  { type: "error", name: "SoldOut", inputs: [] },
] as const;

const TRANSFER_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export type ZeroGStats = {
  publicMintOpen: boolean;
  publicMinted: number;
  totalSupply: number;
  maxPerWallet: number;
  remaining: number;
};

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

export function getEthereum(): EthereumProvider | null {
  if (typeof window === "undefined") return null;
  const ethereum = (window as Window & { ethereum?: EthereumProvider }).ethereum;
  return ethereum ?? null;
}

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const response = await fetch(ZERO_G_RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!response.ok) throw new Error("Base RPC request failed");
  const payload = (await response.json()) as { result?: T; error?: { message?: string } };
  if (payload.error) throw new Error(payload.error.message || "Base RPC request failed");
  if (payload.result === undefined) throw new Error("Base RPC returned no result");
  return payload.result;
}

async function readContract<T>(functionName: "publicMintOpen" | "publicMinted" | "totalSupply" | "maxPerWallet" | "claimedBy", args?: readonly [Address]): Promise<T> {
  const data = encodeFunctionData({
    abi: zeroGAbi,
    functionName,
    args: args as never,
  });
  const result = await rpc<Hex>("eth_call", [{ to: ZERO_G_ADDRESS, data }, "latest"]);
  return decodeFunctionResult({
    abi: zeroGAbi,
    functionName,
    data: result,
  }) as T;
}

export async function readZeroGStats(): Promise<ZeroGStats> {
  const [publicMintOpen, publicMinted, totalSupply, maxPerWallet] = await Promise.all([
    readContract<boolean>("publicMintOpen"),
    readContract<bigint>("publicMinted"),
    readContract<bigint>("totalSupply"),
    readContract<bigint>("maxPerWallet"),
  ]);
  const minted = Number(publicMinted);
  return {
    publicMintOpen,
    publicMinted: minted,
    totalSupply: Number(totalSupply),
    maxPerWallet: Number(maxPerWallet),
    remaining: Math.max(0, ZERO_G_PUBLIC_SUPPLY - minted),
  };
}

export async function readClaimedBy(wallet: Address): Promise<number> {
  const claimed = await readContract<bigint>("claimedBy", [wallet]);
  return Number(claimed);
}

export function claimCalldata(quantity: number): Hex {
  return encodeFunctionData({
    abi: zeroGAbi,
    functionName: "claim",
    args: [BigInt(quantity)],
  });
}

export function mintErrorMessage(error: unknown): string {
  const code = typeof error === "object" && error && "code" in error ? Number(error.code) : NaN;
  if (code === 4001) return "The wallet request was rejected.";

  const data = findRevertData(error);
  if (data) {
    try {
      const decoded = decodeErrorResult({ abi: zeroGAbi, data });
      if (decoded.errorName === "WalletLimitExceeded") {
        return "This wallet has reached the limit of 2 free mints.";
      }
      if (decoded.errorName === "PublicMintClosed") return "The public mint is closed.";
      if (decoded.errorName === "SoldOut") return "The public supply is sold out.";
      if (decoded.errorName === "ZeroQuantity") return "Choose 1 or 2 to mint.";
    } catch {
      // Fall through to the wallet message.
    }
  }

  const message =
    typeof error === "object" && error && "message" in error && typeof error.message === "string"
      ? error.message
      : "";
  if (/user rejected|rejected the request|denied/i.test(message)) {
    return "The wallet request was rejected.";
  }
  if (/WalletLimitExceeded/i.test(message)) {
    return "This wallet has reached the limit of 2 free mints.";
  }
  if (message) return message;
  return "The mint could not be completed. Try again.";
}

function findRevertData(error: unknown): Hex | null {
  if (!error || typeof error !== "object") return null;
  const record = error as { data?: unknown; error?: unknown; cause?: unknown };
  if (typeof record.data === "string" && record.data.startsWith("0x")) return record.data as Hex;
  if (record.data && typeof record.data === "object" && "data" in record.data) {
    const nested = (record.data as { data?: unknown }).data;
    if (typeof nested === "string" && nested.startsWith("0x")) return nested as Hex;
  }
  return findRevertData(record.error) ?? findRevertData(record.cause);
}

export async function ensureBaseChain(ethereum: EthereumProvider): Promise<void> {
  const chainId = String(await ethereum.request({ method: "eth_chainId" })).toLowerCase();
  if (chainId === ZERO_G_CHAIN_ID_HEX) return;

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: ZERO_G_CHAIN_ID_HEX }],
    });
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? Number(error.code) : NaN;
    if (code !== 4902) throw error;
    await ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: ZERO_G_CHAIN_ID_HEX,
          chainName: "Base",
          nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
          rpcUrls: [ZERO_G_RPC],
          blockExplorerUrls: ["https://basescan.org"],
        },
      ],
    });
  }
}

export async function waitForReceipt(hash: Hex): Promise<{
  status: "success" | "reverted";
  tokenIds: number[];
}> {
  for (let attempt = 0; attempt < 40; attempt++) {
    const receipt = await rpc<{
      status?: string;
      logs?: { address?: string; topics?: string[] }[];
    } | null>("eth_getTransactionReceipt", [hash]);
    if (receipt) {
      const tokenIds = (receipt.logs ?? [])
        .filter(
          (log) =>
            log.address?.toLowerCase() === ZERO_G_ADDRESS &&
            log.topics?.[0]?.toLowerCase() === TRANSFER_TOPIC &&
            log.topics[3],
        )
        .map((log) => Number.parseInt(log.topics![3], 16));
      return {
        status: receipt.status === "0x1" ? "success" : "reverted",
        tokenIds,
      };
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  throw new Error("The transaction is still pending. Check BaseScan for the latest status.");
}
