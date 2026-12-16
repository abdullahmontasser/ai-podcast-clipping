"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AudioLines,
  CloudUpload,
  Cpu,
  Crop,
  Download,
  Pause,
  Play,
  ScanFace,
  Workflow,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface PipelineStage {
  id: string;
  step: string;
  title: string;
  tech: string;
  io: string;
  metric: string;
  icon: typeof CloudUpload;
}

const ARCHITECTURE_NODES: PipelineStage[] = [
  {
    id: "source",
    step: "01",
    title: "Direct S3",
    tech: "Presigned PUT",
    io: "MP4 (Browser) → S3 Object Key (Zero server buffering)",
    metric: "UP TO 500MB",
    icon: CloudUpload,
  },
  {
    id: "queue",
    step: "02",
    title: "Inngest Queue",
    tech: "Inngest · Prisma",
    io: "Credit check → Async event → PostgreSQL job record",
    metric: "EVENT-DRIVEN",
    icon: Workflow,
  },
  {
    id: "transcribe",
    step: "03",
    title: "Speech & Arcs",
    tech: "WhisperX · Gemini",
    io: "Audio stream → Word timestamps → 30–60s Q&A windows",
    metric: "WORD-EXACT",
    icon: AudioLines,
  },
  {
    id: "vision",
    step: "04",
    title: "Speaker Lock",
    tech: "ASD · OpenCV",
    io: "16:9 frames → Active face score → Smoothed 9:16 crop",
    metric: "FRAME-BY-FRAME",
    icon: ScanFace,
  },
  {
    id: "render",
    step: "05",
    title: "Modal GPU",
    tech: "ffmpegcv · pysubs2",
    io: "Cropped frames + Anton .ass → 1080×1920 MP4",
    metric: "NVIDIA GPU",
    icon: Cpu,
  },
  {
    id: "output",
    step: "06",
    title: "Clip Delivery",
    tech: "S3 · Presigned GET",
    io: "S3 clip keys → Dashboard player & instant download",
    metric: "1080×1920",
    icon: Download,
  },
];

