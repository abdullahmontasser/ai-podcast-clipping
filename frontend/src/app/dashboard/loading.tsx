import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-[50vh] flex-col items-center justify-center gap-4 p-12"
    >
      <Loader2 className="h-7 w-7 animate-spin text-primary" />
      <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
        Loading workspace...
      </span>
    </div>
  );
}
