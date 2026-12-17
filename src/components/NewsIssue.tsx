import Link from "next/link";
import { DiscordCopyControls } from "@/components/CopyForDiscordButton";
import { EditionThumbnail } from "@/components/EditionThumbnail";
import { TweetImage } from "@/components/TweetImage";
import { relatedToolFor } from "@/lib/relatedTool";
import {
  editionLabelFor,
  formatNewsDate,
  newsItemTopic,
  stripLeadingEmoji,
  type NewsIssue,
  type NewsItem,
  type NewsTopic,
} from "@/lib/newsPresent";

const TOPIC_STYLES: Record<NewsTopic, string> = {
  Crypto: "border-btc/40 bg-btc/10 text-btc",
  Macro: "border-line-strong bg-control text-muted",
  AI: "border-btc/25 bg-control-hover text-foreground",
  Markets: "border-line-strong bg-elevated text-foreground",
  Security: "border-rose-400/35 bg-rose-500/10 text-rose-300",
};

export function EditionLabel({ label }: { label?: string }) {
  if (!label) return null;
  return (
    <span className="rounded-full border border-btc/40 bg-btc/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-btc">
      {label}
    </span>
  );
}

function ExternalLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

function AccountAvatar({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={36}
      height={36}
      loading="lazy"
      referrerPolicy="no-referrer"
      className="mt-0.5 h-9 w-9 shrink-0 rounded-full object-cover"
    />
  );
}

function TopicBadge({ topic }: { topic: NewsTopic }) {
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${TOPIC_STYLES[topic]}`}
    >
      {topic}
    </span>
  );
}

export function NewsItemCard({
  item,
  titleAs: Title = "h3",
}: {
  item: NewsItem;
  titleAs?: "h3" | "h4";
}) {
  const badge = item.authorHandle || item.source;
  const headline = stripLeadingEmoji(item.headline);

  return (
    <li className="mb-4 inline-block w-full break-inside-avoid overflow-hidden rounded-xl border border-line bg-surface align-top">
      {item.image ? <TweetImage src={item.image} href={item.url} alt={headline} /> : null}
      <div className="flex min-w-0 gap-3 p-4">
        {item.avatar ? <AccountAvatar src={item.avatar} /> : null}
        <div className="min-w-0 flex-1">
          <p className="mb-1.5 flex flex-wrap items-center gap-2">
            <TopicBadge topic={newsItemTopic(item)} />
            {badge ? (
              item.url ? (
                <ExternalLink
                  href={item.url}
                  className="rounded-full border border-line bg-control px-2.5 py-0.5 text-[11px] font-semibold text-muted transition-colors hover:border-btc/25 hover:text-btc"
                >
                  {badge}
                </ExternalLink>
              ) : (
                <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                  {badge}
                </span>
              )
            ) : null}
          </p>
          <Title className="text-sm font-semibold leading-snug text-foreground">
            {item.url ? (
              <ExternalLink href={item.url} className="transition-colors hover:text-btc-hover">
                {headline}
              </ExternalLink>
            ) : (
              headline
            )}
          </Title>
          {item.body ? <p className="mt-1 text-xs leading-relaxed text-muted">{item.body}</p> : null}
          {item.links?.length ? (
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              {item.links.map((link) => (
                <ExternalLink
                  key={`${link.label}-${link.url}`}
                  href={link.url}
                  className="text-xs font-medium text-btc transition-colors hover:text-btc-hover"
                >
                  {link.label}
                </ExternalLink>
              ))}
            </p>
          ) : null}
          <RelatedToolLink item={item} />
        </div>
      </div>
    </li>
  );
}

function RelatedToolLink({ item }: { item: NewsItem }) {
  const tool = relatedToolFor(item);
  if (!tool) return null;
  return (
    <p className="mt-2">
      <Link
        href={tool.href}
        className="text-[11px] font-medium text-faint transition-colors hover:text-btc"
      >
        {tool.label}
      </Link>
    </p>
  );
}

export function NewsIssueView({
  issue,
  heading = "h2",
  showDate = true,
  thumbnailPriority = false,
}: {
  issue: NewsIssue;
  heading?: "h1" | "h2" | "h3";
  showDate?: boolean;
  thumbnailPriority?: boolean;
}) {
  const Title = heading;
  const label = editionLabelFor(issue);
  const title = stripLeadingEmoji(issue.title);

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-surface">
      <EditionThumbnail
        issue={issue}
        priority={thumbnailPriority || heading === "h1"}
        href={showDate ? undefined : `/news/${issue.date}`}
      />
      <div className="p-5 sm:p-7">
        {showDate ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex min-w-0 flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-btc">
              <time dateTime={issue.date}>{formatNewsDate(issue.date)}</time>
              <EditionLabel label={label} />
            </p>
            <DiscordCopyControls issue={issue} />
          </div>
        ) : null}
        <Title className={`${showDate ? "mt-2" : ""} text-2xl font-bold tracking-tight text-foreground md:text-3xl`}>
          {title}
        </Title>
        {issue.summary ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{issue.summary}</p>
        ) : null}
        {issue.items.length > 0 ? (
          <ul className="mt-6">
            {issue.items.map((item, index) => (
              <NewsItemCard
                key={`${item.headline}-${index}`}
                item={item}
                titleAs={heading === "h3" ? "h4" : "h3"}
              />
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
