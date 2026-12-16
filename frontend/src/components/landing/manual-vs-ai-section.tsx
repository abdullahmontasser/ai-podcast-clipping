"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AudioLines,
  Captions,
  Clock,
  Cpu,
  Crop,
  Film,
  Pause,
  Play,
  ScanFace,
  Scissors,
  Sparkles,
  Upload,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface MomentHighlight {
  id: string;
  label: string;
  timecode: string;
  duration: string;
  leftPct: number;
  widthPct: number;
  speaker: string;
  captionPreview: string[];
}

const MOMENTS: MomentHighlight[] = [
  {
    id: "hook",
    label: "01 · Hook",
    timecode: "04:12",
    duration: "0:36",
    leftPct: 6,
    widthPct: 14,
    speaker: "Host A · 99% Lock",
    captionPreview: ["Start", "with", "the", "sharpest", "question"],
  },
  {
    id: "debate",
    label: "02 · Debate",
    timecode: "12:14",
    duration: "0:38",
    leftPct: 25,
    widthPct: 17,
    speaker: "Host B · 97% Lock",
    captionPreview: ["Clean", "audio", "holds", "attention"],
  },
  {
    id: "insight",
    label: "03 · Insight",
    timecode: "24:08",
    duration: "0:46",
    leftPct: 48,
    widthPct: 18,
    speaker: "Host A · 98% Lock",
    captionPreview: ["Consistency", "beats", "viral", "luck"],
  },
  {
    id: "closing",
    label: "04 · Closing",
    timecode: "41:30",
    duration: "0:52",
    leftPct: 73,
    widthPct: 16,
    speaker: "Wide · 2-Host",
    captionPreview: ["One", "episode,", "multiple", "stories"],
  },
];

const WAVEFORM = [
  26, 42, 68, 36, 82, 94, 58, 40, 86, 72, 34, 52, 90, 96, 62, 44, 76, 60, 32,
  48, 88, 70, 54, 92, 66, 38, 60, 84, 46, 78, 94, 62, 40, 68, 82, 50, 44, 72,
  86, 56, 36, 62, 74, 48, 80, 64, 42, 54, 70, 88, 52, 40,
];

const MANUAL_TRACKS = [
  {
    id: "review",
    step: "01",
    label: "Scrub raw recording",
    code: "V1 · RAW_EPISODE.MP4",
    offset: "0%",
    width: "92%",
    badge: "58:27",
    icon: Film,
  },
  {
    id: "moments",
    step: "02",
    label: "Hunt for Q&A moments",
    code: "A1 · DIALOGUE_AUDIO",
    offset: "10%",
    width: "76%",
    badge: "MANUAL SCRUB",
    icon: Clock,
  },
  {
    id: "timestamps",
    step: "03",
    label: "Razor-cut boundaries",
    code: "CUT · IN / OUT",
    offset: "18%",
    width: "64%",
    badge: "4 CUTS",
    icon: Scissors,
    kind: "segments" as const,
  },
  {
    id: "reframe",
    step: "04",
    label: "Keyframe 9:16 crops",
    code: "FX · CROP_KEYFRAMES",
    offset: "8%",
    width: "80%",
    badge: "KEYFRAMES",
    icon: Crop,
    kind: "keyframes" as const,
  },
  {
    id: "captions",
    step: "05",
    label: "Align word captions",
    code: "TXT · SUBTITLES.ASS",
    offset: "16%",
    width: "68%",
    badge: "WORD SYNC",
    icon: Captions,
  },
  {
    id: "export",
    step: "06",
    label: "Render clips one by one",
    code: "OUT · EXPORT_QUEUE",
    offset: "28%",
    width: "52%",
    badge: "4× QUEUE",
    icon: Upload,
  },
];

