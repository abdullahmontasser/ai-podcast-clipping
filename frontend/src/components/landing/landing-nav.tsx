"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0C0D0F]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex shrink-0 items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
        >
          <span aria-hidden="true" className="flex h-5 items-end gap-[3px]">
            <span className="h-2.5 w-[3px] rounded-full bg-[#C8F36B] transition-transform duration-200 group-hover:scale-y-125" />
            <span className="h-5 w-[3px] rounded-full bg-[#C8F36B] transition-transform duration-200 group-hover:scale-y-90" />
            <span className="h-3.5 w-[3px] rounded-full bg-[#C8F36B] transition-transform duration-200 group-hover:scale-y-110" />
            <span className="h-4 w-[3px] rounded-full bg-[#C8F36B] transition-transform duration-200 group-hover:scale-y-75" />
          </span>
          <span className="whitespace-nowrap font-sans text-[13px] font-semibold tracking-tight text-[#F2F1ED] sm:text-base">
            AI Podcast Clipper
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-3.5 text-xs font-medium text-[#B0B2B8] md:flex lg:gap-7 lg:text-[13px]"
        >
          <a
            href="#demo"
            className="whitespace-nowrap rounded-xs px-1 py-0.5 transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
          >
            Demo
          </a>
          <a
            href="#tracking"
            className="whitespace-nowrap rounded-xs px-1 py-0.5 transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
          >
            Tracking
          </a>
          <a
            href="#engineering"
            className="whitespace-nowrap rounded-xs px-1 py-0.5 transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
          >
            Architecture
          </a>
          <a
            href="#use-cases"
            className="whitespace-nowrap rounded-xs px-1 py-0.5 transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
          >
            Use cases
          </a>
          <a
            href="#faq"
            className="whitespace-nowrap rounded-xs px-1 py-0.5 transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
          >
            FAQ
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <Link
            href="/login"
            className="whitespace-nowrap px-2 py-1.5 text-xs font-medium text-[#F2F1ED]/85 transition-colors hover:text-[#F2F1ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] rounded-sm sm:px-3 sm:text-sm"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#C8F36B] px-2.5 py-1.5 text-[11px] font-semibold text-[#0C0D0F] transition-colors hover:bg-[#d5f884] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-sm"
          >
            <span className="sm:hidden">Start</span>
            <span className="hidden sm:inline">Start clipping</span>
            <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </Link>
        </div>
      </div>

      {/* Scroll-driven progress hairline (CSS Scroll-Driven Animation) */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar h-[2px] w-full bg-[#C8F36B]/85"
      />
    </header>
  );
}
