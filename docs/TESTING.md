# Testing Guide

## Test Layers

1. **Static & Type Safety**:
   - `npm run lint` — ESLint across `src/` and `tests/`
   - `npm run typecheck` — TypeScript `strict: true` with `noUncheckedIndexedAccess: true`
   - `npm run build` — Full Next.js App Router production build
2. **Unit & Security Tests (`Vitest` + `React Testing Library`)**:
   - `tests/unit/security-auth.test.ts` — HMAC session signing/tamper resistance, fail-closed connected-mode config validation, CSRF origin enforcement, and `.env.example` secret leak checks.
   - `tests/unit/validation.test.ts` — Zod validation for prospect intake, CSV 12,000-byte limits, and Billie knowledge attachment limits (30 KiB / `.txt` / `.docx` / `.pdf`).
   - `tests/unit/demo-store.test.ts` — Explicit approval gates for Billie memory/knowledge proposals, prospect creation, campaign launch, and follow-up approval.
3. **End-to-End Functional Journeys (`Playwright`)**:
   - `tests/e2e/journeys.spec.ts` — Exercises all 6 required user journeys plus zero-console-error / zero-pageerror checks across all primary routes.
4. **Visual & Responsive Matrix (`Playwright`)**:
   - `tests/visual/visual.spec.ts` — Captures full-page screenshots of all 10 desktop (`1440×1024`) and 10 mobile (`390×884`) Next.js screens, verifies zero broken images, and asserts zero horizontal overflow across `320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px`.

## Connected Billie journey

Install Chromium with `npx playwright install chromium`. Check out and build the backend review revision `1857ee89` or a compatible successor. The default backend path is the sibling directory `../KWS_AI_workforce_backend`. Set `KWS_TEST_BACKEND_DIR` to use another local checkout. Run `npm ci` and `npm run build` in the backend directory, then `npm run test:connected` in the frontend. If the sandbox cannot download MongoDB 7.0.50, set `MONGOMS_SYSTEM_BINARY` to a compatible installed `mongod` executable.

The test starts the compiled Express API, a disposable local MongoDB replica set and Next.js on `127.0.0.1:3101`. It creates a synthetic workspace, publishes Billie, generates test credentials and tears down the services. It exercises founder sign-in, cross-origin denial, the streamed PDF review, history reload, explicit publication, retrieval and private memory. It also interrupts a stream after saving a task to verify that retrying reuses the message key and displays one review card.
