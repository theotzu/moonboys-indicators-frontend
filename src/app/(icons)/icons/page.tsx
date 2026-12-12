import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { CopyPromptButton } from "../copy-prompt-button";
import { IconPackActions } from "../share-link-button";

const AI_SETUP_PROMPT = fs
  .readFileSync(path.join(process.cwd(), "src/app/(icons)/ai-setup-prompt.txt"), "utf8")
  .trim();

/** Order matches the pack: media, files, work, then everyday folders. */
const FOLDER_ICONS = [
  { file: "videos", label: "Videos" },
  { file: "video-projects", label: "Video projects" },
  { file: "shorts", label: "Shorts" },
  { file: "thumbnails", label: "Thumbnails" },
  { file: "vods", label: "VODs" },
  { file: "streaming", label: "Streaming" },
  { file: "audio", label: "Audio" },
  { file: "music", label: "Music" },
  { file: "samples", label: "Samples" },
  { file: "song-projects", label: "Song projects" },
  { file: "mixes", label: "Mixes" },
  { file: "dj-sets", label: "DJ sets" },
  { file: "stems", label: "Stems" },
  { file: "podcasts", label: "Podcasts" },
  { file: "voiceover", label: "Voiceover" },
  { file: "live-shows", label: "Live shows" },
  { file: "photos", label: "Photos" },
  { file: "images", label: "Images" },
  { file: "screenshots", label: "Screenshots" },
  { file: "documents", label: "Documents" },
  { file: "downloads", label: "Downloads" },
  { file: "desktop", label: "Desktop" },
  { file: "archive", label: "Archive" },
  { file: "backups", label: "Backups" },
  { file: "projects", label: "Projects" },
  { file: "files", label: "Files" },
  { file: "dev", label: "Dev" },
  { file: "web", label: "Web" },
  { file: "tools", label: "Tools" },
  { file: "games", label: "Games" },
  { file: "templates", label: "Templates" },
  { file: "assets", label: "Assets" },
  { file: "brands", label: "Brands" },
  { file: "design", label: "Design" },
  { file: "fonts", label: "Fonts" },
  { file: "ebooks", label: "Ebooks" },
  { file: "manuals", label: "Manuals" },
  { file: "tutorials", label: "Tutorials" },
  { file: "school", label: "School" },
  { file: "ideas", label: "Ideas" },
  { file: "notes", label: "Notes" },
  { file: "work", label: "Work" },
  { file: "finance", label: "Finance" },
  { file: "accounts", label: "Accounts" },
  { file: "clients", label: "Clients" },
  { file: "invoices", label: "Invoices" },
  { file: "contracts", label: "Contracts" },
  { file: "merch", label: "Merch" },
  { file: "crypto", label: "Crypto" },
  { file: "marketing", label: "Marketing" },
  { file: "email", label: "Email" },
  { file: "analytics", label: "Analytics" },
  { file: "ai", label: "AI" },
  { file: "schedule", label: "Schedule" },
  { file: "personal", label: "Personal" },
  { file: "family", label: "Family" },
  { file: "travel", label: "Travel" },
  { file: "events", label: "Events" },
  { file: "recipes", label: "Recipes" },
  { file: "temp", label: "Temp" },
] as const;

const previewDir = path.join(process.cwd(), "public/icons/preview");
const previewFiles = new Set(
  fs
    .readdirSync(previewDir)
    .filter((name) => name.endsWith(".png"))
    .map((name) => name.slice(0, -".png".length)),
);
const missingPreviews = FOLDER_ICONS.filter((icon) => !previewFiles.has(icon.file)).map(
  (icon) => icon.file,
);
if (FOLDER_ICONS.length !== 60 || previewFiles.size !== 60 || missingPreviews.length > 0) {
  throw new Error(
    `Folder icon previews must be exactly the 60 pack icons. Missing: ${missingPreviews.join(", ") || "none"}. On disk: ${previewFiles.size}.`,
  );
}

const EMAIL_LINK =
  "mailto:?subject=Folder%20Emoji%20Icon%20Pack%20(Windows)&body=Download%20the%20free%2060-icon%20Windows%20Folder%20Emoji%20pack%20on%20your%20PC%3A%20https%3A%2F%2Fwww.moonboyspod.com%2Ficons";

