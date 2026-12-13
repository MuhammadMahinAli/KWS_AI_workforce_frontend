# Backend Compatibility Report

- **Inspected Repository**: `https://github.com/MuhammadMahinAli/KWS_AI_workforce_backend`
- **Inspected Branch**: `codex/billie-knowledge-pdf` (latest open milestone PR #21)
- **Inspected Commit SHA**: `1857ee89b051d6fad1ae936101d736e1fbe7bef0`
- **Backend Runtime**: Node 24 LTS, Express 4.22, TypeScript, MongoDB (replica set with transactions), Zod 4.6, OpenAPI 3.1 (`sdk/openapi.json`, `sdk/schema.d.ts`, `sdk/index.ts`).

## Available Backend APIs (70 Paths / 85 Operations)

### Billie Founder Workspace (`/v1/billie/*`)

- **Conversations**:
  - `POST /v1/billie/conversations` — Create thread (`{ agentId, title }`)
  - `GET /v1/billie/conversations` — List up to 30 active threads
  - `POST /v1/billie/conversations/search` — Search threads/messages (`{ query?, archived? }`)
  - `GET /v1/billie/conversations/{id}` — Load thread + ordered `tasks[]`
  - `PATCH /v1/billie/conversations/{id}` — Rename or archive/restore (`{ title?, archived? }`)
  - `DELETE /v1/billie/conversations/{id}` — Delete thread and pending tasks
  - `POST /v1/billie/conversations/{id}/messages` — Send JSON command (`{ key, message, attachment? }`)
  - `POST /v1/billie/conversations/{id}/stream` — SSE stream (`delta`, `task`, `done`, `error`)
- **Task Approvals & Strategies**:
  - `GET /v1/billie/approvals` — Latest 30 pending task reviews
  - `POST /v1/billie/tasks/{id}/decision` — `{ decision: "approve" | "reject", attachment? }`
  - `GET /v1/billie/strategies/{id}` — Read immutable approved strategy revision
- **Campaign Drafts & Launch**:
  - `POST /v1/billie/campaign-drafts` — Create draft from approved `strategyId` + `settings`
  - `GET /v1/billie/campaign-drafts` & `GET /v1/billie/campaign-drafts/{id}` — List/read drafts
  - `PATCH /v1/billie/campaign-drafts/{id}` — Update settings with `revision`
  - `POST /v1/billie/campaign-drafts/{id}/review` — Generate `reviewId` with eligibility & simulated cost snapshot
  - `POST /v1/billie/campaign-drafts/{id}/approve` — Approve `reviewId`
  - `POST /v1/billie/campaign-drafts/{id}/launch` — Launch simulated campaign (`campaignId`)
- **Follow-ups**:
  - `POST /v1/billie/follow-ups` — Draft follow-up (`{ attemptId, key, scheduledAt }`)
  - `GET /v1/billie/follow-ups` — List up to 50 founder follow-ups
  - `POST /v1/billie/follow-ups/{id}/approve` — Approve with `{ evidenceRef }`
  - `POST /v1/billie/follow-ups/{id}/cancel` — Cancel draft/job
- **Dashboard & Action Center**:
  - `GET /v1/billie/dashboard` — Scoped UTC counts, simulated spend, latest 5 attempts, 5 upcoming appointments, action center summary
  - `GET /v1/billie/action-center` — Total + up to 10 items per category (`taskReviews`, `campaignReviews`, `followUpReviews`)

### Supported Attachment Limits (Verified in `docs/FRONTEND_INTEGRATION.md`)

- **CSV (`import_prospects`)**: Plain UTF-8, exact headers `businessName,phone`, max 25 data rows, max 12,000 bytes. Requires identical attachment on approval.
- **Knowledge (`propose_knowledge`)**: Plain text (up to 4,000 chars in message), or base64 attachment in `.txt`, `.docx`, or text-based `.pdf` up to **30 KiB decoded**, max **8,000 UTF-16 code units** extracted, PDF max **12 pages** and 4s extraction timeout. Returns `400`, `413`, `422` (`PDF_ENCRYPTED`, `PDF_NO_TEXT`, `PDF_EXTRACT_TIMEOUT`), or `503` (`PDF_EXTRACT_BUSY`). OCR for scanned PDFs is not supported.

### Prospects & Research (`/v1/leads/*`, `/v1/research/*`)

- `GET /v1/leads`, `POST /v1/leads`, `GET /v1/leads/{id}` (capped at 100; omits raw phone numbers)
- `GET /v1/leads/{id}/profile`, `PATCH /v1/leads/{id}/profile` (revision-checked profile details + HTTPS evidence citations)
- `GET /v1/leads/{id}/research` (saved research finding + separate `contact` verification booleans)
- `POST /v1/leads/{id}/consent` (`voice` channel, `opt_in_enquiry`, `requested_callback`, `opt_out`)
- `PATCH /v1/leads/{id}/stage` (`open`, `qualified`, `contacted`, `won`, `lost`)
- `POST /v1/research/import` (`{ source: "synthetic" }`)

### Campaigns, Calls, Booking & Reports

- `GET /v1/campaigns`, `POST /v1/campaigns`, `GET /v1/campaigns/{id}`, `GET /v1/campaigns/{id}/jobs`, `GET /v1/campaigns/{id}/events` (SSE)
- `POST /v1/campaigns/{id}/pause`, `POST /v1/campaigns/{id}/resume`, `POST /v1/campaigns/{id}/stop`, `POST /v1/campaigns/{id}/dispatch`
- `POST /v1/callbacks`
- `GET /v1/call-attempts`, `GET /v1/call-attempts/{id}`, `GET /v1/call-attempts/{id}/report`
- `GET /v1/conversations`, `POST /v1/conversations`, `GET /v1/conversations/{id}`, `POST /v1/conversations/{id}/close`, `GET /v1/conversations/{id}/events`, `POST /v1/conversations/{id}/messages`, `POST /v1/conversations/{id}/tools`
- `POST /v1/voice/sessions`, `POST /v1/voice/simulations/inbound`, WebSocket `/v1/voice/stream`
- `GET /v1/availability`, `POST /v1/availability`, `GET /v1/appointments`, `POST /v1/appointments`
- `GET /v1/handoffs`, `GET /v1/analytics`, `GET /v1/usage`

### Agents, Knowledge & Settings

- `GET /v1/templates`, `GET /v1/agents`, `POST /v1/agents`, `PATCH /v1/agents/{id}`, `POST /v1/agents/{id}/publish`
- `POST /v1/knowledge/documents`, `POST /v1/knowledge/documents/{id}/revoke`
- `POST /v1/members`, `DELETE /v1/members/{id}`, `POST /v1/integrations/webhooks`

## Unavailable / Pending Backend Capabilities

1. **Founder Browser Login & Session Exchange**: The backend does not implement a founder browser login UI or cookie/JWT exchange for `/v1/*` (`docs/FRONTEND_INTEGRATION.md`: *"There is no founder login UI or browser session exchange implemented here. The old admin cookie does not authorize workforce operations."*).
2. **Real Business Discovery & Website Scraper**: Discovery uses a fictional directory (`Petaling Jaya` returns 2 fixtures). Live directory search and live website scraping require provider adapters not yet implemented.
3. **Real Telephone / SIP Calling & Audio Recordings**: Telephony runs in `MockSipProvider` simulation mode only. Call recordings (`audio/mp3`, download, seek) are pending; `CallDetail` disables audio playback gracefully when no recording URL is returned by the backend.
4. **Live AI Customer Intent & Reaction Analysis**: `GET /v1/call-attempts/{id}/report` explicitly marks customer intent as `unverified` in simulated mode and provides up to 2 transcript excerpts (`expired` when transcript TTL passes).
5. **Private Memory Listing Endpoint**: There is no `GET /v1/billie/memories` listing endpoint; private memory is created/recalled/disabled via Billie chat commands (`Remember ...`, `Recall ...`, `Forget ...`). Knowledge & Memory page displays locally cached/approved items in demo mode and surfaces explicit backend capabilities in connected mode.
6. **Prospect List Query Filters**: `docs/NEXT_TASK.md` notes tenant-scoped prospect filter query params on `GET /v1/leads` are the next pending backend task.
7. **Live Integration Configuration & Health Probes**: Only `POST /v1/integrations/webhooks` (`provider: "mock"`), `POST /v1/members`, and `GET /v1/usage` exist. Settings displays actual backend status (and unavailable/pending status for unconfigured providers) without fabricating connected states.
8. **Failure Inbox & Budget Alerts**: Marked pending in `docs/FRONTEND_INTEGRATION.md`.

## Integration Strategy

- **Thin Next.js BFF Layer (`/api/kws/*`)**: Browser JavaScript never receives `KWS_BACKEND_OWNER_TOKEN`. All requests go `Browser -> Next.js Server Route Handler -> KWS Backend` using `src/lib/sdk/generated/index.ts`.
- **Dual Mode Adapter (`KWS_APP_MODE=demo|connected`)**:
  - **Demo Mode (`demo`)**: Default local development mode with clearly labeled Malaysian SME synthetic data (matching Stitch exports), interactive client/in-memory state, and simulated approvals. Never pretends to place real calls or incur charges.
  - **Connected Mode (`connected`)**: Strictly validates `KWS_BACKEND_URL`, `KWS_BACKEND_OWNER_TOKEN`, `KWS_SESSION_SECRET`, and `KWS_FOUNDER_PASSCODE` (isolated server-side session login with `httpOnly`, `SameSite=Lax`, `Secure` in prod, HMAC-SHA256 signed cookies, and CSRF origin/token checks on mutations). Never silently falls back to mock data if a connected backend request fails.
