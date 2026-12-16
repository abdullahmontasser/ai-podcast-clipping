import Link from "next/link";
import { LandingNav } from "~/components/landing/landing-nav";
import { HeroSection } from "~/components/landing/hero-section";
import { TransformSection } from "~/components/landing/transform-section";
import { ManualVsAiSection } from "~/components/landing/manual-vs-ai-section";
import { InteractiveDemoSection } from "~/components/landing/interactive-demo-section";
import { ClipsGallerySection } from "~/components/landing/clips-gallery-section";
import { SpeakerTrackingSection } from "~/components/landing/speaker-tracking-section";
import { WorkflowSection } from "~/components/landing/workflow-section";
import { EngineeringSection } from "~/components/landing/engineering-section";
import { UseCasesSection } from "~/components/landing/use-cases-section";
import { FaqSection } from "~/components/landing/faq-section";
import { CtaSection } from "~/components/landing/cta-section";

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#0C0D0F] text-[#F2F1ED]">
      <LandingNav />
      <main className="flex-1">
        <HeroSection />
        <TransformSection />
        <ManualVsAiSection />
        <InteractiveDemoSection />
        <ClipsGallerySection />
        <SpeakerTrackingSection />
        <WorkflowSection />
        <EngineeringSection />
        <UseCasesSection />
        <FaqSection />
        <CtaSection />
      </main>
      <footer className="surface-dark border-t border-white/10 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 text-xs text-[#B0B2B8] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[#F2F1ED]">
              AI Podcast Clipper
            </span>
            <span className="text-white/25">·</span>
            <span className="font-mono text-[#8E9097]">
              1080×1920 Speaker-Tracked Clips
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href="#demo"
              className="rounded-xs transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              Demo
            </a>
            <a
              href="#tracking"
              className="rounded-xs transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              Tracking
            </a>
            <a
              href="#engineering"
              className="rounded-xs transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              Architecture
            </a>
            <a
              href="#faq"
              className="rounded-xs transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              FAQ
            </a>
            <Link
              href="/login"
              className="rounded-xs transition-colors hover:text-[#C8F36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-xs font-semibold text-[#C8F36B] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F36B]"
            >
              Sign up
            </Link>
            <span className="font-mono text-[#8E9097]">
              © {new Date().getFullYear()}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
