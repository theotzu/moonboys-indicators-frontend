export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  // iPadOS reports itself as a Mac, so touch support tells the two apart.
  return (
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  );
}

/** Links that reopen a page inside a wallet app's own browser, where a wallet is available. */
export function walletAppLinks(origin: string, pathname: string) {
  const page = `${origin}${pathname}`;
  return {
    page,
    metaMask: `https://link.metamask.io/dapp/${page.replace(/^https?:\/\//, "")}`,
    coinbase: `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(page)}`,
  };
}
