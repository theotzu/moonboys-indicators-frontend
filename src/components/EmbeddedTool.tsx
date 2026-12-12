export function EmbeddedTool({
  name,
  src,
  externalHref,
}: {
  name: string;
  src: string;
  externalHref: string;
}) {
  return (
    <div className="flex h-[calc(100dvh-72px)] min-h-[32rem] flex-col bg-[#0a0e1a]">
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-blue-500/15 px-4 sm:px-6">
        <h1 className="truncate text-sm font-semibold tracking-tight text-white sm:text-[15px]">{name}</h1>
        <a
          href={externalHref}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs font-medium text-cyan-300/90 transition-colors hover:text-cyan-200"
        >
          Open in new tab
        </a>
      </div>
      <iframe title={name} src={src} className="min-h-0 w-full flex-1 border-0 bg-[#0a0e1a]" />
    </div>
  );
}
