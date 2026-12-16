"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Play, RefreshCw } from "lucide-react";

const WORDS = ["The", "real", "challenge", "is", "consistency."];

const TIMELINE_CLIPS = [
  { label: "01 · Hook", start: "8%", width: "13%" },
  { label: "02 · Debate", start: "28%", width: "16%" },
  { label: "03 · Insight", start: "54%", width: "14%" },
  { label: "04 · Closing", start: "76%", width: "12%" },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeSpeaker, setActiveSpeaker] = useState<"hostA" | "hostB">("hostA");
  const [activeWordIndex, setActiveWordIndex] = useState(3);

  // Word-by-word caption highlight cycle
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveWordIndex((prev) => (prev + 1) % WORDS.length);
    }, 620);
    return () => window.clearInterval(timer);
  }, []);

  // Subtle entrance choreography
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-hero-reveal]", { opacity: 1, y: 0 });
        return;
      }

      gsap.from("[data-hero-reveal]", {
        y: 18,
        duration: 0.55,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="surface-dark studio-grid relative overflow-x-clip border-b border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
        {/* Centered Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <h1
            data-hero-reveal
            className="text-[2.25rem] font-bold leading-[1.04] tracking-[-0.035em] text-[#F2F1ED] sm:text-[3.75rem] lg:text-[4.5rem]"
          >
            Long conversations.{" "}
            <span className="text-[#C8F36B]">Short stories.</span>
          </h1>

          <p
            data-hero-reveal
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#B0B2B8] sm:text-lg"
          >
            Turn full podcast episodes into 1080×1920 vertical clips with active
            speaker tracking, automatic reframing, and burned-in captions.
          </p>

          <div
            data-hero-reveal
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href="/signup"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#C8F36B] px-5 text-sm font-semibold text-[#0C0D0F] transition-colors hover:bg-[#d5f884] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              Start clipping
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() =>
                setActiveSpeaker((prev) => (prev === "hostA" ? "hostB" : "hostA"))
              }
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#14161A] px-4 text-sm font-medium text-[#F2F1ED] transition-colors hover:border-[#C8F36B]/60 hover:text-[#C8F36B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#C8F36B]" />
              {activeSpeaker === "hostA" ? "Track Host B" : "Track Host A"}
            </button>
          </div>
        </div>

        {/* Clean Side-by-Side 16:9 Source -> 9:16 Output Stage */}
        <div
          data-hero-reveal
          className="mx-auto mt-12 max-w-6xl rounded-xl border border-white/12 bg-[#121418] p-3 sm:p-4"
        >
          <div className="grid items-center gap-4 lg:grid-cols-12">
            {/* Left: Unobstructed 16:9 Source Monitor */}
            <div className="lg:col-span-8">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#0C0D0F]">
                <Image
                  src="/images/podcast-wide.jpg"
                  alt="Wide 16:9 podcast studio recording with two hosts"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 64vw"
                  className="object-cover object-center"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25"
                />

                {/* Top Source Telemetry */}
                <div className="absolute inset-x-3 top-3 flex items-center justify-between font-mono text-[11px] text-[#F2F1ED]">
                  <span className="inline-flex items-center gap-2 rounded-xs bg-black/75 px-2 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C8F36B]" />
                    16:9 SOURCE · 58:27
                  </span>
                  <span className="rounded-xs bg-black/75 px-2 py-1 text-[#C8F36B]">
                    ASD {activeSpeaker === "hostA" ? "+1.84" : "+2.12"}
                  </span>
                </div>

                {/* Active Speaker Tracking Box */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-12 bottom-16 w-[33%] transition-all duration-500 ease-out ${
                    activeSpeaker === "hostA" ? "left-[9%]" : "left-[57%]"
                  }`}
                >
                  <div className="relative h-full w-full rounded-sm border border-[#C8F36B]/85 bg-[#C8F36B]/8">
                    <span className="absolute -top-1 -left-1 h-3 w-3 border-t-2 border-l-2 border-[#C8F36B]" />
                    <span className="absolute -top-1 -right-1 h-3 w-3 border-t-2 border-r-2 border-[#C8F36B]" />
                    <span className="absolute -bottom-1 -left-1 h-3 w-3 border-b-2 border-l-2 border-[#C8F36B]" />
                    <span className="absolute -bottom-1 -right-1 h-3 w-3 border-b-2 border-r-2 border-[#C8F36B]" />
                    <span className="absolute top-2 left-2 rounded-xs bg-[#C8F36B] px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#0C0D0F]">
                      {activeSpeaker === "hostA"
                        ? "HOST A · LOCKED"
                        : "HOST B · LOCKED"}
                    </span>
                  </div>
                </div>

                {/* Episode Timeline Bar */}
                <div className="absolute inset-x-0 bottom-0 px-3.5 pb-3 pt-6">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-[#B0B2B8]">
                    <span className="inline-flex items-center gap-1.5 text-[#F2F1ED]">
                      <Play className="h-2.5 w-2.5 fill-current text-[#C8F36B]" />
                      12:14 / 58:27
                    </span>
                    <span>4 STORY CLIPS DETECTED</span>
                  </div>
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    {TIMELINE_CLIPS.map((clip, i) => (
                      <span
                        key={clip.label}
                        className={`absolute inset-y-0 rounded-full ${
                          i === 1 ? "bg-[#C8F36B]" : "bg-[#C8F36B]/40"
                        }`}
                        style={{ left: clip.start, width: clip.width }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Centered 9:16 Active Output Frame */}
            <div className="flex justify-center lg:col-span-4">
              <div className="relative aspect-[9/16] w-full max-w-[235px] overflow-hidden rounded-lg border border-[#C8F36B]/80 bg-[#0C0D0F]">
                <Image
                  src={
                    activeSpeaker === "hostA"
                      ? "/images/host-a-portrait.jpg"
                      : "/images/host-b-portrait.jpg"
                  }
                  alt="Active speaker reframed into a 9:16 vertical clip"
                  fill
                  priority
                  sizes="(max-width: 1024px) 235px, 235px"
                  className="object-cover object-center transition-opacity duration-300"
                />

                <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between font-mono text-[10px]">
                  <span className="rounded-xs bg-black/80 px-2 py-0.5 text-[#C8F36B]">
                    9:16 OUTPUT
                  </span>
                  <span className="rounded-xs bg-black/80 px-2 py-0.5 text-[#F2F1ED]">
                    0:34
                  </span>
                </div>

                {/* Word-by-word highlighted burned-in caption */}
                <div className="absolute inset-x-2.5 bottom-10 text-center">
                  <div className="inline-flex flex-wrap justify-center gap-1 rounded-md bg-black/80 px-2 py-1.5">
                    {WORDS.map((word, idx) => {
                      const isHighlighted = idx === activeWordIndex;
                      return (
                        <span
                          key={word}
                          className={`rounded-xs px-1 py-0.5 text-[11px] font-extrabold uppercase tracking-tight transition-colors duration-150 ${
                            isHighlighted
                              ? "bg-[#C8F36B] text-[#0C0D0F]"
                              : "text-[#F2F1ED]"
                          }`}
                        >
                          {word}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Mini clip playback bar */}
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-black/90 px-3 py-2 font-mono text-[10px] text-[#F2F1ED]">
                  <Play className="h-2.5 w-2.5 shrink-0 fill-current text-[#C8F36B]" />
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full w-2/3 bg-[#C8F36B]" />
                  </div>
                  <span className="shrink-0">1080×1920</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
