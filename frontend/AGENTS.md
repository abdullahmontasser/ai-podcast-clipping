# Frontend

## Overview

Next.js 15 web application for AI Podcast Clipper. It delivers the user interface, direct video upload to AWS S3, subscription billing with Stripe, and background queue handling with Inngest.

## Key files

| File | Owns |
|---|---|
| `src/app/page.tsx` | Landing page and product overview |
| `src/app/dashboard/page.tsx` | User workspace for uploads and clip playback |
| `src/inngest/functions.ts` | Queue workflow checking user credits and triggering Modal jobs |
| `src/actions/s3.ts` | Presigned URL generation for direct video upload |
| `src/actions/stripe.ts` | Stripe checkout session creation for credit purchases |
| `src/server/auth/config.ts` | NextAuth v5 configuration and auth callbacks |
| `prisma/schema.prisma` | PostgreSQL schema for users, uploads, and generated clips |

## Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run Inngest local dev server
npm run inngest-dev

# Push Prisma schema to database
npm run db:push

# Inspect database with Prisma Studio
npm run db:studio

# Run type checking and linter
npm run check
```

## Conventions

- Keep route files in `src/app` and reusable presentation blocks in `src/components`
- Perform state and data updates via Next.js Server Actions in `src/actions`
- Validate form submissions and external payloads using Zod schemas
- Access database tables strictly through the Prisma client in `src/server/db.ts`
- Trigger heavy background tasks with Inngest events rather than long HTTP requests

## Gotchas

- Video uploads go directly from browser to AWS S3 without entering application memory
- S3 bucket must have CORS configured properly to allow direct browser uploads
- Inngest workflow validates user credit balance before invoking backend jobs

## Agent skills

MCP servers: AWS S3 (recommended)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
