"use client";

import type { Clip } from "@prisma/client";
import { AlertCircle, Download, Film, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { getClipPlayUrl } from "~/actions/generation";
import { Button } from "./ui/button";

function ClipCard({ clip, index }: { clip: Clip; index: number }) {
  const [playUrl, setPlayUrl] = useState<string | null>(null);
  const [isLoadingUrl, setIsLoadingUrl] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPlayUrl() {
      try {
        const result = await getClipPlayUrl(clip.id);
        if (result.succes && result.url) {
          setPlayUrl(result.url);
        } else {
          setLoadError(result.error ?? "Unable to load clip");
        }
      } catch {
        setLoadError("Unable to load clip");
      } finally {
        setIsLoadingUrl(false);
      }
    }

    void fetchPlayUrl();
  }, [clip.id]);

  const handleDownload = () => {
    if (playUrl) {
      const link = document.createElement("a");
      link.href = playUrl;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="flex w-full flex-col gap-2.5 rounded-lg border border-border bg-background p-2.5 transition-colors hover:border-foreground/25">
      <div className="flex items-center justify-between px-1 font-mono text-[11px] text-muted-foreground">
        <span>CLIP {String(index + 1).padStart(2, "0")}</span>
        <span>9:16</span>
      </div>

      <div className="relative flex aspect-[9/16] w-full items-center justify-center overflow-hidden rounded-md border border-border bg-[#0C0D0F]">
        {isLoadingUrl ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Loading
            </span>
          </div>
        ) : playUrl ? (
          <video
            src={playUrl}
            controls
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <AlertCircle className="h-6 w-6 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {loadError ?? "Preview unavailable"}
            </span>
          </div>
        )}
      </div>

      <Button
        onClick={handleDownload}
        variant="outline"
        size="sm"
        disabled={!playUrl || isLoadingUrl}
        className="w-full"
      >
        <Download className="h-3.5 w-3.5" />
        Download MP4
      </Button>
    </div>
  );
}

export function ClipDisplay({ clips }: { clips: Clip[] }) {
  if (clips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background px-6 py-16 text-center">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-border bg-card text-primary">
          <Film className="h-5 w-5" />
        </div>
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          No clips generated yet
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          Upload an MP4 episode in the Upload &amp; Queue tab. Completed 9:16
          clips will appear here ready to preview and download.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {clips.map((clip, index) => (
        <ClipCard key={clip.id} clip={clip} index={index} />
      ))}
    </div>
  );
}
