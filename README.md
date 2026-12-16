# 🎙️ AI Podcast Clipper

An automated end-to-end SaaS platform that transforms long-form horizontal podcast videos into engaging 9:16 vertical short-form video clips (Shorts, Reels, TikToks) featuring active speaker face-tracking, AI-powered highlight extraction, and dynamic burned-in subtitles.

---

## ✨ Features

- 📹 **Direct S3 Video Uploads:** Fast and secure direct-to-S3 video uploads with presigned URLs (supports MP4 files up to 500MB).
- 🗣️ **WhisperX Audio Alignment:** High-precision, GPU-accelerated speech-to-text transcription with word-level timestamping.
- 🧠 **Gemini AI Highlight Extraction:** Automatically identifies compelling Q&A moments and viral story segments (30–60 seconds).
- 🎯 **Active Speaker Detection (ASD):** Deep learning vision-audio model (S3FD + TalkSet ASD) that tracks active speakers frame-by-frame.
- 📱 **Dynamic 9:16 Auto-Cropping:** Smart camera cropping centered on the active speaker, or fallback padded blurred background scaling.
- 💬 **Dynamic Styled Subtitles:** Custom animated word-by-word subtitles burned into vertical video using `pysubs2` with the `Anton` font.
- ⚡ **Serverless GPU Processing:** Powered by Modal on NVIDIA L40S GPUs with cached models and automatic scaling.
- 💳 **Stripe Billing & Credit System:** Integrated credit system with automated event-driven workflows managed via Inngest.
- 🔐 **NextAuth v5 Authentication:** Secure user authentication supporting credentials, email auth, and Prisma ORM session management.

---

## 🏗️ Architecture & Tech Stack

```
                       [ Next.js 15 Frontend ]
                                 │
           ┌─────────────────────┴─────────────────────┐
           ▼                                           ▼
 [ PostgreSQL DB (Prisma) ]                    [ AWS S3 Bucket ]
           ▲                                           │
           │                                 (S3 Direct Upload)
    (Status & Clips)                                   │
           │                                           ▼
           └────────────── [ Inngest Queue ] ──────────┘
                                   │
                           (Trigger Workflow)
                                   │
                                   ▼
                   [ Modal Serverless GPU Service ]
                     ├─ WhisperX (Speech-to-Text & Word Alignment)
                     ├─ Google Gemini API (Viral Clip Selection)
                     ├─ S3FD + ASD Model (Active Speaker Tracking)
                     └─ OpenCV + FFmpeg (Dynamic Crop & Subtitle Burn)
```

### **Frontend & API Service**
- **Framework:** Next.js 15 (App Router, React 19, Server Actions)
- **Styling & UI:** Tailwind CSS v4, Radix UI Primitives, Lucide Icons
- **Auth:** NextAuth v5 (`authjs`) with Prisma Adapter & `bcryptjs`
- **Workflows & Event Queue:** Inngest (`inngest`)
- **Database:** PostgreSQL managed via Prisma ORM
- **Billing:** Stripe Checkout API & Webhooks
- **Cloud Storage:** AWS S3 (`@aws-sdk/client-s3`)

