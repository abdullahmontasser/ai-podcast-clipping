# AI Podcast Clipper

## Stack

- **Language / Runtime**: TypeScript (Node.js 20+), Python 3.12
- **Framework**: Next.js 15, Modal Serverless GPU
- **Key dependencies**: Prisma, Inngest, Stripe, AWS S3 SDK, WhisperX, PyTorch, google-genai
- **Package manager**: npm, pip

## Build approach

<TBD, set by /scope>

## Commands

```bash
# Install dependencies
npm install && cd frontend && npm install && cd ../backend && pip install -r requirements.txt

# Dev server (frontend and inngest)
cd frontend && npm run dev
cd frontend && npm run inngest-dev

# Build frontend
cd frontend && npm run build

# Type check and lint
cd frontend && npm run check
```

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`.

## Rules

- Validate all environment variables through `frontend/src/env.js`
- Access PostgreSQL database strictly through Prisma client from `frontend/src/server/db.ts`
- Use Next.js Server Actions with Zod schemas for user requests and data mutations
- Offload heavy video tasks to Inngest background event workflows and Modal GPU functions
- Transfer media directly between client and S3 with presigned URLs to avoid server memory pressure

## Agent skills

MCP servers: AWS S3 (recommended)

## Context files

- [backend/AGENTS.md](backend/AGENTS.md): Python video processing pipeline on Modal with active speaker tracking
- [frontend/AGENTS.md](frontend/AGENTS.md): Next.js web application with user dashboard, billing, and queue triggers

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
