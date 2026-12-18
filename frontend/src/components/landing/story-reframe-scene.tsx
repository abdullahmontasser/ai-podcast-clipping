import { AudioLines, ScanFace } from "lucide-react";

function SpeakerGlyph({ active, name }: { active: boolean; name: string }) {
  return (
    <div className="story-speaker" data-active={active}>
      <svg viewBox="0 0 160 180" fill="none" aria-hidden="true">
        <circle cx="80" cy="53" r="29" fill="currentColor" />
        <path d="M23 165v-33a57 57 0 0 1 114 0v33H23Z" fill="currentColor" />
        <path
          d="M68 75v28a12 12 0 0 0 24 0V75"
          stroke="var(--studio-ink)"
          strokeWidth="4"
        />
        <rect
          x="70"
          y="66"
          width="20"
          height="32"
          rx="10"
          fill="var(--studio-ink)"
        />
        <path
          d="M80 116v20m-12 0h24"
          stroke="var(--studio-ink)"
          strokeWidth="4"
        />
      </svg>
      <span>
        {name} <span>{active ? "Speaking" : "Listening"}</span>
      </span>
    </div>
  );
}

export function StoryReframeScene({
  speaker,
  onSpeaker,
}: {
  speaker: "hostA" | "hostB";
  onSpeaker: (speaker: "hostA" | "hostB") => void;
}) {
  return (
    <div className="story-reframe">
      <div className="story-speaker-stage" data-speaker={speaker}>
        <SpeakerGlyph active={speaker === "hostA"} name="HOST A" />
        <SpeakerGlyph active={speaker === "hostB"} name="HOST B" />
        <div className="story-focus-frame" aria-hidden="true">
          <span>
            <ScanFace size={12} /> 9:16 / IN FOCUS
          </span>
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className="story-source-label">16:9 / FULL CONVERSATION</span>
      </div>
      <div
        className="story-speaker-controls"
        aria-label="Choose the active speaker"
      >
        {(["hostA", "hostB"] as const).map((host, index) => (
          <button
            key={host}
            type="button"
            aria-pressed={speaker === host}
            onClick={() => onSpeaker(host)}
          >
            <AudioLines size={16} aria-hidden="true" /> Host{" "}
            {index === 0 ? "A" : "B"}
          </button>
        ))}
      </div>
      <p className="story-scene-hint">
        Switch the voice. Watch the frame follow.
      </p>
    </div>
  );
}