export function EngineeringSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [selectedArchId, setSelectedArchId] = useState<string>("vision");
  const [isAnimating, setIsAnimating] = useState<boolean>(true);

  const selectedArch =
    ARCHITECTURE_NODES.find((n) => n.id === selectedArchId) ??
    ARCHITECTURE_NODES[3]!;
  const SelectedIcon = selectedArch.icon;

  // Cycle active visual pipeline stage (0: Speaker Detection, 1: Smart Cropping, 2: Clip Extraction)
  useEffect(() => {
    if (!isAnimating) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveStageIdx((prev) => (prev + 1) % 3);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [isAnimating]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-eng-reveal]", { opacity: 1, y: 0 });
        return;
      }

      gsap.from("[data-eng-reveal]", {
        y: 18,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="engineering"
      ref={sectionRef}
      className="surface-dark studio-grid relative overflow-hidden border-y border-white/10 bg-[#0B0D12] py-24 md:py-32"
    >
      {/* Atmospheric multi-tone glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_25%_30%,rgba(56,189,248,0.07),transparent_70%),radial-gradient(ellipse_50%_45%_at_55%_55%,rgba(167,139,250,0.06),transparent_70%),radial-gradient(ellipse_50%_45%_at_85%_35%,rgba(200,243,107,0.07),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Pipeline Playback Control */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span
              data-eng-reveal
              className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F36B]"
            >
              System Architecture
            </span>
            <h2
              data-eng-reveal
              className="mt-3 text-4xl font-bold leading-[1.0] tracking-[-0.03em] sm:text-5xl"
            >
              Simple experience.{" "}
              <span className="text-[#C8F36B]">Serious engineering.</span>
            </h2>
          </div>

          <div
            data-eng-reveal
            className="flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setIsAnimating((v) => !v)}
              aria-label={
                isAnimating
                  ? "Pause pipeline animation"
                  : "Play pipeline animation"
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#14171F] px-3.5 py-2 font-mono text-xs text-[#F2F1ED] transition-colors hover:border-[#C8F36B]/60 hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              {isAnimating ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#C8F36B]" />
                  <span>LIVE PIPELINE</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#C8F36B]" />
                  <span>PAUSED</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Connected 3-Stage Animated Visual Pipeline */}
        <div data-eng-reveal className="relative mt-14">
          {/* Desktop SVG Connector Conduits */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-0 left-0 z-0 hidden -translate-y-1/2 lg:block"
          >
            <svg
              viewBox="0 0 1200 40"
              fill="none"
              className="h-10 w-full"
              preserveAspectRatio="none"
            >
              <line
                x1="180"
                y1="20"
                x2="1020"
                y2="20"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2"
              />
              <line
                x1="180"
                y1="20"
                x2="1020"
                y2="20"
                stroke="#C8F36B"
                strokeWidth="2"
                strokeOpacity="0.65"
                className={isAnimating ? "animate-flow-dash" : ""}
              />
            </svg>
          </div>

          <div className="relative z-10 grid gap-6 lg:grid-cols-3">
            {/* Stage 01: Speaker Detection */}
            <button
              type="button"
              onClick={() => {
                setActiveStageIdx(0);
                setSelectedArchId("vision");
              }}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-[#12151C] p-5 text-left transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
                activeStageIdx === 0
                  ? "border-[#38BDF8] shadow-[0_20px_60px_-15px_rgba(56,189,248,0.22)]"
                  : "border-white/12 hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#38BDF8]">
                  <ScanFace className="h-3.5 w-3.5" />
                  01 · SPEAKER DETECTION
                </span>
                <span className="rounded bg-[#38BDF8]/15 px-2 py-0.5 text-[#7DD3FC]">
                  ASD + OpenCV
                </span>
              </div>

              {/* Visual Demo: Dual face detection on wide studio frame */}
              <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#090B0E]">
                <Image
                  src="/images/podcast-wide.jpg"
                  alt="Active speaker detection tracking two hosts"
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover object-center opacity-85"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
                />

                {/* Active Speaker Bounding Box */}
                <div
                  className={`absolute top-[20%] left-[21%] h-[46%] w-[20%] rounded-md border-2 transition-all duration-500 ${
                    activeStageIdx === 0
                      ? "scale-105 border-[#C8F36B] bg-[#C8F36B]/10 shadow-[0_0_18px_rgba(200,243,107,0.4)]"
                      : "border-[#38BDF8]/70 bg-[#38BDF8]/5"
                  }`}
                >
                  <span className="absolute -top-4 left-0 rounded-xs bg-[#C8F36B] px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#0C0D0F]">
                    SPEAKING 98%
                  </span>
                </div>

                {/* Secondary Face Box */}
                <div className="absolute top-[24%] right-[23%] h-[40%] w-[17%] rounded-md border border-[#38BDF8]/55 bg-[#38BDF8]/5">
                  <span className="absolute -top-4 right-0 rounded-xs bg-[#14171F]/90 px-1 py-0.5 font-mono text-[8px] text-[#7DD3FC]">
                    IDLE 12%
                  </span>
                </div>

                <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#F2F1ED]">FRAME-BY-FRAME SCORE</span>
                  <span className="text-[#C8F36B]">LOCKED</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-[#F2F1ED]">
                  Active Speaker Scoring
                </p>
                <span className="font-mono text-[10px] text-[#8E9097]">
                  Audio + Visual
                </span>
              </div>
            </button>

            {/* Stage 02: Smart Cropping */}
            <button
              type="button"
              onClick={() => {
                setActiveStageIdx(1);
                setSelectedArchId("render");
              }}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-[#12151C] p-5 text-left transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
                activeStageIdx === 1
                  ? "border-[#A78BFA] shadow-[0_20px_60px_-15px_rgba(167,139,250,0.22)]"
                  : "border-white/12 hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#A78BFA]">
                  <Crop className="h-3.5 w-3.5" />
                  02 · SMART CROPPING
                </span>
                <span className="rounded bg-[#A78BFA]/15 px-2 py-0.5 text-[#C4B5FD]">
                  16:9 → 9:16
                </span>
              </div>

              {/* Visual Demo: Dynamic 9:16 crop window over 16:9 source */}
              <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#090B0E]">
                <Image
                  src="/images/host-a-portrait.jpg"
                  alt="Dynamic 9:16 crop window centered on active speaker"
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover object-[50%_20%] opacity-40 blur-[1px]"
                />

                {/* Sharp 9:16 Vertical Crop Window */}
                <div
                  className={`relative mx-auto my-2 h-[calc(100%-16px)] w-[36%] overflow-hidden rounded-lg border-2 transition-transform duration-500 ${
                    activeStageIdx === 1
                      ? "translate-x-2 border-[#C8F36B] shadow-[0_0_24px_rgba(200,243,107,0.35)]"
                      : "border-[#A78BFA]"
                  }`}
                >
                  <Image
                    src="/images/host-a-portrait.jpg"
                    alt="Cropped 9:16 vertical output"
                    fill
                    sizes="160px"
                    className="object-cover object-[50%_18%]"
                  />
                  <span className="absolute top-1.5 left-1.5 rounded-xs bg-[#0C0D0F]/85 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#C8F36B]">
                    1080×1920
                  </span>
                </div>

                <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#F2F1ED]">BEZIER CROP PATH</span>
                  <span className="text-[#C4B5FD]">SMOOTHED</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-[#F2F1ED]">
                  Dynamic 9:16 Reframing
                </p>
                <span className="font-mono text-[10px] text-[#8E9097]">
                  Or Blur Fallback
                </span>
              </div>
            </button>

            {/* Stage 03: Clip Extraction */}
            <button
              type="button"
              onClick={() => {
                setActiveStageIdx(2);
                setSelectedArchId("transcribe");
              }}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-[#12151C] p-5 text-left transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
                activeStageIdx === 2
                  ? "border-[#C8F36B] shadow-[0_20px_60px_-15px_rgba(200,243,107,0.22)]"
                  : "border-white/12 hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#C8F36B]">
                  <Cpu className="h-3.5 w-3.5" />
                  03 · CLIP EXTRACTION
                </span>
                <span className="rounded bg-[#F59E0B]/15 px-2 py-0.5 text-[#FCD34D]">
                  Modal GPU
                </span>
              </div>

              {/* Visual Demo: Extracted vertical clips + WhisperX burned captions */}
              <div className="relative mt-4 flex aspect-[16/10] w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#090B0E] px-4 py-3">
                <div className="relative h-full w-[32%] overflow-hidden rounded-lg border border-[#C8F36B]/70 bg-[#14171F]">
                  <Image
                    src="/images/host-b-portrait.jpg"
                    alt="Extracted vertical clip with burned captions"
                    fill
                    sizes="140px"
                    className="object-cover object-[50%_18%]"
                  />
                  <div className="absolute inset-x-1 bottom-1.5 rounded bg-black/85 px-1 py-0.5 text-center font-mono text-[7px] font-bold text-[#C8F36B]">
                    READY MP4
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-center gap-2 font-mono text-[10px]">
                  <div className="rounded-md border border-[#A78BFA]/35 bg-[#A78BFA]/10 px-2.5 py-1.5 text-[#DDD6FE]">
                    WhisperX · Word .ass
                  </div>
                  <div className="rounded-md border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-2.5 py-1.5 text-[#FCD34D]">
                    Gemini · 30–60s Arcs
                  </div>
                  <div className="rounded-md border border-[#C8F36B]/40 bg-[#C8F36B]/12 px-2.5 py-1.5 text-[#C8F36B]">
                    FFmpeg · S3 Presigned
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-[#F2F1ED]">
                  Burned Captions &amp; Export
                </p>
                <span className="font-mono text-[10px] text-[#8E9097]">
                  S3 Ready
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Connected 6-Node Cloud & GPU Architecture Strip */}
        <div
          data-eng-reveal
          className="mt-8 overflow-hidden rounded-2xl border border-white/12 bg-[#12151C]"
        >
          <div className="grid divide-y divide-white/8 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-6 lg:divide-x">
            {ARCHITECTURE_NODES.map((node) => {
              const Icon = node.icon;
              const isSelected = node.id === selectedArch.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedArchId(node.id)}
                  aria-pressed={isSelected}
                  className={`flex cursor-pointer flex-col justify-between p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
                    isSelected
                      ? "bg-[#C8F36B]/10"
                      : "hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        isSelected ? "text-[#C8F36B]" : "text-[#8E9097]"
                      }`}
                    >
                      {node.step}
                    </span>
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        isSelected ? "text-[#C8F36B]" : "text-[#8E9097]"
                      }`}
                    />
                  </div>
                  <div className="mt-3">
                    <p className="text-xs font-bold text-[#F2F1ED]">
                      {node.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#9A9CA2]">
                      {node.tech}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Data Flow Telemetry Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0D1016] px-5 py-3 font-mono text-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-[#C8F36B] text-[#0C0D0F]">
                <SelectedIcon className="h-3.5 w-3.5" />
              </span>
              <span className="font-semibold text-[#F2F1ED]">
                {selectedArch.title}:
              </span>
              <span className="text-[#C8F36B]">{selectedArch.io}</span>
            </div>
            <span className="rounded border border-white/12 bg-white/5 px-2 py-0.5 text-[10px] text-[#B0B2B8]">
              {selectedArch.metric}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
