import type { NewsItem, NewsIssue } from "@/lib/news";
import { formatNewsDate } from "@/lib/news";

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

function TweetImage({ src, href }: { src: string; href?: string }) {
  const image = (
    // External tweet media (pbs.twimg.com and article hosts). A plain img
    // avoids next/image remotePatterns for every publisher.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      className="aspect-video w-full object-cover"
    />
  );

  if (!href) return image;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="block overflow-hidden">
      {image}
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

export function NewsItemCard({
  item,
  titleAs: Title = "h3",
}: {
  item: NewsItem;
  titleAs?: "h3" | "h4";
}) {
  const badge = item.authorHandle || item.source;

  return (
    <li className="flex h-full flex-col overflow-hidden rounded-xl border border-blue-500/25 bg-[#070b16]/80">
      {item.image ? <TweetImage src={item.image} href={item.url} /> : null}
      <div className="flex min-w-0 flex-1 gap-3 p-4">
        {item.avatar ? <AccountAvatar src={item.avatar} /> : null}
        <div className="min-w-0 flex-1">
          {item.emoji || badge ? (
            <p className="mb-1.5 flex flex-wrap items-center gap-2">
              {item.emoji ? (
                <span className="text-base leading-none" aria-hidden="true">
                  {item.emoji}
                </span>
              ) : null}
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
          ) : null}
          <Title className="text-sm font-semibold leading-snug text-white">
            {item.url ? (
              <ExternalLink href={item.url} className="transition-colors hover:text-cyan-200">
                {item.headline}
              </ExternalLink>
            ) : (
              item.headline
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
        </div>
      </div>
    </li>
  );
}

export function NewsIssueView({
  issue,
  heading = "h2",
}: {
  issue: NewsIssue;
  heading?: "h1" | "h2";
}) {
  const Title = heading;

  return (
    <article className="rounded-xl border border-blue-500/25 bg-[#0f1729]/60 p-5 sm:p-7">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
        <time dateTime={issue.date}>{formatNewsDate(issue.date)}</time>
      </p>
      <Title className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">{issue.title}</Title>
      {issue.summary ? (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-300">{issue.summary}</p>
      ) : null}
      {issue.items.length > 0 ? (
        <ul className="mt-6 flex flex-col gap-4">
          {issue.items.map((item, index) => (
            <NewsItemCard key={`${item.headline}-${index}`} item={item} />
          ))}
        </ul>
      ) : null}
    </article>
  );
}
