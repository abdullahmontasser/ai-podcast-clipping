"use client";

import { ArrowRight } from "lucide-react";
import { MagneticLink } from "./magnetic-link";
import { usePointerSpring } from "./use-motion";

export function CtaSection() {
  const sectionRef = usePointerSpring<HTMLElement>();
  return (
    <section
      ref={sectionRef}
      className="surface-dark landing-cta relative overflow-hidden py-20 md:py-28"
    >
      <div
        aria-hidden="true"
        className="cta-depth pointer-events-none absolute inset-0 h-[116%] w-full"
      >
        <div className="cta-waveform">
          {Array.from({ length: 64 }, (_, index) => (
            <i key={index} style={{ height: `${12 + ((index * 19) % 75)}%` }} />
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0D0F] via-[#0C0D0F]/55 to-[#0C0D0F]/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(12,13,15,0.65)_0%,rgba(12,13,15,0.2)_75%)]"
      />
      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <h2 className="mt-4 text-4xl leading-[0.98] font-bold tracking-[-0.035em] sm:text-6xl lg:text-[4.5rem]">
          Ready to clip your next episode?
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#E2E3E7] sm:text-lg">
          Create an account, then upload your MP4 (up to 500 MB). Follow
          progress in your dashboard.
        </p>
        <div className="mt-10 flex justify-center">
          <MagneticLink
            href="/signup"
            surfaceClassName="inline-flex h-13 items-center gap-2.5 rounded-full bg-[#d2fc62] px-8 text-sm font-semibold text-[#0C0D0F] shadow-xl transition-colors hover:bg-[#d5f884]"
          >
            Start clipping <ArrowRight className="h-4 w-4" />
          </MagneticLink>
        </div>
      </div>
    </section>
  );
}
