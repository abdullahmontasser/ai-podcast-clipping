# AI Podcast Clipper

I built AI Podcast Clipper to take one of the slowest parts of publishing a podcast—turning a long recording into social clips—and make it a workflow I can run from a web dashboard.

Upload a full episode and the app looks for short Q&A moments, reframes them for vertical video, follows the person speaking, and adds subtitles. The goal is a useful first cut that is ready to review, rather than another folder of footage to edit by hand.

This project is also where I’ve been bringing together product engineering and media processing: a Next.js app for the user-facing workflow, and a Python pipeline on Modal for the GPU-heavy work.

## What it does

- Uploads source video directly from the browser to S3 using a presigned URL.
- Transcribes English speech with WhisperX and aligns the words to timestamps.
- Uses Gemini to find non-overlapping Q&A or story segments between 30 and 60 seconds.
- Detects faces and active speakers with the S3FD and TalkSet-based pipeline.
- Renders up to five vertical clips per source video, with the crop centered on the active speaker when one is detected.
- Adds grouped, word-timed subtitles and stores the finished clips in S3.
- Tracks uploads, clips, and user credits in PostgreSQL, with Stripe checkout for credit packs.

## How the system fits together

The web app handles accounts, uploads, billing, and the dashboard. Inngest coordinates processing so the upload request does not have to do the GPU work itself. Modal runs the actual video pipeline and writes the results back to S3.

```mermaid
flowchart LR
    Person([User]) -->|Sign in, choose video| Web[Next.js 15 app]
    Web <-->|Users, uploads, clips, credits| DB[(PostgreSQL<br/>Prisma)]
    Web -->|Request presigned URL| S3[(AWS S3)]
    Person -->|Upload video directly| S3
    Web -->|process-video-events| Queue[Inngest]
    Queue -->|Check credits, set status| DB
    Queue -->|POST s3_key<br/>Bearer token| GPU[Modal GPU endpoint<br/>NVIDIA L40S]
    GPU -->|Download source| S3
    GPU --> STT[WhisperX<br/>transcription + alignment]
    STT --> LLM[Gemini<br/>moment selection]
    LLM --> Vision[S3FD + active speaker model]
    Vision --> Render[OpenCV + FFmpeg<br/>vertical crop + subtitles]
    Render -->|Upload clip files| S3
    Queue -->|Find clip objects, save records,<br/>deduct credits, update status| DB
    Web -->|Request signed playback URL| S3
    Person -->|Watch or download clips| Web
```

### A typical run

1. The signed-in user requests an upload URL. The app creates an `UploadedFile` record, then the browser sends the video to S3 without routing its bytes through the Next.js server.
2. Once the upload finishes, the app sends `process-video-events` to Inngest.
3. Inngest checks the user's credit balance and updates the upload status. If there are credits, it calls the authenticated Modal endpoint with the source S3 key.
4. Modal downloads the source, extracts audio, runs WhisperX, and asks Gemini to select moments from the aligned transcript.
5. For each selected moment (up to five), the pipeline runs active speaker detection, creates a 9:16 render, adds subtitles, and uploads the clip beside the source object in S3.
6. After Modal returns, Inngest lists objects under the source's S3 prefix, creates clip records, deducts credits based on the clips it found, and marks the upload processed. The dashboard requests signed URLs when a user plays a clip.

## The processing pipeline

The Modal image includes the Python dependencies, FFmpeg, the Anton subtitle font, and the local `backend/asd` model code. WhisperX and its alignment model are loaded when the Modal class starts; the Torch cache is mounted on a Modal volume so model files can be reused between runs.

For each clip, the active-speaker step produces face tracks and scores. The renderer uses the highest-scoring face to choose a horizontal crop in a 1080×1920 frame. When no usable face score is available, it keeps the source image centered over a blurred background. FFmpeg combines the rendered video with audio, then burns in grouped subtitles generated from the transcript word timestamps.

## Stack

| Area | Tools |
|---|---|
| Web app | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS |
| Authentication | NextAuth credentials provider, Prisma adapter |
| Data | PostgreSQL, Prisma |
| Uploads and media storage | AWS S3, presigned URLs |
| Background orchestration | Inngest |
| GPU processing | Modal, Python 3.12, NVIDIA L40S |
| Speech and clip selection | WhisperX, Google Gemini API |
| Speaker detection and rendering | PyTorch, S3FD, OpenCV, FFmpeg, `ffmpegcv`, `pysubs2` |
| Payments | Stripe Checkout and webhooks |

## Repository layout

```text
.
├── backend/
│   ├── main.py                 # Modal endpoint and media processing pipeline
│   ├── requirements.txt        # Python dependencies
│   └── asd/                    # Active speaker detection model and weights
├── frontend/
│   ├── prisma/schema.prisma    # Users, uploads, clips, and auth tables
│   └── src/
│       ├── actions/            # Upload, generation, auth, and billing actions
│       ├── app/                # Landing page, dashboard, and API routes
│       ├── inngest/            # Background event workflow
│       └── server/             # Auth and Prisma client setup
└── package.json               # Root Inngest dependency
```

## Running it locally

### Requirements

- Node.js 20 or newer and npm
- Python 3.12
- PostgreSQL
- An AWS S3 bucket with CORS rules that allow browser uploads
- Inngest CLI for local event development
- A Modal account for the GPU endpoint
- Gemini and Stripe credentials

### Install and configure

```bash
cd frontend
npm install
```

Install the backend dependencies in a Python 3.12 environment:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create `frontend/.env` and set the values validated in `frontend/src/env.js`:

```env
AUTH_SECRET=
DATABASE_URL="postgresql://user:password@localhost:5432/ai_podcast_clipper"
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=
S3_BUCKET_NAME=
PROCESS_VIDEO_ENDPOINT=
PROCESS_VIDEO_ENDPOINT_AUTH=
STRIPE_SECRET_KEY=
STRIPE_SMALL_CREDIT_PACK=
STRIPE_MEDIUM_CREDIT_PACK=
STRIPE_LARGE_CREDIT_PACK=
STRIPE_WEBHOOK_SECRET=
BASE_URL="http://localhost:3000"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

The Modal secret named `ai-podcast-clipper-secret` needs `GEMINI_API_KEY` and `AUTH_TOKEN`. The token must match `PROCESS_VIDEO_ENDPOINT_AUTH` in the frontend environment. The backend currently uses the `ai-podcast-clipper-seniors` S3 bucket name directly in `backend/main.py`; use that bucket for this version of the pipeline.

Push the Prisma schema to your database:

```bash
cd frontend
npx prisma db push
```

### Start the app

Run these in separate terminals:

```bash
cd frontend && npm run dev
```

```bash
cd frontend && npm run inngest-dev
```

Deploy the Modal endpoint from the backend directory:

```bash
cd backend
modal secret create ai-podcast-clipper-secret GEMINI_API_KEY="..." AUTH_TOKEN="..."
modal deploy main.py
```

Set `PROCESS_VIDEO_ENDPOINT` to the deployed endpoint URL, then open `http://localhost:3000`.

## Current boundaries

- Clip selection is driven by an English transcript and a Q&A/story prompt. The pipeline loads WhisperX's English alignment model.
- The endpoint processes a maximum of five moments from one source video per request.
- Modal is called from an Inngest step and the workflow waits for it to return before it records discovered clip objects.
- Credit deduction is based on the number of clip objects found under the source S3 prefix, capped by the balance read at the start of the run.

## License

The repository includes an MIT license. See [LICENSE](LICENSE).
