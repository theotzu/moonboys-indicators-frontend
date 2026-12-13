"use client";

import { useEffect, useRef } from "react";

/** Lightweight ticker tape for the top of the page */
export function TradingViewTicker() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbols: [
        { proName: "COINBASE:BTCUSD",   title: "BTC" },
        { proName: "COINBASE:ETHUSD",   title: "ETH" },
        { proName: "BINANCE:BNBUSDT",   title: "BNB" },
        { proName: "COINBASE:SOLUSD",   title: "SOL" },
        { proName: "BINANCE:XRPUSDT",   title: "XRP" },
        { proName: "COINBASE:DOGEUSD",  title: "DOGE" },
        { proName: "COINBASE:ADAUSD",   title: "ADA" },
        { proName: "COINBASE:AVAXUSD",  title: "AVAX" },
        { proName: "COINBASE:XLMUSD",   title: "XLM" },
        { proName: "BINANCE:TRXUSDT",   title: "TRX" },
      ],
      showSymbolLogo: true,
      // Transparent lets the iframe canvas show through. iOS Safari (and any
      // WebKit browser in Light Mode) paints that canvas white and ignores the
      // page color-scheme, so the tape must use TradingView's own dark surface.
      isTransparent: false,
      displayMode: "compact",
      colorTheme: "dark",
      locale: "en",
    });

    containerRef.current.appendChild(script);

    const node = containerRef.current;
    // The embed script injects a cross-origin iframe under this node. Stamp a
    // dark color-scheme on it so WebKit does not flash a light canvas.
    const observer = new MutationObserver(() => {
      node.querySelectorAll("iframe").forEach((frame) => {
        frame.style.colorScheme = "dark";
        frame.style.backgroundColor = "#000000";
      });
    });
    observer.observe(node, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      if (node) node.innerHTML = "";
    };
  }, []);

  return (
    <div
      className="tradingview-widget-container w-full overflow-hidden bg-black"
      style={{ colorScheme: "dark", backgroundColor: "#000000" }}
    >
      <div ref={containerRef} className="tradingview-widget-container__widget" />
    </div>
  );
}
