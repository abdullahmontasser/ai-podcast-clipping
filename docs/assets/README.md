# Showcase assets

The root README uses original SVG artwork and screenshots of the actual application. Assets use the product's charcoal, warm paper, and lime palette. Supporting blue identifies the payment callback in the service diagram. Dark and light versions use independent, opaque backgrounds and GitHub-compatible `<picture>` sources; the light asset is the fallback.

| Asset | Purpose |
| :--- | :--- |
| `hero-{dark,light}.svg` | Episode-to-cut concept and implemented output constraints |
| `features-{dark,light}.svg` | Speaker crop, caption timing, and no-face fallback schematics |
| `workflow-{dark,light}.svg` | Upload, queue, processing, and review handoffs |
| `architecture-{dark,light}.svg` | Logical service responsibilities and request paths |
| `pipeline-{dark,light}.svg` | Transcript selection, interval validation, tracking, and render lineage |
| `data-flow-{dark,light}.svg` | Durable media, product records, and temporary GPU intermediates |
| `product-home.webp` | Actual public landing page; 1440-pixel viewport, cropped to the navigation and complete hero |
| `product-story.webp` | Actual interactive illustration, caption chapter; 1440 × 940 CSS-pixel viewport |

## Regenerate

The diagrams are custom, self-contained SVGs with no JavaScript, remote fonts, linked images, animation, or `foreignObject`. They include accessible titles/descriptions and use portable font stacks. The artwork uses Archify-inspired source tracing and connected visual storytelling, with a bespoke composition for the README column. These custom illustrations are not Archify CLI exports and do not claim its validation receipts.

```bash
python3 docs/assets/generate.py
```

Python's standard library is sufficient. Both theme variants are generated from identical geometry and copy, with theme-specific color tokens. Edit the generator rather than the generated SVGs.

For screenshots, start the app and a dedicated Chrome instance with remote debugging enabled, then run:

```bash
node docs/assets/capture.mjs http://localhost:3000 http://localhost:9224
```

The capture script uses Node's built-in WebSocket API and Chrome's DevTools Protocol, not a rendering mock. It opens a dedicated tab, enables reduced motion for stable captures, waits for fonts and images, removes the temporary Next.js development overlay, takes WebP screenshots, and closes the tab. The home capture crops to the complete hero; the story capture uses the full viewport. No application source or account state is changed. The app was running on port 3001 during initial capture; pass the port used by your local server.

## Screenshot provenance

- Source: the running working tree's `/` route, captured locally on 2026-12-18.
- `product-home.webp` shows the hero and its sample speaker photography. The photographs already exist in `frontend/public/images/`; they are not newly generated documentation images.
- `product-story.webp` shows the public illustration's caption chapter. Its text and imagery are sample content, not a generated processing result.
- No database was seeded and no authenticated result, performance figure, customer, or usage metric was fabricated. The screenshots preserve the product's existing dark/light section design regardless of GitHub's theme.

## Source evidence

The README describes the current working tree. Service and processing claims were traced through the following production sources; presentation screenshots include pre-existing, uncommitted landing-page work. The documentation task does not modify that work.

| Claim or visual relationship | Evidence |
| :--- | :--- |
| Browser → S3, presigned upload, UUID prefix | [`s3.ts`](../../frontend/src/actions/s3.ts), [`dashboard-client.tsx`](../../frontend/src/components/dashboard-client.tsx) |
| MP4-only upload; 500 MiB; manual queue refresh | [`dashboard-client.tsx`](../../frontend/src/components/dashboard-client.tsx) |
| Authenticated event dispatch and owned playback | [`generation.ts`](../../frontend/src/actions/generation.ts) |
| Credit gate; user concurrency; Modal HTTP request; S3 result listing; database writes | [`functions.ts`](../../frontend/src/inngest/functions.ts) |
| NextAuth credentials; JWT sessions | [`config.ts`](../../frontend/src/server/auth/config.ts) |
| User/upload/clip relations, initial credits, payment deduplication table | [`schema.prisma`](../../frontend/prisma/schema.prisma) |
| Signup creates a Stripe customer | [`auth.ts`](../../frontend/src/actions/auth.ts) |
| One-time Checkout and verified, paid event crediting | [`stripe.ts`](../../frontend/src/actions/stripe.ts), [`Stripe route`](../../frontend/src/app/api/webhooks/stripe/route.ts) |
| CUDA 12.4 / Python 3.12 image; L40S; timeout; Torch volume | [`main.py`](../../backend/main.py) |
| WhisperX large-v2; English alignment; Gemini candidates and prompt | [`main.py`](../../backend/main.py), `load_model`, `transcribe_video`, `identify_moments` |
| Finite timestamps, duration and source bounds; first five valid moments | [`main.py`](../../backend/main.py), `process_video` |
| Scene/face detection, tracks, audio-visual speaker scoring | [`Columbia_test.py`](https://github.com/Junhua-Liao/LR-ASD/blob/1b6dcd2d8fc2895683de6508ec6294ec47d388ca/Columbia_test.py), [`Model.py`](https://github.com/Junhua-Liao/LR-ASD/blob/1b6dcd2d8fc2895683de6508ec6294ec47d388ca/model/Model.py), pinned to the ASD gitlink revision |
| TalkSet-finetuned weights; per-clip processing | [`main.py`](../../backend/main.py), `process_clip` |
| Smoothed highest nonnegative face score; crop/blurred fallback | [`main.py`](../../backend/main.py), `create_vertical_video` |
| 1080 × 1920, 25 fps; word-timed groups; Anton; S3 uploads | [`main.py`](../../backend/main.py), `create_vertical_video`, `create_subtitles_with_ffmpeg`, `process_clip` |
| Illustration rather than generated demo media | [`interactive-demo-section.tsx`](../../frontend/src/components/landing/interactive-demo-section.tsx), [`studio-examples.tsx`](../../frontend/src/components/landing/studio-examples.tsx) |
| Dependencies, runtime scripts, environment validation | [`package.json`](../../frontend/package.json), [`env.js`](../../frontend/src/env.js), [`requirements.txt`](../../backend/requirements.txt) |

The service diagram is a logical view, not an infrastructure inventory: deployment hosting is not specified in this repository. Its arrows show initiated operations, with responses carried by those connections. The data diagram shows product relations rather than a complete ERD; it deliberately omits authentication tables and the unused `Post` model. Waveforms, framing boxes, and caption phrases in the custom artwork are illustrative, not measurements or extracted video frames.
