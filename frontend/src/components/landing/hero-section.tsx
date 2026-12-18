"use client";

import { type CSSProperties, useState } from "react";
import Image from "next/image";
import { MagneticLink } from "./magnetic-link";
import { usePointerSpring } from "./use-motion";
import {
  ArrowUpRight,
  AudioLines,
  Play,
  ScanFace,
  Shuffle,
} from "lucide-react";
import "./studio.css";
import "./motion.css";

export function HeroSection() {
  const [alternate, setAlternate] = useState(false);
  const artRef = usePointerSpring<HTMLDivElement>();
  return (
    <>
      <section className="cut-hero">
        <div className="cut-layout">
          <div className="cut-copy">
            <h1 aria-label="Long form. Short cuts.">
              {["Long form.", "Short cuts."].map((line, lineIndex) => (
                <span key={line} aria-hidden="true">
                  {Array.from(line).map((letter, index) => (
                    <i
                      key={index}
                      style={
                        {
                          "--glyph-delay": `${lineIndex * 100 + index * 12}ms`,
                        } as CSSProperties
                      }
                    >
                      {letter}
                    </i>
                  ))}
                </span>
              ))}
            </h1>
            <p>
              Turn full-length podcasts into share-ready vertical clips with AI
              speaker tracking and word-by-word captions.
            </p>
            <div className="cut-actions">
              <MagneticLink href="/signup">
                Start clipping <ArrowUpRight size={18} />
              </MagneticLink>
              <a href="#demo">
                <Play size={14} fill="currentColor" /> Try the demo
              </a>
            </div>
          </div>
          <div
            ref={artRef}
            className="cut-art"
            data-speaker={alternate ? "b" : "a"}
          >
            <div className="hero-product-depth">
              <div className="art-grid" aria-hidden="true" />
              <figure className="cut-back">
                <div className="hero-source-tape" aria-hidden="true">
                  <span>EPISODE_01.MP4</span>
                  <div>
                    {Array.from({ length: 42 }, (_, index) => (
                      <i
                        key={index}
                        style={{ height: `${20 + ((index * 17) % 75)}%` }}
                      />
                    ))}
                  </div>
                  <span>00:00 ─────────────── 48:32</span>
                </div>
                <span className="source-crop" aria-hidden="true" />
                <figcaption>Source waveform</figcaption>
              </figure>
              <figure className="cut-front">
                <div className="cut-photo">
                  <div className="hero-speaker-strip">
                    {(["a", "b"] as const).map((host, index) => (
                      <div
                        className="hero-speaker-cell"
                        key={host}
                        aria-hidden={alternate !== (index === 1)}
                      >
                        <Image
                          priority={index === 0}
                          loading={index === 1 ? "eager" : undefined}
                          fill
                          sizes="(max-width:700px) 55vw, 290px"
                          src={`/images/host-${host}-portrait.jpg`}
                          alt={`Vertical clip of the ${index === 0 ? "left" : "right"} speaker`}
                        />
                        <strong>
                          {index === 0 ? "Build the" : "Find your"}
                          <br />
                          <em>{index === 0 ? "muscle." : "rhythm."}</em>
                        </strong>
                      </div>
                    ))}
                  </div>
                  <span className="clip-time">● &nbsp; 00:12:14</span>
                  <div className="frame-focus" aria-hidden="true" />
                </div>
                <figcaption>
                  <span role="status">
                    {alternate ? "Right" : "Left"} speaker · 9:16
                  </span>
                  <ScanFace size={17} />
                </figcaption>
              </figure>
              <div className="cut-sticker" aria-hidden="true">
                <AudioLines size={42} strokeWidth={3} />
              </div>
            </div>
            <button
              className="cut-switch"
              type="button"
              onClick={() => setAlternate(!alternate)}
            >
              <Shuffle size={14} /> Preview {alternate ? "left" : "right"}{" "}
              speaker
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