### **Backend Engine & AI Pipeline**
- **Platform:** Modal Serverless GPU (`modal.App`) running Python 3.12 on NVIDIA L40S GPU
- **Speech Recognition:** WhisperX, PyTorch, TorchAudio, CTranslate2
- **LLM Intelligence:** Google Gemini API (`google-genai` SDK)
- **Computer Vision & Video Rendering:** OpenCV (`opencv-python`), `ffmpegcv`, FFmpeg, `pysubs2`
- **Active Speaker Detection:** PyTorch ASD model (S3FD face detector fine-tuned on TalkSet/AVA datasets)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js:** v20+ and `npm`
- **Python:** v3.12+
- **Modal Account:** For deploying serverless GPU backend jobs ([modal.com](https://modal.com))
- **PostgreSQL Database:** Local instance or cloud database (Supabase, Neon, Railway)
- **AWS S3 Bucket:** Configured for CORS direct browser uploads
- **Google Gemini API Key:** For clip selection ([Google AI Studio](https://aistudio.google.com))
- **Stripe Account:** For handling payments and credit purchasing

---

### Setup Instructions

#### 1. Clone Repository & Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd "ai podcast cliping"

# Install root dependencies
npm install

# Install Frontend dependencies
cd frontend
npm install

# Install Backend dependencies (for local development/testing)
cd ../backend
pip install -r requirements.txt
```

#### 2. Environment Variables Configuration

Create a `.env` file in `./frontend`:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/aipodcast"

# Next Auth
AUTH_SECRET="your-nextauth-secret-key"

# AWS S3 Configuration
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="your-aws-access-key-id"
AWS_SECRET_ACCESS_KEY="your-aws-secret-access-key"
S3_BUCKET_NAME="ai-podcast-clipper-seniors"

# Inngest Setup
INNGEST_EVENT_KEY="your-inngest-event-key"
INNGEST_SIGNING_KEY="your-inngest-signing-key"

# Modal Processing Endpoint
PROCESS_VIDEO_ENDPOINT="https://<your-modal-username>--ai-podcast-clipper-aipodcastclipper-process-video.modal.run"
PROCESS_VIDEO_ENDPOINT_AUTH="your-modal-bearer-auth-token"

# Stripe Integration
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

Create environment secrets inside Modal CLI:

```bash
modal secret create ai-podcast-clipper-secret GEMINI_API_KEY="your-gemini-api-key" AUTH_TOKEN="your-modal-bearer-auth-token"
```

#### 3. Database Setup

Initialize the database schema using Prisma:

```bash
cd frontend
npx prisma db push
```

#### 4. Running Development Servers

Start the local services:

```bash
# 1. Start the Next.js development server
cd frontend
npm run dev

# 2. In a separate terminal, start the Inngest local dev server
cd frontend
npm run inngest-dev

# 3. Deploy or run Modal backend GPU functions
cd backend
modal deploy main.py
```

Open `http://localhost:3000` in your browser.

---

## 📂 Directory Structure

```
.
├── backend/                      # Python Serverless GPU Pipeline (Modal)
│   ├── main.py                   # Modal app definition, WhisperX, ASD, cropping & subtitle pipeline
│   ├── requirements.txt          # Python GPU packages & libraries
│   ├── asd/                      # Active Speaker Detection model, neural network & loss definitions
│   │   ├── ASD.py                # Active Speaker Detector runner
│   │   ├── Columbia_test.py      # Face tracking and score extraction
│   │   └── model/                # Neural net encoder, classifier, and S3FD face detector
│   └── youtube-download.py       # Helper script for downloading YouTube videos via yt-dlp
│
├── frontend/                     # Next.js 15 Web Application
│   ├── prisma/
│   │   └── schema.prisma         # Database models (User, UploadedFile, Clip, Account, Session)
│   ├── src/
│   │   ├── actions/              # Server actions (S3 presigned URLs, Generation, Stripe)
│   │   ├── app/                  # Next.js App Router (Dashboard, Login, API Webhooks)
│   │   ├── components/           # UI Components (Dropzone, ClipDisplay, Dashboard)
│   │   ├── inngest/              # Inngest event functions & background job orchestration
│   │   ├── lib/                  # Auth helper utilities and Prisma client initialization
│   │   └── server/               # Auth configuration and database connection instance
│   └── package.json
│
└── package.json                  # Root project configurations
```

---

## 🔄 Workflow / Event Lifecycle

1. **User Upload:** User selects an MP4 video in the Next.js dashboard. The frontend requests a presigned S3 upload URL (`generateUploadUrl`) and uploads the file directly to S3.
2. **Event Dispatch:** After successful upload, `processVideo` action fires an event (`process-video-events`) to Inngest.
3. **Credit Verification & Status Update:** Inngest verifies user credits and marks the video status as `processing`.
4. **Modal GPU Processing:** Inngest calls Modal's web endpoint `process_video`:
   - Download video from S3.
   - Run WhisperX for transcription & word-level forced alignment.
   - Send transcript to Gemini Flash to select 30-60 second high-interest clips.
   - Run active speaker face detection (S3FD + TalkSet ASD).
   - Crop video to 9:16 vertical (1080x1920) centered on speaker face or apply blurred padding.
   - Render & burn formatted word subtitles onto video.
   - Upload output clips back to S3.
5. **Database Update & Credit Deduction:** Inngest queries S3 for generated clips, creates `Clip` records in PostgreSQL, deducts user credits, and sets file status to `processed`.
6. **Playback & Download:** User views and plays signed URLs of generated vertical clips in the dashboard.

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).
