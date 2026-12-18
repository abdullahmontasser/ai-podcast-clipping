import Link from "next/link";
import { LandingNav } from "~/components/landing/landing-nav";
import { HeroSection } from "~/components/landing/hero-section";
import { InteractiveDemoSection } from "~/components/landing/interactive-demo-section";
import { StudioExamples } from "~/components/landing/studio-examples";
import { WorkflowSection } from "~/components/landing/workflow-section";
import { FaqSection } from "~/components/landing/faq-section";
import { CtaSection } from "~/components/landing/cta-section";

export default function HomePage() {
  return (
    <div className="editorial-home min-h-screen overflow-x-clip bg-[#121310] text-[#f3f2e9]">
      <a href="#main-content" className="landing-skip-link">
        Skip to content
      </a>
      <LandingNav />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <InteractiveDemoSection />
        <WorkflowSection />
        <StudioExamples />
        <FaqSection />
        <CtaSection />
      </main>
      <footer className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-5 px-[5vw] py-8 text-sm">
        <span>© {new Date().getFullYear()} AI Podcast Clipper</span>
        <div className="flex flex-wrap gap-6">
          <a href="#demo">Demo</a>
          <a href="#examples">Examples</a>
          <a href="#faq">FAQ</a>
          <Link href="/login">Log in</Link>
          <Link href="/signup" className="text-[#d2fc62]">
            Sign up
          </Link>
        </div>
      </footer>
    </div>
  );
}
