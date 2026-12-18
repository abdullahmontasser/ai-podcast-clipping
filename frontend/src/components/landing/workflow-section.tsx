const steps = [
  [
    "Upload your episode",
    "Choose a landscape MP4 up to 500 MB in your dashboard.",
  ],
  [
    "Follow the edit",
    "AI picks complete moments, frames the speaker and adds captions. Check the processing queue for updates.",
  ],
  [
    "Download your clips",
    "Open My Clips to preview and download vertical MP4s for Shorts, Reels or TikTok.",
  ],
];

export function WorkflowSection() {
  return (
    <section
      id="workflow"
      className="mx-auto grid max-w-[1440px] gap-8 px-[5vw] lg:grid-cols-2"
    >
      <h2 className="self-start text-4xl leading-none sm:text-5xl lg:sticky lg:top-24">
        How it works
      </h2>
      <ol>
        {steps.map(([title, description], index) => (
          <li
            key={title}
            className="grid grid-cols-[3rem_1fr] border-t border-white/20 py-5 first:border-0 first:pt-0 last:pb-0"
          >
            <span
              aria-hidden="true"
              className="font-mono text-lg text-[#d2fc62]"
            >
              0{index + 1}
            </span>
            <div>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-2 max-w-lg leading-relaxed text-[#c7c8bf]">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
