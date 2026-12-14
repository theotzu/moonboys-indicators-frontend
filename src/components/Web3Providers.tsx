"use client";

import "@rainbow-me/rainbowkit/styles.css";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { wagmiConfig } from "@/lib/wagmi";
import { useState } from "react";
import type { Chain } from "viem";

function moonboysWalletTheme() {
  const theme = darkTheme({
    accentColor: "#f7931a",
    accentColorForeground: "#000000",
    borderRadius: "medium",
    overlayBlur: "small",
  });
  const colors = theme.colors;
  colors.accentColor = "#f7931a";
  colors.accentColorForeground = "#000000";
  colors.modalBackground = "#0a0a0a";
  colors.modalBorder = "#262626";
  colors.modalText = "#f5f5f5";
  colors.modalTextSecondary = "#a3a3a3";
  colors.modalTextDim = "#737373";
  colors.modalBackdrop = "rgba(0, 0, 0, 0.72)";
  colors.connectButtonBackground = "#141414";
  colors.connectButtonText = "#f5f5f5";
  colors.closeButton = "#a3a3a3";
  colors.closeButtonBackground = "#1a1a1a";
  colors.menuItemBackground = "rgba(247, 147, 26, 0.14)";
  colors.generalBorder = "#262626";
  colors.generalBorderDim = "#222222";
  colors.actionButtonBorder = "#262626";
  colors.actionButtonBorderMobile = "#262626";
  colors.actionButtonSecondaryBackground = "#1a1a1a";
  colors.profileAction = "#141414";
  colors.profileActionHover = "#1a1a1a";
  colors.profileForeground = "#0f0f0f";
  colors.selectedOptionBorder = "rgba(247, 147, 26, 0.45)";
  colors.downloadBottomCardBackground = "#0a0a0a";
  colors.downloadTopCardBackground = "#141414";
  return theme;
}

const walletTheme = moonboysWalletTheme();

export function Web3Providers({
  children,
  initialChain,
}: {
  children: React.ReactNode;
  initialChain?: Chain;
}) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={walletTheme} initialChain={initialChain}>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