const AI_PROCESS_INDICATORS = [
  {
    id: "whisper",
    label: "WhisperX",
    status: "Word-aligned",
    accent: "text-[#A78BFA] border-[#A78BFA]/35 bg-[#A78BFA]/10",
    dot: "bg-[#A78BFA]",
  },
  {
    id: "gemini",
    label: "Gemini",
    status: "4 arcs scored",
    accent: "text-[#38BDF8] border-[#38BDF8]/35 bg-[#38BDF8]/10",
    dot: "bg-[#38BDF8]",
  },
  {
    id: "asd",
    label: "ASD + OpenCV",
    status: "Face-locked 9:16",
    accent: "text-[#C8F36B] border-[#C8F36B]/40 bg-[#C8F36B]/12",
    dot: "bg-[#C8F36B]",
  },
  {
    id: "modal",
    label: "Modal GPU",
    status: "FFmpeg + .ass",
    accent: "text-[#F59E0B] border-[#F59E0B]/35 bg-[#F59E0B]/10",
    dot: "bg-[#F59E0B]",
  },
];

function formatPlayheadTime(pct: number): string {
  const totalSeconds = Math.round((pct / 100) * (58 * 60 + 27));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ManualVsAiSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<"automated" | "manual">("automated");
  const [activeMomentId, setActiveMomentId] = useState<string>("debate");
  const [playheadPct, setPlayheadPct] = useState<number>(25);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const activeMoment =
    MOMENTS.find((m) => m.id === activeMomentId) ?? MOMENTS[1]!;

  // Smooth playhead sweep respecting prefers-reduced-motion
  useEffect(() => {
    if (!isPlaying || mode !== "automated") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setPlayheadPct((prev) => {
        const next = prev + dt * 4.2;
        return next >= 96 ? 4 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, mode]);

  // Keep activeMoment synced when playhead enters a moment window while playing
  const currentMomentUnderPlayhead =
    MOMENTS.find(
      (m) => playheadPct >= m.leftPct && playheadPct <= m.leftPct + m.widthPct,
    ) ?? activeMoment;

  const handleSelectMoment = (m: MomentHighlight) => {
    setActiveMomentId(m.id);
    setPlayheadPct(m.leftPct + 1.5);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-mva-reveal]", { opacity: 1, y: 0 });
        return;
      }

      gsap.from("[data-mva-reveal]", {
        y: 18,
        duration: 0.55,
        stagger: 0.07,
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
      ref={sectionRef}
      className="surface-dark relative overflow-hidden py-24 md:py-32"
    >
      {/* Subtle studio depth backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_20%,rgba(200,243,107,0.07),transparent_70%),radial-gradient(ellipse_50%_40%_at_80%_75%,rgba(56,189,248,0.06),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span
              data-mva-reveal
              className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F36B]"
            >
              Automated Editing Timeline
            </span>
            <h2
              data-mva-reveal
              className="mt-3 text-4xl font-bold leading-[0.98] tracking-[-0.03em] sm:text-5xl lg:text-[3.75rem]"
            >
              Less timeline work.
              <br />
              <span className="text-[#C8F36B]">More storytelling.</span>
            </h2>
          </div>

          <div data-mva-reveal className="space-y-5 lg:col-span-5">
            <p className="text-base leading-relaxed text-[#B0B2B8]">
              Traditional clipping forces you through six repetitive NLE tracks
              for every episode. Collapse the entire manual workflow into a
              single synchronized GPU pass.
            </p>

            {/* Workflow Toggle */}
            <div
              role="group"
              aria-label="Compare editing workflows"
              className="inline-flex rounded-lg border border-white/15 bg-[#14161A] p-1"
            >
              <button
                type="button"
                onClick={() => setMode("automated")}
                aria-pressed={mode === "automated"}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
                  mode === "automated"
                    ? "bg-[#C8F36B] text-[#0C0D0F]"
                    : "text-[#B0B2B8] hover:text-[#F2F1ED]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Automated AI pass
              </button>
              <button
                type="button"
                onClick={() => setMode("manual")}
                aria-pressed={mode === "manual"}
                className={`cursor-pointer rounded-md px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
                  mode === "manual"
                    ? "bg-white/15 text-[#F2F1ED]"
                    : "text-[#B0B2B8] hover:text-[#F2F1ED]"
                }`}
              >
                Manual NLE (6 tracks)
              </button>
            </div>
          </div>
        </div>

        {/* Cinematic Multi-Layer NLE Workstation */}
        <div
          data-mva-reveal
          className="mt-12 overflow-hidden rounded-2xl border border-white/12 bg-[#0F1116] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)]"
        >
          {/* Top Transport & AI Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#13161D] px-5 py-3.5">
            <div className="flex items-center gap-3 font-mono text-[11px]">
              {mode === "automated" && (
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={
                    isPlaying ? "Pause timeline playhead" : "Play timeline playhead"
                  }
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#C8F36B]/40 bg-[#C8F36B]/15 text-[#C8F36B] transition-colors hover:bg-[#C8F36B] hover:text-[#0C0D0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-0.5 fill-current" />
                  )}
                </button>
              )}
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === "automated"
                    ? "bg-[#C8F36B] shadow-[0_0_10px_#C8F36B]"
                    : "bg-[#F59E0B]"
                }`}
              />
              <span className="font-semibold text-[#F2F1ED]">
                {mode === "automated"
                  ? "AI MULTI-LAYER TIMELINE"
                  : "MANUAL MULTI-TRACK NLE"}
              </span>
              <span className="hidden text-white/25 sm:inline">·</span>
              <span className="hidden font-mono text-[#C8F36B] sm:inline">
                {mode === "automated"
                  ? formatPlayheadTime(playheadPct)
                  : "6 SEQUENTIAL TRACKS"}
              </span>
            </div>

            {/* Moment Jump Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {MOMENTS.map((m) => {
                const isSelected = m.id === currentMomentUnderPlayhead.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMoment(m)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] ${
                      isSelected
                        ? "bg-[#C8F36B] text-[#0C0D0F]"
                        : "bg-white/5 text-[#9A9CA2] hover:bg-white/10 hover:text-[#F2F1ED]"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {mode === "automated" ? (
            <div className="relative">
              {/* Timecode Ruler + Master Audio Waveform */}
              <div className="border-b border-white/10 bg-[#0B0D11] px-5 pt-3 pb-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-[#8E9097]">
                  <span>00:00</span>
                  <span>15:00</span>
                  <span className="text-[#C8F36B]">
                    {currentMomentUnderPlayhead.label} ·{" "}
                    {currentMomentUnderPlayhead.speaker}
                  </span>
                  <span>45:00</span>
                  <span>58:27</span>
                </div>

                {/* Waveform Scrub Track */}
                <div className="relative flex h-14 items-center gap-[3px] overflow-hidden rounded-lg border border-white/10 bg-[#08090C] px-3">
                  {/* Active Story Window Highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 border-x border-[#C8F36B]/50 bg-[#C8F36B]/8 transition-all duration-300"
                    style={{
                      left: `${currentMomentUnderPlayhead.leftPct}%`,
                      width: `${currentMomentUnderPlayhead.widthPct}%`,
                    }}
                  />

                  {WAVEFORM.map((h, i) => {
                    const pct = (i / WAVEFORM.length) * 100;
                    const inWindow =
                      pct >= currentMomentUnderPlayhead.leftPct &&
                      pct <=
                        currentMomentUnderPlayhead.leftPct +
                          currentMomentUnderPlayhead.widthPct;
                    const passedPlayhead = Math.abs(pct - playheadPct) < 2.5;
                    return (
                      <span
                        key={i}
                        className={`relative z-10 flex-1 rounded-full transition-colors duration-150 ${
                          passedPlayhead
                            ? "bg-[#F2F1ED]"
                            : inWindow
                              ? "bg-[#C8F36B]"
                              : "bg-white/18"
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Layered Colorful AI Tracks Container (with continuous Playhead Needle) */}
              <div className="relative divide-y divide-white/8 bg-[#0D1015]">
                {/* Animated Playhead Needle across all tracks */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-5 left-5 z-20 hidden md:block"
                >
                  <div className="grid h-full grid-cols-12">
                    <div className="relative col-span-9 col-start-4 h-full">
                      <div
                        className="absolute inset-y-0 w-[2px] bg-[#C8F36B] shadow-[0_0_12px_rgba(200,243,107,0.8)]"
                        style={{
                          left: `${playheadPct}%`,
                        }}
                      >
                        <span className="absolute -top-1.5 -left-[5px] h-3 w-3 rotate-45 rounded-[2px] bg-[#C8F36B]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Track V1: Video & Active Speaker Crop (Lime) */}
                <div className="grid items-center gap-3 px-5 py-3.5 md:grid-cols-12">
                  <div className="flex items-center gap-2.5 md:col-span-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#C8F36B]/15 text-[#C8F36B]">
                      <ScanFace className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] font-semibold text-[#F2F1ED]">
                        V1 · VIDEO &amp; CROP
                      </p>
                      <p className="font-mono text-[10px] text-[#8E9097]">
                        ASD 9:16 Face Lock
                      </p>
                    </div>
                  </div>
                  <div className="relative h-10 overflow-hidden rounded-lg border border-white/8 bg-[#090B0E] md:col-span-9">
                    {MOMENTS.map((m) => {
                      const active = m.id === currentMomentUnderPlayhead.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleSelectMoment(m)}
                          style={{ left: `${m.leftPct}%`, width: `${m.widthPct}%` }}
                          className={`absolute inset-y-1 flex cursor-pointer items-center justify-between overflow-hidden rounded-md border px-2 font-mono text-[10px] transition-all ${
                            active
                              ? "border-[#C8F36B] bg-[#C8F36B]/22 text-[#C8F36B] shadow-[0_0_16px_rgba(200,243,107,0.2)]"
                              : "border-[#C8F36B]/35 bg-[#C8F36B]/10 text-[#C8F36B]/80 hover:border-[#C8F36B]/70"
                          }`}
                        >
                          <span className="truncate font-semibold">
                            {m.speaker.split(" · ")[0]}
                          </span>
                          <span className="hidden text-[9px] opacity-80 sm:inline">
                            9:16
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Track A1: Speech & Gemini Story Arcs (Sky Blue) */}
                <div className="grid items-center gap-3 px-5 py-3.5 md:grid-cols-12">
                  <div className="flex items-center gap-2.5 md:col-span-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#38BDF8]/15 text-[#38BDF8]">
                      <AudioLines className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] font-semibold text-[#F2F1ED]">
                        A1 · STORY ARCS
                      </p>
                      <p className="font-mono text-[10px] text-[#8E9097]">
                        Gemini Q&amp;A Windows
                      </p>
                    </div>
                  </div>
                  <div className="relative h-10 overflow-hidden rounded-lg border border-white/8 bg-[#090B0E] md:col-span-9">
                    {MOMENTS.map((m) => {
                      const active = m.id === currentMomentUnderPlayhead.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleSelectMoment(m)}
                          style={{ left: `${m.leftPct}%`, width: `${m.widthPct}%` }}
                          className={`absolute inset-y-1 flex cursor-pointer items-center justify-between overflow-hidden rounded-md border px-2 font-mono text-[10px] transition-all ${
                            active
                              ? "border-[#38BDF8] bg-[#38BDF8]/22 text-[#BAE6FD]"
                              : "border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#7DD3FC]/80 hover:border-[#38BDF8]/70"
                          }`}
                        >
                          <span className="truncate font-semibold">
                            {m.label}
                          </span>
                          <span className="hidden text-[9px] opacity-80 sm:inline">
                            {m.duration}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Track T1: Word-Level Captions (Soft Purple) */}
                <div className="grid items-center gap-3 px-5 py-3.5 md:grid-cols-12">
                  <div className="flex items-center gap-2.5 md:col-span-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#A78BFA]/15 text-[#A78BFA]">
                      <Captions className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] font-semibold text-[#F2F1ED]">
                        T1 · WORD CAPTIONS
                      </p>
                      <p className="font-mono text-[10px] text-[#8E9097]">
                        WhisperX .ass Sync
                      </p>
                    </div>
                  </div>
                  <div className="relative flex h-10 items-center overflow-hidden rounded-lg border border-white/8 bg-[#090B0E] px-2 md:col-span-9">
                    <div
                      className="flex items-center gap-1.5 overflow-hidden transition-all duration-300"
                      style={{
                        marginLeft: `${Math.min(currentMomentUnderPlayhead.leftPct, 62)}%`,
                      }}
                    >
                      {currentMomentUnderPlayhead.captionPreview.map(
                        (word, idx) => {
                          const isHighlighted =
                            idx ===
                            Math.floor((playheadPct / 6) % currentMomentUnderPlayhead.captionPreview.length);
                          return (
                            <span
                              key={`${currentMomentUnderPlayhead.id}-${word}`}
                              className={`rounded px-2 py-1 font-mono text-[10px] font-bold uppercase transition-colors ${
                                isHighlighted
                                  ? "bg-[#A78BFA] text-[#0C0D0F]"
                                  : "border border-[#A78BFA]/30 bg-[#A78BFA]/12 text-[#DDD6FE]"
                              }`}
                            >
                              {word}
                            </span>
                          );
                        },
                      )}
                    </div>
                  </div>
                </div>

                {/* Track FX: AI GPU Processing Indicators (Amber + Lime) */}
                <div className="grid items-center gap-3 bg-[#11141B] px-5 py-3.5 md:grid-cols-12">
                  <div className="flex items-center gap-2.5 md:col-span-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#F59E0B]/15 text-[#F59E0B]">
                      <Cpu className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] font-semibold text-[#F2F1ED]">
                        FX · AI GPU PASS
                      </p>
                      <p className="font-mono text-[10px] text-[#8E9097]">
                        Modal Serverless Render
                      </p>
                    </div>
                  </div>
                  <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[#090B0E] p-1.5 md:col-span-9">
                    {/* Subtle scan beam */}
                    <div
                      aria-hidden="true"
                      className="animate-scan-sweep pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#C8F36B]/15 to-transparent"
                    />
                    <div className="relative z-10 flex flex-wrap items-center gap-2">
                      {AI_PROCESS_INDICATORS.map((proc) => (
                        <div
                          key={proc.id}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] ${proc.accent}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${proc.dot}`}
                          />
                          <span className="font-semibold">{proc.label}</span>
                          <span className="hidden opacity-75 sm:inline">
                            · {proc.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-white/8 px-5 py-2">
              {MANUAL_TRACKS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    className="grid items-center gap-3 py-3 md:grid-cols-12"
                  >
                    <div className="flex items-center gap-2.5 md:col-span-4">
                      <span className="font-mono text-[11px] font-bold text-[#F59E0B]/80">
                        {item.step}
                      </span>
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#B0B2B8]" />
                      <span className="text-sm font-medium text-[#F2F1ED]">
                        {item.label}
                      </span>
                    </div>

                    <div className="md:col-span-8">
                      <div className="relative h-8 overflow-hidden rounded-md border border-white/8 bg-[#0C0D0F]">
                        <div
                          className="absolute inset-y-1 flex items-center justify-between rounded-sm border border-[#F59E0B]/25 bg-[#1B1E24] px-3 font-mono text-[10px] text-[#D6D5D0]"
                          style={{
                            left: item.offset,
                            width: item.width,
                          }}
                        >
                          <span className="truncate font-medium">
                            {item.code}
                          </span>

                          {item.kind === "keyframes" && (
                            <span
                              aria-hidden="true"
                              className="hidden items-center gap-4 text-[#F59E0B]/80 sm:flex"
                            >
                              <span>◆</span>
                              <span>◆</span>
                              <span>◆</span>
                              <span>◆</span>
                            </span>
                          )}

                          {item.kind === "segments" && (
                            <span
                              aria-hidden="true"
                              className="hidden items-center gap-1.5 sm:flex"
                            >
                              <span className="h-2 w-6 rounded-xs bg-white/25" />
                              <span className="h-2 w-8 rounded-xs bg-[#F59E0B]/60" />
                              <span className="h-2 w-5 rounded-xs bg-white/25" />
                            </span>
                          )}

                          <span className="hidden shrink-0 text-[#F59E0B]/80 sm:inline">
                            {item.badge}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
