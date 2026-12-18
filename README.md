<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-light.svg">
  <img src="docs/assets/hero-light.svg" alt="AI Podcast Clipper — Long form. Short cuts. Turn podcast episodes into captioned vertical clips, with AI moment selection and active speaker reframing." width="1200">
</picture>

<h1 align="center">AI Podcast Clipper</h1>

<p align="center">
  <strong>One episode. A new set of first cuts.</strong><br>
  An AI-assisted workflow for finding complete moments, following the speaker,<br>
  and turning long recordings into captioned vertical video you can review.
</p>

<p align="center">
  <a href="#the-product">Explore the product</a> ·
  <a href="#system-architecture">See the architecture</a> ·
  <a href="#quick-start">Run it yourself</a> ·
  <a href="#deployment">Deploy</a>
</p>

---

## The good part is in there.

A full podcast episode contains more than one story worth sharing. Finding those moments, cropping a conversation for a phone screen, and timing subtitles all take separate editing passes.

AI Podcast Clipper brings those passes into one upload-to-review workflow. **WhisperX** creates a word-aligned transcript. **Gemini** proposes Q&A and story moments. An **active speaker model** guides the vertical crop, and **FFmpeg** renders captioned MP4s. The web dashboard keeps uploads, processing status, credits, and finished clips together.

| The editing task | What the code does |
| :--- | :--- |
| Find a complete thought | Ask Gemini for self-contained Q&A/story segments; validate timestamp bounds and a 30–60 second duration. |
| Fit a landscape conversation to a phone | Use face tracks and audio-visual speaker scores to position a 1080 × 1920 crop. |
| Make the words readable | Burn in Anton subtitles in groups of up to five words, timed from the aligned transcript. |
| Get the cut back to the creator | Store MP4s in S3 and expose signed playback/download URLs through the dashboard. |

## The product

<img src="docs/assets/product-home.webp" alt="Actual AI Podcast Clipper landing page: Long form. Short cuts. headline, signup and demo links, and a vertical speaker preview." width="1440">

<sub>Screenshot of the running application. The landing page uses sample photography and illustrative media; it is not evidence of a generated clip.</sub>

### Find the moment. Follow the voice. Keep the words.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/features-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/features-light.svg">
  <img src="docs/assets/features-light.svg" alt="Feature schematics: an active-speaker crop within a landscape source and a vertical frame with grouped, word-timed captions. No usable face score triggers a centered image over a blurred background." width="1200">
</picture>

- **AI moment selection.** WhisperX `large-v2` transcribes the recording and aligns words. Gemini reads the resulting timestamps and proposes complete moments. The backend validates each interval and processes at most five.
- **Speaker-aware framing.** S3FD detects faces; the LR-ASD pipeline uses TalkSet-finetuned weights to score active speakers. The renderer follows the highest smoothed score when it is nonnegative, with a blurred-background fallback when there is no usable face.
- **Captions in the render.** Word timestamps become grouped ASS subtitles. FFmpeg burns the white Anton captions into the video, so they travel with the MP4.
- **A working creator workspace.** Upload one MP4 at a time, inspect the queue, manually refresh its status, preview completed clips, and download them. The browser upload limit is 500 MiB.
- **Accounts and credit packs.** Email/password authentication, user-owned uploads and clips, and one-time Stripe Checkout purchases. Signed, deduplicated Stripe webhooks add credits to the account.

<details>
<summary><strong>See the interactive product story</strong></summary>

<br>
<img src="docs/assets/product-story.webp" alt="Actual interactive demonstration in the landing page, with Discover, Reframe and Caption chapter controls, a sample conversation, and source comparison controls." width="1440">

The public demo lets visitors explore discovery, reframing, and captioning without uploading. Its sample moments and graphics are illustrations. The production path runs through the authenticated dashboard and GPU backend.

</details>

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/workflow-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/workflow-light.svg">
  <img src="docs/assets/workflow-light.svg" alt="Four steps: upload an MP4 directly to S3; queue a credit-checked Inngest job; process moments on Modal; refresh the dashboard to review and download clips." width="1200">
