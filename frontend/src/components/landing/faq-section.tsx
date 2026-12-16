import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    question: "What video formats are supported for upload?",
    answer:
      "You can upload MP4 video files (video/mp4). Files are uploaded directly from your browser to AWS S3 using secure presigned URLs.",
  },
  {
    question: "What is the maximum upload file size?",
    answer:
      "The upload interface supports MP4 files up to 500 MB per recording.",
  },
  {
    question: "How does active speaker tracking work?",
    answer:
      "The Modal GPU pipeline runs face detection and audio-visual active speaker detection across the clip frames, smoothing speaker scores to center the 9:16 crop on whoever is speaking. If no active face is detected, it falls back to a centered wide frame over a blurred vertical background.",
  },
  {
    question: "What resolution and aspect ratio are generated clips?",
    answer:
      "Every generated clip is rendered as a 1080 × 1920 (9:16) vertical MP4 video, ready for YouTube Shorts, Instagram Reels, and TikTok.",
  },
  {
    question: "How are captions generated and styled?",
    answer:
      "WhisperX transcribes your audio with word-level timestamps. Those timestamps are converted into styled .ass subtitles using pysubs2 (with the Anton typeface) and burned directly into the rendered vertical video with FFmpeg.",
  },
  {
    question: "How do processing and downloading work?",
    answer:
      "After your MP4 finishes uploading to S3, an Inngest background workflow triggers our serverless GPU pipeline on Modal. Once processing finishes, your generated clips appear in the dashboard where you can preview or download them directly.",
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="surface-light relative py-24 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Editorial Heading */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#283A14]">
              FAQ
            </span>
            <h2
              id="faq-heading"
              className="text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl"
            >
              Questions, answered.
            </h2>
            <p className="text-base leading-relaxed text-[#45474D]">
              Clear technical answers about supported formats, speaker tracking,
              captions, and exports.
            </p>
          </div>

          {/* Right Native <details> Accordion */}
          <div className="lg:col-span-8 editorial-accordion divide-y divide-black/12 border-y border-black/12">
            {FAQ_ITEMS.map((item, idx) => (
              <details key={item.question} className="group py-1" open={idx === 0}>
                <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-semibold text-[#111215] transition-colors hover:text-[#283A14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283A14] rounded-sm sm:text-lg [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-[#283A14] transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <div className="accordion-content pb-5 pr-8 text-sm leading-relaxed text-[#45474D] sm:text-base">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
