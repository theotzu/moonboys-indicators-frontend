import type { NewsIssue } from "@/lib/news";
import { formatNewsDate } from "@/lib/news";

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-cyan-300/90 transition-colors hover:text-cyan-200"
    >
      {children}
    </a>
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
      <Title className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
        {issue.title}
      </Title>
      {issue.summary ? (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-300">{issue.summary}</p>
      ) : null}
      {issue.items.length > 0 ? (
        <ul className="mt-6 flex flex-col">
          {issue.items.map((item, index) => (
            <li
              key={`${item.headline}-${index}`}
              className="flex gap-3 border-t border-blue-500/15 py-4 first:border-t-0 first:pt-0 last:pb-0"
            >
              {item.emoji ? (
                <span className="mt-0.5 w-6 shrink-0 text-center text-lg leading-none" aria-hidden="true">
                  {item.emoji}
                </span>
              ) : (
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300/70" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <h3 className="text-sm font-semibold leading-snug text-white">
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-cyan-200"
                    >
                      {item.headline}
                    </a>
                  ) : (
                    item.headline
                  )}
                </h3>
                {item.body ? (
                  <p className="mt-1 text-xs leading-relaxed text-gray-400">{item.body}</p>
                ) : null}
                {item.source || item.links?.length ? (
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    {item.source ? (
                      item.url ? (
                        <ExternalLink href={item.url}>{item.source}</ExternalLink>
                      ) : (
                        <span className="text-gray-500">{item.source}</span>
                      )
                    ) : null}
                    {item.links?.map((link) => (
                      <ExternalLink key={`${link.label}-${link.url}`} href={link.url}>
                        {link.label}
                      </ExternalLink>
                    ))}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
