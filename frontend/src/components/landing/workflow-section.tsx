"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Play, UploadCloud } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const WAVEFORM_BARS = [
  24, 42, 68, 35, 82, 54, 92, 46, 74, 88, 38, 64, 96, 52, 78, 44, 86, 60, 32,
  70, 50, 40, 62, 30,
];

export function WorkflowSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-wf-step]", { opacity: 1, y: 0 });
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          once: true,
        },
      });

      tl.from("[data-wf-step]", {
        y: 20,
        duration: 0.55,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform",
      })
        .fromTo(
          "[data-wf-export-left]",
          { x: 16, rotate: 0 },
          { x: -16, rotate: -6, duration: 0.6, ease: "power2.out" },
          "-=0.35",
        )
        .fromTo(
          "[data-wf-export-right]",
          { x: -16, rotate: 0 },
          { x: 16, rotate: 6, duration: 0.6, ease: "power2.out" },
          "<",
        );

      gsap.to("[data-wf-bar]", {
        scaleY: 0.55,
        duration: 0.85,
        stagger: { each: 0.05, from: "center", repeat: -1, yoyo: true },
        ease: "sine.inOut",
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="workflow"
      ref={sectionRef}
      className="surface-dark relative overflow-hidden py-24 md:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F36B]">
              Workflow
            </span>
            <h2 className="mt-3 text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl">
              Three steps from raw MP4 to vertical clips.
            </h2>
          </div>
          <p className="lg:col-span-5 text-base leading-relaxed text-[#B0B2B8]">
            Direct S3 upload, serverless GPU processing, and instant MP4
            downloads—without touching a timeline editor.
          </p>
        </div>

        {/* Staggered Editorial Sequence */}
        <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Step 01: Upload */}
          <div data-wf-step className="space-y-6">
            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#14161A] p-6">
              <div
                aria-hidden="true"
                className="flex items-center justify-center gap-1.5 opacity-85"
              >
                {WAVEFORM_BARS.map((height, idx) => (
                  <span
                    key={idx}
                    data-wf-bar
                    className="w-1 rounded-full bg-[#C8F36B]/75"
                    style={{ height: `${Math.round(height * 0.65)}px` }}
                  />
                ))}
              </div>
              <div className="absolute flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#0C0D0F]/95 text-[#F2F1ED] shadow-lg">
                <UploadCloud className="h-5 w-5 text-[#C8F36B]" />
              </div>
            </div>

            <div className="border-t border-white/12 pt-4">
              <span className="font-mono text-3xl font-bold tracking-tight text-[#C8F36B]">
                01
              </span>
              <h3 className="mt-2 text-xl font-semibold text-[#F2F1ED]">
                Upload directly to S3
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B0B2B8]">
                Drop your MP4 episode (up to 500MB). Presigned URLs stream media
                straight from your browser.
              </p>
            </div>
          </div>

          {/* Step 02: Process (Staggered Offset on Desktop) */}
          <div data-wf-step className="space-y-6 md:mt-12">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/15 bg-[#14161A]">
              <Image
                src="/images/host-a-portrait.jpg"
                alt="Active speaker detection tracking frame"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-[50%_18%]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[26%] inset-y-4"
              >
                <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[#C8F36B]" />
                <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-[#C8F36B]" />
                <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#C8F36B]" />
                <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#C8F36B]" />
              </div>
            </div>

            <div className="border-t border-white/12 pt-4">
              <span className="font-mono text-3xl font-bold tracking-tight text-[#C8F36B]">
                02
              </span>
              <h3 className="mt-2 text-xl font-semibold text-[#F2F1ED]">
                Track &amp; reframe on GPU
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B0B2B8]">
                WhisperX aligns speech, Gemini picks story arcs, and active
                speaker detection locks onto whoever is talking.
              </p>
            </div>
          </div>

          {/* Step 03: Export (Further Staggered Offset on Desktop) */}
          <div data-wf-step className="space-y-6 md:mt-24">
            <div className="relative flex aspect-[4/3] items-center justify-center">
              <div
                data-wf-export-left
                aria-hidden="true"
                className="absolute h-[86%] w-[34%] overflow-hidden rounded-lg border border-white/15 bg-[#14161A] shadow-md"
              >
                <Image
                  src="/images/host-b-portrait.jpg"
                  alt=""
                  fill
                  sizes="15vw"
                  className="object-cover object-top opacity-85"
                />
              </div>
              <div
                data-wf-export-right
                aria-hidden="true"
                className="absolute h-[86%] w-[34%] overflow-hidden rounded-lg border border-white/15 bg-[#14161A] shadow-md"
              >
                <Image
                  src="/images/podcast-wide.jpg"
                  alt=""
                  fill
                  sizes="15vw"
                  className="object-cover object-center opacity-85"
                />
              </div>
              <div className="relative z-10 flex h-[96%] w-[38%] items-center justify-center overflow-hidden rounded-lg border-2 border-[#C8F36B] bg-[#14161A] shadow-2xl">
                <Image
                  src="/images/host-a-portrait.jpg"
                  alt="Generated vertical clip ready for download"
                  fill
                  sizes="20vw"
                  className="object-cover object-top"
                />
                <span className="absolute flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/80 text-[#F2F1ED]">
                  <Play className="h-4 w-4 fill-current translate-x-0.5 text-[#C8F36B]" />
                </span>
              </div>
            </div>

            <div className="border-t border-white/12 pt-4">
              <span className="font-mono text-3xl font-bold tracking-tight text-[#C8F36B]">
                03
              </span>
              <h3 className="mt-2 text-xl font-semibold text-[#F2F1ED]">
                Export 9:16 with captions
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B0B2B8]">
                Download ready-to-publish 1080×1920 MP4 clips with burned-in
                word-level subtitles straight from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