</picture>

1. **Upload.** An authenticated Server Action creates an upload record and a presigned S3 URL. The browser sends the MP4 directly to S3, then emits `process-video-events` through a second Server Action.
2. **Queue.** Inngest reads the owner's credits, marks the upload `processing`, and calls the Modal endpoint with `{ "s3_key": "…" }` and a bearer token. Its concurrency setting allows one run per event user at a time.
3. **Process.** Modal downloads the source, transcribes and aligns its audio, selects valid moments, then reframes, captions, and uploads each output under the source's S3 prefix.
4. **Review.** After Modal returns, Inngest discovers output objects, creates `Clip` records, deducts credits, and marks the upload `processed`. Refresh the dashboard to see the results; playback uses time-limited S3 URLs.

## System architecture

The application separates the interactive web experience from the GPU work. **Next.js owns the user workflow; Inngest coordinates the job; Modal owns media processing.** S3 holds media bytes, while PostgreSQL holds application records.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/architecture-light.svg">
  <img src="docs/assets/architecture-light.svg" alt="Architecture: browser sends authenticated requests to Next.js and media directly to S3. Next.js reads and writes PostgreSQL through Prisma and sends events to Inngest. Inngest checks credits, calls Modal with a bearer token, lists output objects in S3, and writes results to PostgreSQL. Modal reads and writes S3 and calls Gemini. Stripe sends verified payment webhooks to Next.js." width="1200">
</picture>

| Boundary | Responsibility | Source |
| :--- | :--- | :--- |
| Browser ↔ S3 | Direct presigned upload; signed clip playback | [Upload action](frontend/src/actions/s3.ts), [dashboard client](frontend/src/components/dashboard-client.tsx), [playback action](frontend/src/actions/generation.ts) |
| Next.js ↔ PostgreSQL | Credentials authentication, user ownership, uploads, clips, and credits through Prisma | [Auth configuration](frontend/src/server/auth/config.ts), [schema](frontend/prisma/schema.prisma) |
| Next.js → Inngest → Modal | Event dispatch, credit gate, status writes, and an authenticated HTTP request that waits for processing to return | [Generation action](frontend/src/actions/generation.ts), [Inngest workflow](frontend/src/inngest/functions.ts) |
| Modal ↔ S3 / Gemini | Source download, AI/media processing, and output upload | [GPU backend](backend/main.py) |
| Stripe → Next.js → PostgreSQL | Verify paid Checkout events and transactionally add credits with an event-ID deduplication record | [Checkout action](frontend/src/actions/stripe.ts), [webhook](frontend/src/app/api/webhooks/stripe/route.ts) |

## Inside the AI pipeline

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/pipeline-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/pipeline-light.svg">
  <img src="docs/assets/pipeline-light.svg" alt="AI and media pipeline: source MP4 to 16 kHz mono audio to WhisperX word alignment to Gemini timestamp proposals and validation. Each of up to five moments is cut, face-tracked and scored, rendered vertically, captioned using the original word timings, and uploaded to S3." width="1200">
</picture>

The transcript serves two jobs: **it gives Gemini context for selection and supplies timing for captions.** Gemini returns timestamp proposals, not rendered video. Audio-visual speaker detection runs separately on each selected cut and guides the crop.

| Stage | Actual implementation |
| :--- | :--- |
| Prepare | Download the source from S3; extract 16 kHz mono PCM audio with FFmpeg. |
| Understand | Run WhisperX `large-v2` on CUDA in float16; align using the English alignment model. |
| Select | Discover available Gemini models, try supported candidates, and parse their timestamp JSON. The prompt requests non-overlapping Q&A/story segments at sentence boundaries. |
| Validate | Reject invalid types, nonfinite values, out-of-range timestamps, and durations outside 30–60 seconds. Take the first five valid proposals. Non-overlap and sentence boundaries remain prompt instructions. |
| Track | Cut each segment; run scene detection, S3FD face detection, face tracking, and LR-ASD scoring with `finetuning_TalkSet.model`. |
| Reframe | Smooth each face's scores over a local window; choose the highest usable score and crop horizontally. Without a usable face, center the resized source over a blurred background. |
| Finish | Render 1080 × 1920 video at 25 fps, combine with audio, burn in grouped subtitles, and upload `clip_0.mp4` through at most `clip_4.mp4`. |

