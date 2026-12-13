# KWS Flow Frontend — Engineering Instructions

- **Authoritative Visual Reference**: `reference/stitch-original/*/code.html`. Never redesign, simplify, or swap out Stitch layouts/tokens for generic component library styles. Keep all original Stitch files untouched inside `reference/stitch-original/`.
- **Tech Stack**: Next.js App Router, React, TypeScript (`strict: true`), Tailwind CSS v3 (`^3.4.17` + `@tailwindcss/forms` + `@tailwindcss/container-queries`), TanStack Query, Zustand, React Hook Form, Zod, Vitest, Playwright.
- **Security**: Never expose `KWS_BACKEND_OWNER_TOKEN`, `KWS_SESSION_SECRET`, or provider API keys to client components, `NEXT_PUBLIC_*` env vars, or browser storage. Proxy all backend calls through `/api/kws/*`. Never parse AI prose to authorize actions.
- **Mode Honesty**: Clearly label all synthetic data in `demo` mode. In `connected` mode, never fall back to mock data on API failure, and display honest disabled/unavailable states for unimplemented backend features.
- **Verification**: Always run `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test`, `npm run test:e2e`, and `npm run test:visual` after significant changes and record results in `docs/PROGRESS.md` and `docs/VISUAL_QA.md`.
