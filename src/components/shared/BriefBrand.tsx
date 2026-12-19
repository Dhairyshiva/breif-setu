import Link from "next/link";

export function BriefMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" fill="none">
      <rect width="48" height="48" rx="14" fill="currentColor" />
      <g stroke="var(--mark-ink, #fff)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 29c6 0 9-8 16-8s10 8 16 8M10 34h28M15 27v7m18-7v7M25 21V13m-9 11V17m9-4c5 2 8 5 11 10" />
        <path d="M11 16c3-6 8-9 14-9" />
      </g>
    </svg>
  );
}

export function BriefBrand() {
  return (
    <Link href="/" className="mk-brand" aria-label="Brief Setu home">
      <BriefMark />
      <span>Brief Setu</span>
    </Link>
  );
}
