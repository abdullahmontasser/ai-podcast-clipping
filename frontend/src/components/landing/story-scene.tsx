import { type DemoMoment } from "./demo-moments";
import { type CSSProperties } from "react";
import { StoryMorph } from "./story-morph";
import { STORY_CHAPTERS } from "./use-demo-story";

interface StorySceneProps {
  chapter: number;
  progress: number;
  moment: DemoMoment;
  wordIndex: number;
  speaker: "hostA" | "hostB";
  original: boolean;
  onSpeaker: (speaker: "hostA" | "hostB") => void;
  onCompare: () => void;
  onChapter: (index: number) => void;
}

export function StoryScene({
  chapter,
  progress,
  moment,
  wordIndex,
  speaker,
  original,
  onSpeaker,
  onCompare,
  onChapter,
}: StorySceneProps) {
  return (
    <div
      className="story-scene"
      data-chapter={chapter}
      style={{ "--chapter": chapter } as CSSProperties}
    >
      <nav className="story-chapters" aria-label="Demo chapters">
        {STORY_CHAPTERS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-current={chapter === index ? "step" : undefined}
            onClick={() => onChapter(index)}
          >
            <span>0{index + 1}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="story-scene-meta">
        <span>{moment.title}</span>
        <span>
          {original
            ? "Source · 16:9"
            : chapter === 2
              ? "Vertical clip · 9:16"
              : "Sample episode · 48:32"}
        </span>
      </div>
      <StoryMorph
        progress={progress}
        speaker={speaker}
        moment={moment}
        wordIndex={wordIndex}
        original={original}
      />
      <div className="story-scene-controls">
        <div
          className="story-speaker-picker"
          data-speaker={speaker}
          role="group"
          aria-label="Preview speaker"
        >
          {(["hostA", "hostB"] as const).map((host) => (
            <button
              key={host}
              type="button"
              aria-pressed={speaker === host}
              onClick={() => onSpeaker(host)}
            >
              {host === "hostA" ? "Host A" : "Host B"}
            </button>
          ))}
        </div>
        <button
          className="story-compare"
          type="button"
          aria-pressed={original}
          disabled={chapter !== 2}
          onClick={onCompare}
        >
          {original ? "Show vertical clip" : "Compare source"}
        </button>
      </div>
    </div>
  );
}
