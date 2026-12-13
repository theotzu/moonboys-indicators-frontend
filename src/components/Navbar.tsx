"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthControl } from "@/components/AuthControl";
import { useAuth } from "@/components/AuthProvider";
import { isAdminEmail } from "@/lib/admin";

const NAV_LINKS = [
  { label: "Desk", href: "/desk" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "News", href: "/news" },
  { label: "Software", href: "/#tools" },
  { label: "Podcast", href: "/#podcast" },
];

function isCurrent(href: string, pathname: string) {
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

// News images start at height 0, and the ticker mounts after paint. A hash
// scroll that runs on the first layout then sits short of Software and Podcast.
// Follow the target until that shift settles, and leave it alone if the
// reader scrolls away.
function useHashAlignment(pathname: string) {
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;

    let cancelled = false;
    let frame = 0;
    let trackedId = id;
    let lastOffset = Number.NaN;
    let lastScroll = window.scrollY;
    let deadline = performance.now() + 4000;

    const tick = () => {
      if (cancelled || performance.now() > deadline) return;

      const currentId = window.location.hash.replace(/^#/, "");
      if (!currentId) return;
      if (currentId !== trackedId) {
        trackedId = currentId;
        lastOffset = Number.NaN;
        lastScroll = window.scrollY;
        deadline = performance.now() + 4000;
      }

      const target = document.getElementById(trackedId);
      if (!target) {
        frame = requestAnimationFrame(tick);
        return;
      }

      const offset = target.offsetTop;
      const layoutMoved = offset !== lastOffset;
      const readerScrolled =
        Number.isFinite(lastOffset) && !layoutMoved && Math.abs(window.scrollY - lastScroll) > 4;
      if (readerScrolled) return;

      const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const delta = target.getBoundingClientRect().top - margin;
      if (Math.abs(delta) > 2) {
        const root = document.documentElement;
        const previous = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";
        window.scrollTo(0, window.scrollY + delta);
        root.style.scrollBehavior = previous;
      }

      lastOffset = target.offsetTop;
      lastScroll = window.scrollY;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [pathname]);
}

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const showAdmin = isAdminEmail(user?.email);
  const [open, setOpen] = useState(false);
  useHashAlignment(pathname);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-line bg-background/85 backdrop-blur-sm">
      <div className="flex items-center justify-between px-4 py-4 sm:px-6">
        {/*
          The mark is the visible home link. The name stays in the DOM for
          screen readers. Sized against the bar's 16px padding so pages can
          reserve pt-[72px] under the fixed header.
        */}
        <Link href="/" className="flex shrink-0 items-center" onClick={() => setOpen(false)}>
          <Image
            src="/moon-boys-mark.png"
            alt=""
            width={256}
            height={256}
            priority
            className="h-10 w-10 rounded-full sm:h-11 sm:w-11"
          />
          <span className="sr-only">Moon Boys</span>
        </Link>

        <div className="hidden items-center gap-4 sm:flex md:gap-6">
          {NAV_LINKS.map((link) => {
            const current = isCurrent(link.href, pathname);
            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`text-sm font-medium transition-colors ${
                  current ? "text-btc" : "text-muted hover:text-btc-hover"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {showAdmin ? (
            <Link
              href="/admin"
              aria-current={isCurrent("/admin", pathname) ? "page" : undefined}
              className={`text-sm font-medium transition-colors ${
                isCurrent("/admin", pathname) ? "text-btc" : "text-muted hover:text-btc-hover"
              }`}
            >
              Admin
            </Link>
          ) : null}
          <AuthControl variant="desktop" />
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-btc/10 hover:text-btc sm:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          {open ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      <div
        id="site-menu"
        className={`${open ? "block" : "hidden"} border-t border-line bg-background/95 backdrop-blur-md sm:hidden`}
      >
        <div className="flex flex-col gap-1 px-3 py-3">
          {NAV_LINKS.map((link) => {
            const current = isCurrent(link.href, pathname);
            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={current ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                  current
                    ? "bg-btc/14 text-btc"
                    : "text-foreground hover:bg-btc/10 hover:text-btc"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {showAdmin ? (
            <Link
              href="/admin"
              aria-current={isCurrent("/admin", pathname) ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                isCurrent("/admin", pathname)
                  ? "bg-btc/14 text-btc"
                  : "text-foreground hover:bg-btc/10 hover:text-btc"
              }`}
            >
              Admin
            </Link>
          ) : null}
          <div className="mt-2 border-t border-line pt-2">
            <AuthControl variant="mobile" onNavigate={() => setOpen(false)} />
          </div>
        </div>
      </div>
    </nav>
  );
}
