import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    question: "What can I upload?",
    answer:
      "Choose an MP4 up to 500 MB per recording. If your episode is larger, export a smaller MP4 before uploading.",
  },
  {
    question: "What if my upload fails?",
    answer:
      "Check your connection and file size, then refresh the processing queue. If the episode isn’t already queued or processing, select the MP4 and choose Upload and Generate Clips again.",
  },
  {
    question: "Where can I check progress?",
    answer:
      "Open Upload & Queue in your dashboard and select Refresh. When processing finishes, open My Clips to preview or download your videos.",
  },
  {
    question: "What happens when nobody is in frame?",
    answer:
      "When the tracker can’t find an active speaker, the clip shows a centered wide shot over a blurred background.",
  },
  {
    question: "Can I turn off captions after downloading?",
    answer:
      "The words are part of the exported video. They stay visible even when a viewer watches with the sound off.",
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
          <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
            <h2
              id="faq-heading"
              className="text-4xl leading-[1.02] font-bold tracking-[-0.03em] sm:text-5xl"
            >
              Frequently asked questions
            </h2>
          </div>

          {/* Right Native <details> Accordion */}
          <div className="editorial-accordion divide-y divide-black/12 border-y border-black/12 lg:col-span-8">
            {FAQ_ITEMS.map((item, idx) => (
              <details
                key={item.question}
                className="group py-1"
                open={idx === 0}
              >
                <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-5 text-left text-base font-semibold text-[#111215] transition-colors hover:text-[#283A14] focus-visible:ring-2 focus-visible:ring-[#283A14] focus-visible:outline-none sm:text-lg [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-[#283A14] transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <div className="accordion-content pr-8 pb-5 text-sm leading-relaxed text-[#45474D] sm:text-base">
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
