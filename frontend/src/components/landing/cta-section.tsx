"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function CtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const ctaBtnRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-cta-reveal]", { opacity: 1, y: 0 });
        return;
      }

      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }

      gsap.from("[data-cta-reveal]", {
        y: 18,
        duration: 0.6,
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

  // Subtle magnetic CTA interaction on desktop
  useEffect(() => {
    const btn = ctaBtnRef.current;
    if (!btn) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || window.innerWidth < 1024) return;

    const moveX = gsap.quickTo(btn, "x", { duration: 0.3, ease: "power2.out" });
    const moveY = gsap.quickTo(btn, "y", { duration: 0.3, ease: "power2.out" });

    const handleMove = (e: MouseEvent) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      moveX(dx);
      moveY(dy);
    };

    const handleLeave = () => {
      moveX(0);
      moveY(0);
    };

    btn.addEventListener("mousemove", handleMove);
    btn.addEventListener("mouseleave", handleLeave);

    return () => {
      btn.removeEventListener("mousemove", handleMove);
      btn.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="surface-dark relative overflow-hidden py-32 md:py-44"
    >
      {/* Full-bleed background studio photo with slow parallax */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-[116%] w-full"
      >
        <Image
          src="/images/studio-cta-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-70"
        />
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
        <span
          data-cta-reveal
          className="inline-block font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F36B]"
        >
          Ready to publish
        </span>
        <h2
          data-cta-reveal
          className="mt-4 text-4xl font-bold leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[4.5rem]"
        >
          Ready to clip your next episode?
        </h2>
        <p
          data-cta-reveal
          className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#E2E3E7] sm:text-lg"
        >
          Turn long-form conversations into vertical, speaker-tracked stories
          with burned-in captions.
        </p>
        <div data-cta-reveal className="mt-10 flex justify-center">
          <Link
            ref={ctaBtnRef}
            href="/signup"
            className="inline-flex h-13 items-center gap-2.5 rounded-lg bg-[#C8F36B] px-8 text-sm font-semibold text-[#0C0D0F] shadow-xl transition-colors hover:bg-[#d5f884] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
          >
            Start clipping now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