### Data that survives the job

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/data-flow-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/data-flow-light.svg">
  <img src="docs/assets/data-flow-light.svg" alt="Data ownership: S3 stores a UUID prefix containing original.mp4 and rendered clip files. PostgreSQL stores the User, UploadedFile and Clip relations, plus processed Stripe event IDs. Transcripts, face tracks and subtitle files are temporary Modal working files." width="1200">
</picture>

The persistent product chain is `User → UploadedFile → Clip`, with clips also belonging directly to a user. Media objects live under a UUID prefix in S3. Transcripts, face tracks, scores, intermediate frames, and ASS subtitles live in the Modal run directory, which is removed after successful processing. A separate Modal volume mounts the Torch model cache at `/root/.cache/torch`.

## Technology stack

| Layer | Technologies | Why they are here |
| :--- | :--- | :--- |
| Product | Next.js 15.2, React 19, TypeScript | App Router pages, Server Actions, dashboard, and API routes |
| Interface | Tailwind CSS 4, Radix UI, Lucide, Geist | Accessible UI primitives and the public product presentation |
| Identity | NextAuth v5 beta, Prisma adapter, bcryptjs, Zod | Credentials login, JWT sessions, password hashing, and signup validation |
| Application data | PostgreSQL, Prisma 6 | Users, uploads, clips, credit balances, and processed payment events |
| Storage | AWS S3, AWS SDK v3 | Direct uploads, source/output storage, signed playback URLs |
| Orchestration | Inngest | Event-triggered steps and per-user concurrency |
| GPU runtime | Modal, Python 3.12, CUDA 12.4, NVIDIA L40S | Containerized AI inference and media processing |
| Speech & selection | WhisperX, Google Gen AI SDK | Word-aligned transcription and transcript-based moment proposals |
| Vision & rendering | PyTorch, LR-ASD, S3FD, OpenCV, FFmpeg, ffmpegcv, pysubs2 | Speaker detection, vertical framing, audio muxing, and burned subtitles |
| Payments | Stripe Checkout & webhooks | One-time packs of 50, 150, or 500 credits |

## Quick start

This is a multi-service application. The web app runs locally; the video pipeline runs on Modal's GPU infrastructure.

### Prerequisites

