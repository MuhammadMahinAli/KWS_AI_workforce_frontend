# KWS Flow Frontend Architecture

## Overview

KWS Flow is a single responsive Next.js (App Router, TypeScript strict mode) application built directly from the 20 Google Stitch HTML exports (10 desktop + 10 mobile screens).

## Core Architectural Principles

1. **Exact Stitch Visual Parity**:
   - Uses Tailwind CSS v3 (`^3.4.17`) with `@tailwindcss/forms` and `@tailwindcss/container-queries` and the exact `tailwind.config` color, typography, radius, spacing, and transition tokens from `reference/stitch-original/`.
   - Desktop (`>= 1024px` / `lg:`) and Mobile (`< 1024px`) share routes, data hooks, TanStack Query cache, and Zustand UI state while rendering faithful layout presentations for each breakpoint.
2. **Server-Side Security Boundary (BFF)**:
   - Browser JavaScript never accesses `KWS_BACKEND_OWNER_TOKEN` or provider credentials.
   - All connected-mode API calls flow `Browser -> Next.js Route Handlers (/api/kws/*) -> KWS Backend (/v1/*)`.
   - Connected-mode browser access requires an `httpOnly`, `SameSite=Lax`, `Secure` (in production), HMAC-SHA256 signed session cookie (`kws_session`) issued by `/api/auth/login` plus origin/CSRF validation on all state-changing routes.
3. **Strict Mode Separation (`demo` vs `connected`)**:
   - `KWS_APP_MODE=demo`: Serves clearly labeled Malaysian SME synthetic data matching the Stitch workspace while keeping full interactive CRUD/chat/wizard state in an in-memory/browser-safe store.
   - `KWS_APP_MODE=connected`: Requires `KWS_BACKEND_URL`, `KWS_BACKEND_OWNER_TOKEN`, and `KWS_SESSION_SECRET`; proxies directly to `KWS_AI_workforce_backend` via `src/lib/sdk/generated/index.ts` and never falls back to mock data on error.
4. **State Management**:
   - **TanStack Query**: All server state, caching, deduplication, pagination, and cache invalidation.
   - **Zustand**: Minimal client UI state (Ask Billie drawer open/context, sidebar collapse, active notification toast queue, demo-mode interactive store).
   - **React Hook Form + Zod**: Validated multi-field forms (Prospect intake, Prospect profile edit, Campaign Wizard, Follow-up scheduling, Login).
5. **PWA Readiness**:
   - Web app manifest (`src/app/manifest.ts`) with KWS Flow name, theme color `#1767E5`, background `#EDF4FF`, and SVG app icons.
   - No offline caching of private conversations, transcripts, or mutation queues.
