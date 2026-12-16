"use client";

import { useState } from "react";
import Image from "next/image";
import { Eye, Focus, ScanFace } from "lucide-react";

type TrackingState = "hostA" | "hostB" | "fallback";

const TRACKING_MODES: {
  id: TrackingState;
  label: string;
  score: string;
  cropMode: string;
  cropLeft: number;
  description: string;
}[] = [
  {
    id: "hostA",
    label: "Host A speaking",
    score: "+1.84 ASD",
    cropMode: "mode='crop' · x=10%",
    cropLeft: 10,
    description:
      "Face detection locks onto Host A and centers the 9:16 frame around their speaking position.",
  },
  {
    id: "hostB",
    label: "Host B speaking",
    score: "+2.12 ASD",
    cropMode: "mode='crop' · x=56%",
    cropLeft: 56,
    description:
      "When the conversation shifts, smoothed active-speaker scores glide the crop window to Host B.",
  },
  {
    id: "fallback",
    label: "No active face",
    score: "score < 0",
    cropMode: "mode='resize' · blur bg",
    cropLeft: 33,
    description:
      "If no active speaker is detected, the pipeline centers the 16:9 frame over a Gaussian-blurred 9:16 canvas.",
  },
];

export function SpeakerTrackingSection() {
  const [activeMode, setActiveMode] = useState<TrackingState>("hostA");
  const [showStaticOverlay, setShowStaticOverlay] = useState(true);

  const current =
    TRACKING_MODES.find((m) => m.id === activeMode) ?? TRACKING_MODES[0]!;

  return (
    <section
      id="tracking"
      className="surface-light relative py-24 md:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Editorial Header + Segmented Controls */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#283A14]">
              Active Speaker Vision
            </span>
            <h2 className="mt-3 text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl">
              Every frame follows the conversation.
            </h2>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="text-base leading-relaxed text-[#45474D]">
              A static center crop slices two-host podcasts down the middle.
              Active speaker detection scores every detected face frame-by-frame
              and moves the 9:16 crop window to whoever is speaking.
            </p>

            {/* Segmented Mode Bar */}
            <div className="flex flex-wrap items-center gap-2">
              {TRACKING_MODES.map((mode) => {
                const isSelected = mode.id === activeMode;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActiveMode(mode.id)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283A14] ${
                      isSelected
                        ? "border-[#283A14] bg-[#283A14] text-white"
                        : "border-black/15 bg-white text-[#111215] hover:border-black/35"
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowStaticOverlay((prev) => !prev)}
                aria-pressed={showStaticOverlay}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-transparent px-3.5 py-2 text-xs font-medium text-[#45474D] transition-colors hover:border-[#283A14] hover:text-[#111215] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283A14]"
              >
                <Eye className="h-3.5 w-3.5" />
                {showStaticOverlay ? "Hide center crop" : "Show center crop"}
              </button>
            </div>
          </div>
        </div>

        {/* Vision Stage: 16:9 Detection + Live 9:16 Comparison */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* 16:9 Detection Canvas */}
          <div className="lg:col-span-8 flex flex-col justify-between rounded-2xl bg-[#0C0D0F] p-5 text-[#F2F1ED] shadow-2xl sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#B0B2B8]">
              <span className="inline-flex items-center gap-1.5 text-[#C8F36B]">
                <ScanFace className="h-3.5 w-3.5" />
                DETECTION &amp; REFRAMING
              </span>
              <span>
                {current.score} · {current.cropMode}
              </span>
            </div>

            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-[#17191D]">
              <Image
                src="/images/podcast-wide.jpg"
                alt="Multi-speaker studio frame demonstrating static center crop vs active speaker tracking"
                fill
                sizes="(max-width: 1024px) 100vw, 64vw"
                className="object-cover"
              />

              {/* Static Center Crop Overlay */}
              {showStaticOverlay && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 bottom-4 left-[33%] w-[34%] rounded-sm border-2 border-dashed border-[#E5484D]/90 bg-[#E5484D]/10"
                >
                  <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xs bg-[#E5484D] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                    STATIC CENTER
                  </span>
                </div>
              )}

              {/* Dynamic Active Speaker Window */}
              {activeMode !== "fallback" ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 bottom-4 w-[34%] rounded-sm border-2 border-[#C8F36B] bg-[#C8F36B]/10 transition-all duration-500 ease-out"
                  style={{ left: `${current.cropLeft}%` }}
                >
                  <span className="absolute -top-2.5 left-2 inline-flex items-center gap-1 rounded-xs bg-[#C8F36B] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0C0D0F]">
                    <Focus className="h-2.5 w-2.5" />
                    9:16 TRACK
                  </span>
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-sm border-2 border-[#C8F36B] bg-[#C8F36B]/5 transition-all duration-500"
                >
                  <span className="absolute -top-2.5 left-2 rounded-xs bg-[#C8F36B] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0C0D0F]">
                    WIDE FALLBACK + BLURRED 9:16 BG
                  </span>
                </div>
              )}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#B0B2B8]">
              {current.description}
            </p>
          </div>

          {/* Live 9:16 Output Comparison Column */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            {/* Intelligent Crop Result */}
            <div className="flex-1 rounded-2xl bg-[#0C0D0F] p-5 text-[#F2F1ED] shadow-xl flex flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="font-bold text-[#C8F36B]">
                  INTELLIGENT 9:16 CROP
                </span>
                <span className="text-[#B0B2B8]">1080×1920</span>
              </div>

              <div className="relative mx-auto my-4 aspect-[9/16] w-36 overflow-hidden rounded-lg border-2 border-[#C8F36B] bg-[#17191D]">
                {activeMode === "fallback" ? (
                  <>
                    <Image
                      src="/images/podcast-wide.jpg"
                      alt=""
                      fill
                      sizes="144px"
                      className="object-cover blur-xs scale-110 opacity-70"
                    />
                    <Image
                      src="/images/podcast-wide.jpg"
                      alt="Blurred 9:16 fallback output"
                      fill
                      sizes="144px"
                      className="object-contain"
                    />
                  </>
                ) : (
                  <Image
                    src={
                      activeMode === "hostA"
                        ? "/images/host-a-portrait.jpg"
                        : "/images/host-b-portrait.jpg"
                    }
                    alt="Active speaker 9:16 output"
                    fill
                    sizes="144px"
                    className="object-cover object-top"
                  />
                )}
              </div>

              <p className="text-center text-xs text-[#B0B2B8]">
                {activeMode === "fallback"
                  ? "Centered wide frame over blurred vertical canvas."
                  : "Keeps the active speaker centered."}
              </p>
            </div>

            {/* Static Center Failure Strip */}
            <div className="flex items-center gap-3 rounded-xl border border-black/12 bg-white p-3.5">
              <div className="relative h-16 w-10 shrink-0 overflow-hidden rounded-sm border border-[#E5484D]/70 bg-[#0C0D0F]">
                <Image
                  src="/images/podcast-wide.jpg"
                  alt="Static center crop cutting off speakers"
                  fill
                  sizes="40px"
                  className="object-cover object-center"
                />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold text-[#C93B3F]">
                  STATIC CENTER CROP
                </p>
                <p className="mt-0.5 text-xs text-[#45474D]">
                  Slices between hosts when speakers sit left or right.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
