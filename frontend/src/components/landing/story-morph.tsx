import { useId } from "react";
import { type DemoMoment } from "./demo-moments";
import { useControlSpring } from "./use-motion";

const BARS = [
  22, 34, 18, 42, 60, 38, 76, 45, 28, 55, 70, 40, 82, 50, 32, 62, 44, 74, 36,
  58, 86, 48, 30, 66, 42, 78, 52, 35, 68, 46, 80, 56, 38, 72, 48, 64,
];
const lerp = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;
const range = (value: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (value - start) / (end - start)));

export function StoryMorph({
  progress,
  speaker,
  moment,
  wordIndex,
  original,
}: {
  progress: number;
  speaker: "hostA" | "hostB";
  moment: DemoMoment;
  wordIndex: number;
  original: boolean;
}) {
  const id = useId().replaceAll(":", "");
  const speakerPosition = useControlSpring(speaker === "hostB" ? 1 : 0);
  const sourceComparison = useControlSpring(original ? 1 : 0);
  // The same aperture grows from audio to a wide frame, then crops to 9:16.
  // Geometry is a pure function of scroll position, including reverse travel.
  const frame = range(progress, 18, 42);
  const output = (1 - sourceComparison) * range(progress, 58, 74);
  const width = lerp(lerp(480, 512, frame), 162, output);
  const height = lerp(lerp(112, 288, frame), 288, output);
  const x = (600 - width) / 2;
  const y = (340 - height) / 2;
  const activeX = lerp(44, 300, speakerPosition);
  const imageX = lerp(44, lerp(172, -84, speakerPosition), output);
  const trackingX = lerp(activeX + 47, 219, output);
  const phraseStart = Math.floor(wordIndex / 3) * 3;
  const phrase = moment.words.slice(phraseStart, phraseStart + 3);

  return (
    <div className="story-morph" data-progress={progress}>
      <svg
        viewBox={`${output * 120} 0 ${600 - output * 240} 340`}
        role="img"
        aria-label={
          progress < 18
            ? `Audio highlight: ${moment.title}`
            : `${speaker === "hostA" ? "Host A" : "Host B"}, ${output === 1 ? "vertical clip with captions" : "speaker detection frame"}`
        }
      >
        <defs>
          <clipPath id={`${id}-aperture`}>
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              rx={lerp(6, 14, output)}
            />
          </clipPath>
          <clipPath id={`${id}-reveal`}>
            <rect
              x="0"
              y={170 - frame * 170}
              width="600"
              height={frame * 340}
            />
          </clipPath>
          <clipPath id={`${id}-caption`}>
            <rect
              x="219"
              y={314 - output * 110}
              width="162"
              height={output * 110}
            />
          </clipPath>
        </defs>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={lerp(6, 14, output)}
          fill="#20231b"
        />
        <g clipPath={`url(#${id}-aperture)`}>
          <g clipPath={`url(#${id}-reveal)`}>
            <image
              href="/images/host-a-portrait.jpg"
              x={imageX}
              y="26"
              width="256"
              height="288"
              preserveAspectRatio="xMidYMid slice"
            />
            <image
              href="/images/host-b-portrait.jpg"
              x={imageX + 256}
              y="26"
              width="256"
              height="288"
              preserveAspectRatio="xMidYMid slice"
            />
            <rect
              x={trackingX}
              y="52"
              width="162"
              height={lerp(212, 240, output)}
              rx="5"
              fill="none"
              stroke="#d2fc62"
              strokeWidth="1.5"
            />
            <rect x={trackingX} y="52" width="90" height="20" fill="#d2fc62" />
            <text
              x={trackingX + 8}
              y="66"
              fill="#121310"
              fontSize="9"
              fontWeight="700"
            >
              {speaker === "hostA" ? "HOST A" : "HOST B"} · TRACKED
            </text>
          </g>
          <g className="story-morph-wave">
            {BARS.map((bar, index) => {
              const barHeight = lerp(bar, 3 + bar * 0.1, frame);
              return (
                <rect
                  key={index}
                  x={lerp(80 + index * 12.5, 238 + index * 3.4, output)}
                  y={lerp(170, 300, frame) - barHeight / 2}
                  width={lerp(5, 2, output)}
                  height={barHeight}
                  rx="2"
                  fill={index > 12 && index < 24 ? "#d2fc62" : "#9ba18d"}
                />
              );
            })}
          </g>
          <g clipPath={`url(#${id}-caption)`}>
            <rect
              x="219"
              y="204"
              width="162"
              height="110"
              fill="#121310"
              fillOpacity="0.85"
            />
            {phrase.map((word, index) => (
              <text
                key={`${phraseStart}-${index}`}
                className="story-caption-word"
                data-current={phraseStart + index === wordIndex}
                x="300"
                y={231 + index * 24}
                textAnchor="middle"
                fontSize="18"
                fontWeight="750"
                fill={phraseStart + index === wordIndex ? "#d2fc62" : "#edece2"}
              >
                {word}
              </text>
            ))}
          </g>
        </g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={lerp(6, 14, output)}
          fill="none"
          stroke="#d2fc62"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