- Node.js 20+ and npm; Python 3.12 for the Modal CLI.
- PostgreSQL and an AWS S3 bucket configured for browser `PUT` requests from your app's origin.
- Modal, Gemini, and Stripe accounts. Stripe test credentials work for local account creation and billing.
- The files and model weights in `backend/asd/`, including its S3FD detector assets. That path is recorded as a Git gitlink, but this repository has no `.gitmodules` mapping: a fresh clone may require you to obtain the ASD checkout separately. See [the setup notes](#integration-notes).

### 1. Install the web app and Modal CLI

For a fresh clone with an empty `backend/asd/` directory, restore the upstream revision recorded by the gitlink first. Reuse an existing populated ASD checkout:

```bash
git clone https://github.com/Junhua-Liao/LR-ASD.git backend/asd
git -C backend/asd checkout 1b6dcd2d8fc2895683de6508ec6294ec47d388ca
git -C backend/asd apply ../patches/lr-asd-model-formatting.patch
```

The bundled patch preserves the local formatting changes to LR-ASD's `model/Model.py`. Apply it to a fresh upstream checkout; an existing checkout may already contain these changes.

Then install from the repository root:

```bash
npm --prefix frontend install
python3.12 -m venv backend/.venv
source backend/.venv/bin/activate
python -m pip install modal -r backend/requirements.txt
modal setup
```

The current `backend/main.py` imports its ML and media libraries at module scope, so those dependencies must also be available in the local environment that runs `modal deploy`. Modal installs them again inside its CUDA image. GPU inference runs remotely, but local dependency installation still needs a platform supported by the pinned packages; use a compatible Linux environment if wheels are unavailable for your host.

### 2. Configure the web environment

Create `frontend/.env`. The source of truth is [frontend/src/env.js](frontend/src/env.js); all values below are required except `AUTH_SECRET` in development.

```dotenv
AUTH_SECRET="replace-with-a-random-secret"
DATABASE_URL="postgresql://user:password@localhost:5432/ai_podcast_clipper"

AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_REGION="your-bucket-region"
S3_BUCKET_NAME="ai-podcast-clipper-seniors"

PROCESS_VIDEO_ENDPOINT="https://your-deployed-modal-endpoint.modal.run"
PROCESS_VIDEO_ENDPOINT_AUTH="a-shared-random-token"

STRIPE_SECRET_KEY="sk_test_replace_me"
STRIPE_SMALL_CREDIT_PACK="price_replace_me"
STRIPE_MEDIUM_CREDIT_PACK="price_replace_me"
STRIPE_LARGE_CREDIT_PACK="price_replace_me"
STRIPE_WEBHOOK_SECRET="whsec_replace_me"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_replace_me"
BASE_URL="http://localhost:3000"
```

Create three one-time Stripe Prices and map their IDs to the small, medium, and large pack variables. The webhook grants **50 / 150 / 500 credits**, respectively. Signup creates a Stripe customer, so a valid Stripe secret is needed even before testing purchases.

### 3. Configure and deploy the GPU worker

The Modal secret must include Gemini credentials, the matching bearer token, and AWS credentials that allow source reads and clip writes. These names are used by `google-genai`, the endpoint, and Boto3:

```bash
modal secret create ai-podcast-clipper-secret \
  GEMINI_API_KEY="your-gemini-key" \
  AUTH_TOKEN="a-shared-random-token" \
  AWS_ACCESS_KEY_ID="your-access-key" \
  AWS_SECRET_ACCESS_KEY="your-secret-key" \
  AWS_DEFAULT_REGION="your-bucket-region"

cd backend
modal deploy main.py
```

Set `PROCESS_VIDEO_ENDPOINT` to the emitted URL. `AUTH_TOKEN` must match `PROCESS_VIDEO_ENDPOINT_AUTH`.

> **Bucket configuration:** `backend/main.py` currently hardcodes `ai-podcast-clipper-seniors` for downloads and uploads. Use one accessible bucket consistently: if you choose your own bucket name, update both backend references and `S3_BUCKET_NAME` before deploying.

### 4. Initialize the database and start the app

From the repository root:

```bash
npm --prefix frontend run db:push
npm --prefix frontend run dev
```

In a second terminal:

```bash
npm --prefix frontend run inngest-dev
```

Open **[localhost:3000](http://localhost:3000)** and create an account. The Prisma schema gives new users 10 credits. The Inngest handler is served at `/api/inngest`; if local discovery does not find it, add `http://localhost:3000/api/inngest` in the Inngest dev UI.

To test purchases, forward Stripe events in a third terminal and put the displayed signing secret in `STRIPE_WEBHOOK_SECRET`:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Upload an MP4 from `/dashboard`, inspect the run in Inngest, then refresh the dashboard to review the resulting clips.

## Deployment

Deploy the web app and GPU worker independently. The repository contains a Next.js build and a Modal deployment definition; it does not include a production hosting or infrastructure template.

| Service | Deployment action |
| :--- | :--- |
| Next.js | Use a Node-capable Next.js host. Run `npm --prefix frontend run build` and `npm --prefix frontend run start` for a self-hosted process. Set the variables from `frontend/src/env.js`, including a production `AUTH_SECRET` and HTTPS `BASE_URL`. |
| PostgreSQL | Provision the database and apply the Prisma schema. This checkout has no committed migration history; `db:push` initializes a fresh development database. Establish reviewed migrations before changing a database with existing data. |
| S3 | Grant the web app upload-signing, playback-signing, and object-listing access; grant the worker object read/write access. Configure CORS for the deployed browser origin and the methods/headers used by upload and playback. |
| Modal | Deploy `backend/main.py` from `backend/` with the ASD directory present and `ai-podcast-clipper-secret` configured. Update the web app's endpoint URL and matching token. |
| Inngest | Configure production event and signing keys (`INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY`, read by the SDK) and register the public `/api/inngest` endpoint. These SDK variables are not currently declared in `frontend/src/env.js`. |
| Stripe | Use matching live Price IDs and API credentials; register `/api/webhooks/stripe` for `checkout.session.completed` and configure its signing secret. |

<details id="integration-notes">
<summary><strong>Integration notes and current boundaries</strong></summary>

- **ASD checkout.** `backend/asd` is a gitlink without a `.gitmodules` entry. Standard submodule initialization cannot restore it automatically. The local checkout identifies itself as [LR-ASD](https://github.com/Junhua-Liao/LR-ASD); obtain the compatible code, `Columbia_test.py`, face detector assets, and `weight/finetuning_TalkSet.model` before building the Modal image. This repository does not provide a reproducible fetch mapping.
- **English alignment.** The worker loads the English alignment model. Multilingual output is not established by this implementation.
- **Selection limits.** Each request processes at most five valid 30–60 second moments. A valid result may contain no moments. Non-overlap and sentence boundaries are requested in the prompt, not independently enforced.
- **Credits follow objects.** Inngest lists the upload's S3 prefix, excludes keys ending in `original.mp4`, creates clip records, and deducts the discovered object count capped by the balance read at the start. Some billing-page copy describes minutes; that does not match this workflow.
- **Completion is coordinated.** Inngest waits for the Modal HTTP request before discovering clips. The dashboard uses manual refresh; there is no push progress channel. Modal is configured with an L40S, a 900-second timeout, and zero worker retries.
- **Failure handling.** The workflow writes `failed` when an exception is caught. Its function config declares one retry, but the catch does not rethrow. The current code does not explicitly reject a non-2xx Modal response before listing S3 objects.
- **No automatic publishing.** The implemented output path is MP4 preview/download. Social-platform publishing, an in-browser timeline editor, and real generated demo footage are not included.

</details>

## Find your way around

```text
backend/
├── main.py                  Modal image, endpoint, AI pipeline, and rendering
├── requirements.txt         Dependencies installed inside the GPU image
├── asd/                     LR-ASD code, S3FD detector, and model weights
└── youtube-download.py      Standalone download utility; not the app upload flow
frontend/
├── prisma/schema.prisma     Application, authentication, and payment-event records
└── src/
    ├── actions/             Authenticated upload, generation, signup, and checkout
    ├── app/                 Public site, auth pages, dashboard, and API routes
    ├── components/          Creator workspace and illustrative product story
    ├── inngest/             Credit gate, GPU handoff, and result persistence
    ├── server/              Prisma client and NextAuth configuration
    └── env.js               Validated web application configuration
docs/assets/                 Original dual-theme SVGs, screenshots, and asset sources
```

Run `npm --prefix frontend run check` for the configured lint and TypeScript checks, or `npm --prefix frontend run typecheck` for TypeScript alone.

## Credits and visual sources

Active speaker detection builds on **LR-ASD** by Junhua Liao and collaborators; see its [research references and citation instructions](https://github.com/Junhua-Liao/LR-ASD/blob/1b6dcd2d8fc2895683de6508ec6294ec47d388ca/README.md) and [upstream license](https://github.com/Junhua-Liao/LR-ASD/blob/1b6dcd2d8fc2895683de6508ec6294ec47d388ca/LICENSE). These links pin the revision recorded by this repository's ASD gitlink. WhisperX, S3FD, and the other dependencies retain their upstream terms. This checkout has no root `LICENSE` file.

The showcase's SVGs are original, self-contained artwork with explicit light/dark variants. Screenshots were captured from the running application, with no seeded accounts or fabricated results. [Asset sources, regeneration, and technical evidence →](docs/assets/README.md)
