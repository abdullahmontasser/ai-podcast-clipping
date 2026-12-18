"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";

const sections = [
  ["#demo", "Demo"],
  ["#workflow", "How it works"],
  ["#examples", "Examples"],
  ["#faq", "FAQ"],
] as const;

export function LandingNav() {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = sections.map(([href, title]) => (
    <a
      key={href}
      href={href}
      onClick={() => setExpanded(false)}
      className="flex min-h-11 items-center hover:text-[#d2fc62]"
    >
      {title}
    </a>
  ));
  return (
    <header
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setExpanded(false);
      }}
      className="sticky top-0 z-40 border-b border-white/10 bg-[#121310]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-[5vw]">
        <Link
          href="/"
          className="group inline-flex shrink-0 items-center gap-2 rounded-sm focus-visible:ring-2 focus-visible:ring-[#C8F36B] focus-visible:outline-none"
        >
          <span aria-hidden="true" className="flex h-5 items-end gap-[3px]">
            <span className="h-2.5 w-[3px] rounded-full bg-[#C8F36B] transition-transform duration-200 group-hover:scale-y-125" />
            <span className="h-5 w-[3px] rounded-full bg-[#C8F36B] transition-transform duration-200 group-hover:scale-y-90" />
            <span className="h-3.5 w-[3px] rounded-full bg-[#C8F36B] transition-transform duration-200 group-hover:scale-y-110" />
            <span className="h-4 w-[3px] rounded-full bg-[#C8F36B] transition-transform duration-200 group-hover:scale-y-75" />
          </span>
          <span className="font-sans text-[13px] font-semibold tracking-tight whitespace-nowrap text-[#F2F1ED] sm:text-base">
            AI Podcast Clipper
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-3.5 text-xs font-medium text-[#B0B2B8] md:flex lg:gap-7 lg:text-[13px]"
        >
          {links}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <Link
            href="/login"
            className="hidden rounded-sm px-2 py-1.5 text-xs font-medium whitespace-nowrap text-[#F2F1ED]/85 transition-colors hover:text-[#F2F1ED] focus-visible:ring-2 focus-visible:ring-[#C8F36B] focus-visible:outline-none sm:block sm:px-3 sm:text-sm"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="inline-flex min-h-11 items-center gap-1 rounded-full bg-[#d2fc62] px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-[#0C0D0F] transition-colors hover:bg-[#d5f884] focus-visible:ring-2 focus-visible:ring-[#C8F36B] focus-visible:outline-none sm:gap-1.5 sm:px-4 sm:py-2 sm:text-sm"
          >
            <span className="sm:hidden">Start</span>
            <span className="hidden sm:inline">Start clipping</span>
            <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </Link>
          <button
            ref={toggle}
            type="button"
            aria-controls="mobile-nav"
            aria-expanded={expanded}
            aria-label={expanded ? "Close menu" : "Open menu"}
            onClick={() => setExpanded(!expanded)}
            className="grid size-11 cursor-pointer place-items-center md:hidden"
          >
            {expanded ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        hidden={!expanded}
        className="absolute inset-x-0 top-full border-y border-white/20 bg-[#121310] px-[5vw] py-3 md:hidden"
      >
        {links}
        <Link className="flex min-h-11 items-center sm:hidden" href="/login">
          Log in
        </Link>
      </nav>

      {/* Scroll-driven progress hairline (CSS Scroll-Driven Animation) */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar h-[2px] w-full bg-[#C8F36B]/85"
      />
    </header>
  );
}
