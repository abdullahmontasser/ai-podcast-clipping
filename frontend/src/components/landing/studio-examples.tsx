"use client";

import { ArrowUpRight, AudioLines } from "lucide-react";
import { DEMO_MOMENTS } from "./demo-moments";
import { type DemoMoment } from "./demo-moments";
import { type CSSProperties } from "react";
import { usePointerSpring } from "./use-motion";
import { navigateToMoment } from "./moment-navigation";

const captions = [
  <>
    Consistency
    <br />
    beats <em>viral luck.</em>
  </>,
  <>
    Good ideas.
    <br />
    <em>Better audio.</em>
  </>,
  <>
    <em>Two voices.</em>
    <br />
    One conversation.
  </>,
];
const topics = ["THE TAKEAWAY", "THE PRACTICAL TIP", "THE CONVERSATION"];

export function StudioExamples() {
  return (
    <section
      id="examples"
      className="clip-examples"
      aria-labelledby="examples-heading"
    >
      <div className="examples-heading">
        <div>
          <h2 id="examples-heading">Find the cut worth sharing.</h2>
        </div>
        <p>
          A sharp take. A useful tip. A different point of view.
          <br />
          Explore three illustrated moments from the same episode.
        </p>
      </div>
      <div className="clip-poster-grid">
        {DEMO_MOMENTS.map((moment, index) => (
          <MomentPoster key={moment.id} moment={moment} index={index} />
        ))}
      </div>
      <p className="examples-footnote">
        Caption studies, not video thumbnails. Choose one to explore it in the
        demo.
      </p>
    </section>
  );
}

function MomentPoster({
  moment,
  index,
}: {
  moment: DemoMoment;
  index: number;
}) {
  const ref = usePointerSpring<HTMLAnchorElement>();
  return (
    <a
      ref={ref}
      href={`#${moment.id}`}
      onClick={(event) => navigateToMoment(event, moment.id)}
      className={`clip-poster clip-poster-${index + 1}`}
      aria-label={`Preview ${moment.title} in the interactive demo`}
    >
      <div className="clip-poster-top">
        <span>
          0{index + 1} / {topics[index]}
        </span>
        <AudioLines size={20} aria-hidden="true" />
      </div>
      <p className="clip-poster-caption">{captions[index]}</p>
      <div className="clip-poster-wave" aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => (
          <i
            key={i}
            style={
              {
                height: `${16 + ((i * 23 + index * 13) % 70)}%`,
                "--wave-delay": `${i * 4}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="clip-poster-bottom">
        <div>
          <strong>{moment.title}</strong>
          <span>{moment.timestamp} · Sample moment</span>
        </div>
        <span className="clip-poster-arrow">
          <ArrowUpRight size={20} aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}
