import { ArrowDown } from "lucide-react";
import { DEMO_MOMENTS, type DemoMoment } from "./demo-moments";

export function StoryWave({ count = 80 }: { count?: number }) {
  return (
    <div className="story-wave" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <i
          key={index}
          style={{
            height: `${12 + ((index * 29 + (index % 7) * 13) % 88)}%`,
            animationDelay: `${(index % 9) * -0.12}s`,
          }}
        />
      ))}
    </div>
  );
}

export function StoryDiscoverScene({
  progress,
  moment,
  onMoment,
}: {
  progress: number;
  moment: DemoMoment;
  onMoment: (id: string) => void;
}) {
  return (
    <div className="story-discover">
      <div className="story-timecodes" aria-hidden="true">
        <span>00:00</span>
        <span>12:00</span>
        <span>24:00</span>
        <span>36:00</span>
        <span>48:32</span>
      </div>
      <div className="story-source-wave">
        <StoryWave />
        <div
          className="story-scan"
          style={{ left: `${Math.min(97, progress * 3)}%` }}
          aria-hidden="true"
        />
        {DEMO_MOMENTS.map((item, index) => (
          <button
            key={item.id}
            className="story-moment-region"
            style={{ left: `${18 + index * 29}%` }}
            aria-label={`Select ${item.title}`}
            aria-pressed={item.id === moment.id}
            onClick={() => onMoment(item.id)}
          >
            <span>0{index + 1}</span>
          </button>
        ))}
      </div>
      <div className="story-selection-line">
        <ArrowDown size={24} aria-hidden="true" />
        <span>A complete thought. A cut worth keeping.</span>
      </div>
      <div className="story-found-moment">
        <span>SELECTED MOMENT / {moment.duration}</span>
        <strong>{moment.title}</strong>
        <p>{moment.timestamp}</p>
      </div>
    </div>
  );
}
