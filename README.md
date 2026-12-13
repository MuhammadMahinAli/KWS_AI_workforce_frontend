# KWS Flow — AI Sales Workspace (Frontend)

Next.js App Router frontend for **KWS Flow**, powered by **Billie** (AI Business Solution Consultant for KWS Technology). Built from the 20 authoritative Google Stitch HTML exports preserved in `reference/stitch-original/`.

## Prerequisites

- **Node.js**: 24 LTS for development and verification
- **npm**: 10+

## Environment Setup

Copy `.env.example` to `.env.local` (never commit `.env.local`):

```bash
cp .env.example .env.local
```

### Modes

- **Demonstration Mode (`KWS_APP_MODE=demo`)**:
  - Default local development and visual QA mode.
  - Uses clearly labeled synthetic Malaysian SME data matching the Stitch exports.
  - No external calls, messages, bookings, or charges occur.
- **Connected Mode (`KWS_APP_MODE=connected`)**:
  - Connects via the Next.js server proxy (`/api/kws/*`) to `KWS_AI_workforce_backend`.
  - Requires `KWS_BACKEND_URL`, `KWS_BACKEND_OWNER_TOKEN`, `KWS_SESSION_SECRET` (32+ chars), and `KWS_FOUNDER_PASSCODE` (for `/login`).
  - Owner credentials stay strictly on the server and never enter browser bundles or client storage.

## Commands

```bash
npm ci               # Install dependencies cleanly from package-lock.json
npm run dev          # Start local dev server at http://localhost:3000
npm run build        # Create production Next.js build
npm run start        # Start production server at http://localhost:3000
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript strict typecheck
npm run test         # Run Vitest unit tests
npm run test:e2e     # Run Playwright end-to-end user journey tests
npm run test:visual  # Run Playwright visual & 9-viewport overflow checks
npm run test:connected  # Verify Billie Chat against local Express and disposable MongoDB
```

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- [docs/STITCH_SCREEN_INVENTORY.md](docs/STITCH_SCREEN_INVENTORY.md)
- [docs/BACKEND_COMPATIBILITY.md](docs/BACKEND_COMPATIBILITY.md)
- [docs/API_MAPPING.md](docs/API_MAPPING.md)
- [docs/VISUAL_QA.md](docs/VISUAL_QA.md)
- [docs/TESTING.md](docs/TESTING.md)
- [docs/PROGRESS.md](docs/PROGRESS.md)
- [docs/NEXT_TASK.md](docs/NEXT_TASK.md)
