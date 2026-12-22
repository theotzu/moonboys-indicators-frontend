import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/socials";

const FOOTER_LINKS = [
  { label: "Desk", href: "/desk" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Icons", href: "/icons" },
  { label: "News", href: "/news" },
  { label: "Zero G", href: "/zero-g-syndicate" },
  { label: "Mint", href: "/mint" },
  { label: "Privacy", href: "/privacy" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line px-6 py-10 mt-12">
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-6">
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted transition-colors hover:text-btc"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap justify-center gap-2">
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className="flex items-center justify-center w-10 h-10 rounded-full text-muted hover:text-btc-hover hover:bg-btc/10 transition-colors text-base"
            >
              {s.svgPath ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="14"
                  height="14"
                  aria-hidden="true"
                >
                  <path d={s.svgPath} />
                </svg>
              ) : (
                <i className={s.icon} aria-hidden="true"></i>
              )}
            </a>
          ))}
        </div>

        <p className="text-faint text-xs text-center">
          © {new Date().getFullYear()} Moon Boys. Not financial advice.
        </p>
      </div>
    </footer>
  );
}
