"use client";

import { useDropzone } from "react-dropzone";
import type { Clip } from "@prisma/client";
import Link from "next/link";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { FileVideo, Loader2, RefreshCw, UploadCloud, X } from "lucide-react";
import { useState } from "react";
import { generateUploadUrl } from "~/actions/s3";
import { toast } from "sonner";
import { processVideo } from "~/actions/generation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { useRouter } from "next/navigation";
import { ClipDisplay } from "./clip-display";
import { cn } from "~/lib/utils";

function DropzoneComponent({
  onDrop,
  accept,
  maxSize,
  disabled,
  maxFiles,
}: {
  onDrop: (files: File[]) => void;
  accept: Record<string, string[]>;
  maxSize: number;
  disabled: boolean;
  maxFiles: number;
}) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    disabled,
    maxFiles,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "group cursor-pointer rounded-lg border border-dashed bg-background p-8 sm:p-10 transition-colors duration-150",
        isDragActive
          ? "border-primary bg-primary/5"
          : "border-border hover:border-foreground/30 hover:bg-secondary/30",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <input {...getInputProps()} aria-label="Upload MP4 podcast video" />
      <div className="flex flex-col items-center justify-center space-y-3 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-card text-primary">
          <UploadCloud className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-semibold tracking-tight text-foreground">
            Drop your MP4 episode here
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            MP4 · MAX 500MB · DIRECT S3 UPLOAD
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={disabled}>
          Browse file
        </Button>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "queued":
      return <Badge variant="outline">Queued</Badge>;
    case "processing":
      return <Badge variant="default">Processing</Badge>;
    case "processed":
      return (
        <Badge
          variant="outline"
          className="border-primary/40 bg-primary/10 text-primary"
        >
          Processed
        </Badge>
      );
    case "no credits":
      return <Badge variant="destructive">No credits</Badge>;
    case "failed":
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export function DashboardClient({
  uploadedFiles,
  clips,
}: {
  uploadedFiles: {
    id: string;
    s3Key: string;
    filename: string;
    status: string;
    clipsCount: number;
    createdAt: Date;
  }[];
  clips: Clip[];
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const handleRefresh = async () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  const handleDrop = (acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    const file = files[0]!;
    setUploading(true);

    try {
      const { success, signedUrl, uploadedFileId } = await generateUploadUrl({
        filename: file.name,
        contentType: file.type,
      });

      if (!success) throw new Error("Failed to get upload URL");

      const uploadResponse = await fetch(signedUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok)
        throw new Error(`Upload failed with status: ${uploadResponse.status}`);

      await processVideo(uploadedFileId);

      setFiles([]);
      router.refresh();

      toast.success("Video uploaded successfully", {
        description:
          "Your video has been scheduled for processing. Check the queue status below.",
        duration: 5000,
      });
    } catch {
      toast.error("Upload failed", {
        description:
          "There was a problem uploading your video. Please try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  const selectedFile = files[0];

  return (
    <div className="mx-auto flex max-w-6xl flex-col space-y-8 px-4 py-8 sm:px-6 md:py-10">
      {/* Workspace Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Studio Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Projects &amp; Clips
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload a landscape MP4 episode to generate speaker-tracked 9:16 clips.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/dashboard/billing">Buy credits</Link>
        </Button>
      </div>

      <Tabs defaultValue="upload">
        <TabsList>
          <TabsTrigger value="upload">Upload &amp; Queue</TabsTrigger>
          <TabsTrigger value="my-clips">
            My Clips
            {clips.length > 0 && (
              <span className="rounded-sm bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                {clips.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <Card>
            <CardHeader>
              <CardTitle>Upload episode</CardTitle>
              <CardDescription>
                Files upload directly to S3 and are processed asynchronously on GPU
                workers.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pb-6">
              <DropzoneComponent
                onDrop={handleDrop}
                accept={{ "video/mp4": [".mp4"] }}
                maxSize={500 * 1024 * 1024}
                disabled={uploading}
                maxFiles={1}
              />

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-h-10 flex items-center">
                  {selectedFile ? (
                    <div className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-2 text-sm">
                      <FileVideo className="h-4 w-4 shrink-0 text-primary" />
                      <div className="min-w-0">
                        <p className="max-w-[220px] truncate font-medium sm:max-w-sm">
                          {selectedFile.name}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                      </div>
                      {!uploading && (
                        <button
                          type="button"
                          onClick={() => setFiles([])}
                          aria-label="Remove selected file"
                          className="ml-1 rounded-sm p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Select an MP4 file to enable processing.
                    </p>
                  )}
                </div>

                <Button
                  disabled={files.length === 0 || uploading}
                  onClick={handleUpload}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Upload and Generate Clips"
                  )}
                </Button>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="border-t border-border pt-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold tracking-tight">
                      Processing queue
                    </h2>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRefresh}
                      disabled={refreshing}
                      aria-label="Refresh queue status"
                    >
                      <RefreshCw
                        className={cn(
                          "h-3.5 w-3.5",
                          refreshing && "animate-spin",
                        )}
                      />
                      Refresh
                    </Button>
                  </div>
                  <div className="max-h-[320px] overflow-auto rounded-md border border-border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>File</TableHead>
                          <TableHead>Uploaded</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Clips</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {uploadedFiles.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="max-w-xs truncate font-medium">
                              {item.filename}
                            </TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={item.status} />
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                              {item.clipsCount > 0 ? (
                                <span>
                                  {item.clipsCount} clip
                                  {item.clipsCount !== 1 ? "s" : ""}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">
                                  No clips yet
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="my-clips">
          <Card>
            <CardHeader>
              <CardTitle>Generated clips</CardTitle>
              <CardDescription>
                Preview and download your 9:16 vertical clips. Processing may
                take a few minutes per episode.
              </CardDescription>
            </CardHeader>
            <CardContent className="pb-6">
              <ClipDisplay clips={clips} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
