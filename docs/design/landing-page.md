# Landing page interaction contract

## Goal
Help a visitor understand the source-to-clip transformation, explore it without an account, then start clipping. Keep the page concise while making output examples visible.

## Reference evidence
- OpusClip homepage (https://www.opus.pro/): product transformation and a primary creation action lead the hierarchy; feature demonstrations support the promise.
- Descript homepage (https://www.descript.com/): editing concepts are explained through product context and concise feature copy.
- Existing product: charcoal, warm paper, lime accents, condensed editorial headlines and studio photography. Preserve this language rather than adopting either reference's branding.

## Decisions
- Keep the hero and one primary sign-up action.
- Make the demo an explicitly labeled, silent illustration, with user-initiated playback, pause, restart, seeking and source/output comparison.
- Simulate speaker changes alongside caption progress. Stop playback at the end; pause when the demo leaves the viewport or the document is hidden.
- Expose three typographic caption studies in a compact gallery instead of hiding the entire visual section behind a select. Avoid repeating studio photographs; replace the hero source photo and closing background with waveform graphics.
- Let each gallery example deep-link to its matching demo moment.
- Stack the demo at narrow widths, constrain vertical output size, and preserve native controls and visible keyboard focus.
- Respect reduced-motion preferences. No autoplay, invented performance scores, simulated processing claims, or decorative video-play controls.

## Media limitation
The repository currently contains studio stills and no demo video. The interactive sample must identify itself as an illustration, not present animated captions as real video playback. A real source and generated MP4 can replace the sample later.

## Verification
- `npm run check`: ESLint and TypeScript passed.
- Browser checks: gallery moment selection, original/vertical toggle, animated playback control and keyboard seeking.
- Responsive viewport checks: 320, 768, 1024 and 1440 CSS pixels; no horizontal document overflow.
- Browser console: no warnings or errors observed during verification.
- No automated accessibility audit was available; native buttons, range controls, heading structure and focus styles were reviewed.

## Motion storytelling revision
The demo uses no photography or video. A single stage tells three chapters: discover a complete moment in an illustrated episode waveform, reframe an abstract two-speaker conversation, then reveal a typographic vertical caption study. The waveform is decorative, not measured audio. Source comparison uses the complete sample sentence; the output shows caption groups.

Playback is user-initiated and lasts about twelve seconds. Visitors can pause, restart, scrub, choose chapters, select sample moments and switch speakers. Playback stops off-screen or when the document becomes hidden. Reduced-motion mode uses manual chapter advancement and removes transitions, waveform movement and kinetic text. Existing gallery deep links continue to select the matching moment.

### Motion revision validation
- `npm run check` passed after the motion story changes.
- Browser verified: complete playback to 100% and replay state; restart; direct chapter selection; keyboard seeking; moment selection; speaker switching; original/output comparison; repeated gallery deep links; pause when scrolled off-screen.
- No images render inside the demo. Caption groups fit without clipping, including long words at 320px. Document overflow checked at 320, 768, 1024 and 1440px.
- No runtime errors observed. Development Fast Refresh emitted reload notices while modules were split.
- Reduced-motion handling was reviewed in the hook and CSS; system preference emulation and an automated accessibility audit were not available in the browser tools.

## Scroll-driven story revision
The demo now derives its progress from native page scrolling. A sticky story panel remains in view for 1.8 viewport heights of scrolling when it fits below the navigation. Short viewports use normal document flow so controls cannot become trapped off-screen. A ResizeObserver recalculates the layout after viewport or content changes.

All three scenes remain mounted in a shared grid. The outgoing and incoming scenes crossfade over an eight-percent scroll interval, with small translation and scale changes. The same transition reverses when scrolling upward. Updates use passive scroll listeners and a short requestAnimationFrame interpolation that stops at rest and is cleaned up on unmount. There is no timed playback or required play button.

Chapter navigation, restart, and keyboard seeking move the page to the matching position. Moment deep links remain supported. In reduced-motion mode there is no sticky scroll distance or automatic progress: native chapter controls and the slider provide manual exploration with static transitions.

Validation: ESLint and TypeScript passed. Browser checked native downward/upward scrolling, sticky alignment, chapter jumps, keyboard seeking to 100%, source comparison, restart and gallery deep links. Responsive checks included 320px short-screen fallback, 390px mobile pinning, 768px, 1024px and 1440px; no horizontal document overflow observed. No browser runtime errors observed. Reduced-motion behavior was reviewed in code; preference emulation was not available.
