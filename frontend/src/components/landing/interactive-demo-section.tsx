"use client";

import { type CSSProperties } from "react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { DEMO_MOMENTS } from "./demo-moments";
import { STORY_CHAPTERS, useDemoStory } from "./use-demo-story";
import { StoryScene } from "./story-scene";
import "./story.css";

export function InteractiveDemoSection() {
  const story = useDemoStory();
  const chapter = STORY_CHAPTERS[story.chapter]!;
  return (
    <section
      ref={story.sectionRef}
      id="demo"
      className="surface-light story-section"
      aria-labelledby="demo-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="demo-heading">
          <h2 id="demo-heading">
            The long take.
            <br />
            The good part.
          </h2>
          <p>
            Follow one conversation through three small transformations. You’re
            in control of the cut. Scroll to see it unfold.
          </p>
        </div>
        <div
          ref={story.trackRef}
          className="story-scroll-track"
          data-pinned={story.pinned}
          style={
            {
              height: story.trackHeight,
              "--story-panel-height": `${story.panelHeight}px`,
              "--story-distance": `${story.distance}px`,
            } as CSSProperties
          }
        >
          <div ref={story.panelRef} className="story-sticky-content">
            <StoryScene
              chapter={story.chapter}
              progress={story.visualProgress}
              moment={story.moment}
              wordIndex={story.wordIndex}
              speaker={story.speaker}
              original={story.original}
              onSpeaker={story.setSpeaker}
              onCompare={() => story.setOriginal(!story.original)}
              onChapter={(index) => story.seek([0, 50, 84][index]!)}
            />
            <div className="story-playback">
              <button
                type="button"
                className="story-restart"
                aria-label="Restart story"
                onClick={() => story.seek(0)}
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
              <div className="story-scrubber">
                <label htmlFor="story-progress">
                  {story.pinned
                    ? "Explore the story"
                    : "Choose a chapter or drag to explore"}
                  <span>{Math.round(story.progress)}%</span>
                </label>
                <input
                  id="story-progress"
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(story.progress)}
                  aria-valuetext={`${chapter.label}, ${Math.round(story.progress)}%`}
                  onChange={(event) => story.seek(Number(event.target.value))}
                />
              </div>
              <ArrowDown
                className="story-scroll-cue"
                size={18}
                aria-hidden="true"
              />
            </div>
          </div>
          <div className="story-scroll-steps">
            {STORY_CHAPTERS.map((item, index) => (
              <section
                className="story-scroll-step"
                key={item.label}
                aria-labelledby={`story-step-${index}`}
              >
                <div className="story-scroll-step-copy">
                  <span className="story-step-number">
                    0{index + 1} / {item.label}
                  </span>
                  <h3 id={`story-step-${index}`}>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </section>
            ))}
          </div>
        </div>
        <div className="story-footnote">
          <p>
            Interactive illustration using sample imagery. No upload needed.
          </p>
          <label htmlFor="story-moment">
            Try another moment
            <select
              id="story-moment"
              value={story.moment.id}
              onChange={(event) => {
                story.selectMoment(event.target.value);
                story.seek(0);
              }}
            >
              {DEMO_MOMENTS.map((moment) => (
                <option key={moment.id} value={moment.id}>
                  {moment.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <span className="sr-only" role="status">
          Chapter {story.chapter + 1}: {chapter.label}. {story.moment.title}.
        </span>
      </div>
    </section>
  );
}
