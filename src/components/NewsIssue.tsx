import Link from "next/link";
import { CopyForDiscordButton } from "@/components/CopyForDiscordButton";
import { TweetImage } from "@/components/TweetImage";
import { relatedToolFor } from "@/lib/relatedTool";
import {
  discordBrief,
  editionLabelFor,
  formatNewsDate,
  newsItemTopic,
  stripLeadingEmoji,
  type NewsIssue,
  type NewsItem,
  type NewsTopic,
} from "@/lib/newsPresent";

const TOPIC_STYLES: Record<NewsTopic, string> = {
  Crypto: "border-amber-300/25 bg-amber-400/10 text-amber-100/90",
  Macro: "border-sky-300/25 bg-sky-400/10 text-sky-100/90",
  AI: "border-violet-300/25 bg-violet-400/10 text-violet-100/90",
  Markets: "border-emerald-300/25 bg-emerald-400/10 text-emerald-100/90",
  Security: "border-rose-300/25 bg-rose-400/10 text-rose-100/90",
};

export function EditionLabel({ label }: { label?: string }) {
  if (!label) return null;
  return (
    <span className="rounded-full border border-cyan-300/40 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-100">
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
    <li className="mb-4 inline-block w-full break-inside-avoid overflow-hidden rounded-xl border border-blue-500/25 bg-[#070b16]/80 align-top">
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
                  className="rounded-full border border-cyan-300/35 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-100 transition-colors hover:border-cyan-200/70 hover:text-white"
                >
                  {badge}
                </ExternalLink>
              ) : (
                <span className="rounded-full border border-blue-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-gray-400">
                  {badge}
                </span>
              )
            ) : null}
          </p>
          <Title className="text-sm font-semibold leading-snug text-white">
            {item.url ? (
              <ExternalLink href={item.url} className="transition-colors hover:text-cyan-200">
                {headline}
              </ExternalLink>
            ) : (
              headline
            )}
          </Title>
          {item.body ? <p className="mt-1 text-xs leading-relaxed text-gray-400">{item.body}</p> : null}
          {item.links?.length ? (
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              {item.links.map((link) => (
                <ExternalLink
                  key={`${link.label}-${link.url}`}
                  href={link.url}
                  className="text-xs font-medium text-cyan-300/90 transition-colors hover:text-cyan-200"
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
        className="text-[11px] font-medium text-gray-500 transition-colors hover:text-cyan-300"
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
}: {
  issue: NewsIssue;
  heading?: "h1" | "h2" | "h3";
  showDate?: boolean;
}) {
  const Title = heading;
  const label = editionLabelFor(issue);
  const title = stripLeadingEmoji(issue.title);

  return (
    <article className="rounded-xl border border-blue-500/25 bg-[#0f1729]/60 p-5 sm:p-7">
      {showDate ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
            <time dateTime={issue.date}>{formatNewsDate(issue.date)}</time>
            <EditionLabel label={label} />
          </p>
          <CopyForDiscordButton text={discordBrief(issue)} />
        </div>
      ) : null}
      <Title className={`${showDate ? "mt-2" : ""} text-2xl font-bold tracking-tight text-white md:text-3xl`}>
        {title}
      </Title>
      {issue.summary ? (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-300">{issue.summary}</p>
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
    </article>
  );
}