export default function IconsPage() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <p className="home-link">
        <Link href="/">← Moon Boys</Link>
      </p>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="pill">Free download</p>
            <h1 id="hero-title">
              Folder Emoji
              <br />
              <span className="accent">Icon Pack</span>
            </h1>
            <p className="subtitle">
              60 MIT-licensed Microsoft Fluent Emoji 3D folder icons for Windows — free download
            </p>

            <div className="cta">
              <div className="cta-actions">
                <a
                  className="btn"
                  href="/icons/folder-emoji-icon-pack.zip"
                  download="folder-emoji-icon-pack.zip"
                >
                  <svg
                    aria-hidden="true"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3v12" />
                    <path d="m6 10 6 6 6-6" />
                    <path d="M4 21h16" />
                  </svg>
                  Download free (.zip)
                </a>
                <IconPackActions />
              </div>
              <p className="phone-hint">
                <span className="phone-label">On your phone?</span>
                Windows folder icons install on a PC. Bookmark this page,{" "}
                <a href={EMAIL_LINK}>email yourself the link</a>, or copy it to
                open when you&apos;re back at your computer.
              </p>
              <p className="meta">v1.1 · 6.3 MB · Windows 10 & 11 · .ico (16–256 px)</p>
              <p className="meta small">No sign-up or email required.</p>
            </div>

            <ul className="features">
              <li>60 Microsoft Fluent Emoji .ico files (16–256 px), MIT licensed</li>
              <li>Auto-apply and one-command undo scripts</li>
              <li>Paste-ready setup instructions for AI assistants</li>
              <li>Free for personal use</li>
            </ul>
          </div>

          <figure className="hero-art">
            <figcaption className="grid-caption">All 60 icons</figcaption>
            <ul className="icon-grid">
              {FOLDER_ICONS.map((icon, index) => (
                <li key={icon.file}>
                  <img
                    src={`/icons/preview/${icon.file}.png`}
                    width={256}
                    height={256}
                    alt={`${icon.label} folder icon`}
                    loading={index < 15 ? "eager" : "lazy"}
                    decoding="async"
                    fetchPriority={index < 8 ? "high" : "auto"}
                  />
                  <span aria-hidden="true">{icon.label}</span>
                </li>
              ))}
            </ul>
          </figure>
        </section>

        <section className="how" aria-labelledby="how-title">
          <p className="pill">How it works</p>
          <h2 id="how-title">
            How to <span className="accent">use it</span>
          </h2>
          <ol className="steps">
            <li className="step">
              <span className="num" aria-hidden="true">
                1
              </span>
              <div>
                <h3>Unzip the pack</h3>
                <p>
                  Unzip <code>folder-emoji-icon-pack.zip</code>. On Windows,
                  right-click the <code>.zip</code>, choose <strong>Properties</strong>,
                  tick <strong>Unblock</strong>, then extract it.
                </p>
              </div>
            </li>
            <li className="step">
              <span className="num" aria-hidden="true">
                2
              </span>
              <div>
                <h3>Apply the icons</h3>
                <p>
                  Copy the setup prompt on this page into Grok, Claude, or
                  Codex, or run <code>scripts/apply-icons.ps1</code> directly in
                  PowerShell. The script matches folder names to icons and can
                  show a preview before changing anything.
                </p>
              </div>
            </li>
            <li className="step">
              <span className="num" aria-hidden="true">
                3
              </span>
              <div>
                <h3>Undo anytime</h3>
                <p>
                  Revert every change with one command:{" "}
                  <code>scripts/revert-icons.ps1</code>. Folders that already
                  had their own icon get it back.
                </p>
              </div>
            </li>
          </ol>
        </section>

        <aside className="bonus" aria-labelledby="bonus-title">
          <h2 id="bonus-title">Your logos, as folder icons</h2>
          <p>
            The zip also includes a Windows converter,{" "}
            <code>scripts/make-brand-icons.ps1</code>, and a guide in{" "}
            <code>AI-INSTRUCTIONS.md</code>. It turns your own brand or client
            logos into rounded-square multi-size <code>.ico</code> folder icons.
            Logo files are only read, never changed.
          </p>
        </aside>

        <section className="prompt-section" aria-labelledby="prompt-title">
          <p className="pill">For your AI assistant</p>
          <h2 id="prompt-title">
            Setup <span className="accent">prompt</span>
          </h2>
          <div className="prompt">
            <div className="prompt-head">
              <p>
                Copy this prompt and paste it into Grok, Claude, or Codex on
                your Windows PC. It asks before changing any folder.
              </p>
              <CopyPromptButton prompt={AI_SETUP_PROMPT} />
            </div>
            <pre className="prompt-code">
              <code>{AI_SETUP_PROMPT}</code>
            </pre>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>Folder Emoji Icon Pack · Free for personal use.</p>
        <p>Emoji artwork from Microsoft Fluent Emoji, used under the MIT licence.</p>
      </footer>
    </>
  );
}
