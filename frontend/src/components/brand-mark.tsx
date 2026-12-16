import Link from "next/link";
import { cn } from "~/lib/utils";

export function BrandMark({
  href = "/",
  className,
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-6 w-6 items-center justify-center rounded-sm border border-border bg-card transition-colors group-hover:border-primary/60"
      >
        <span className="h-2.5 w-1.5 rounded-[1px] bg-primary" />
      </span>
      <span className="font-sans text-base font-semibold tracking-tight text-foreground">
        Podcast Clipper
      </span>
    </Link>
  );
}
