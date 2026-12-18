import { AudioLines, Check } from "lucide-react";
import { type DemoMoment } from "./demo-moments";

export function StoryCaptionScene({
  moment,
  wordIndex,
  original,
  onCompare,
}: {
  moment: DemoMoment;
  wordIndex: number;
  original: boolean;
  onCompare: () => void;
}) {
  const start = Math.floor(wordIndex / 3) * 3;
  const longestWord = Math.max(
    ...moment.words.slice(start, start + 3).map((word) => word.length),
  );
  return (
    <div className="story-finish" data-original={original}>
      <div className="story-output-card">
        <div className="story-output-top">
          <span>{original ? "THE CONVERSATION" : "THE VERTICAL CUT"}</span>
          <span>{original ? "16:9" : "9:16"}</span>
        </div>
        <div className="story-output-art" aria-hidden="true">
          <AudioLines />
          <div className="story-output-orbit" />
        </div>
        <div
          className="story-output-words"
          aria-label="Sample captions"
          style={
            original
              ? undefined
              : { fontSize: `min(27px, ${145 / longestWord}cqw)` }
          }
        >
          {(original ? moment.words : moment.words.slice(start, start + 3)).map(
            (word, index) => (
              <span
                key={`${moment.id}-${original}-${original ? index : start + index}`}
                data-current={!original && start + index === wordIndex}
              >
                {word}
              </span>
            ),
          )}
        </div>
        <div className="story-output-bottom">
          <span>{moment.title}</span>
          <span>{moment.duration}</span>
        </div>
      </div>
      <div className="story-finish-details">
        <span className="story-result-mark">
          <Check size={20} aria-hidden="true" />
        </span>
        <strong>
          The story.
          <br />
          Without the scroll.
        </strong>
        <p>
          Focused framing.
          <br />
          Words you can follow.
          <br />A moment of its own.
        </p>
        <button type="button" aria-pressed={original} onClick={onCompare}>
          {original ? "See the vertical cut" : "Compare with the source"}
        </button>
      </div>
    </div>
  );
}
