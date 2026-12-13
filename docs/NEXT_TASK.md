# Next Task

1. Verify connected mode end-to-end against a live staging instance of `KWS_AI_workforce_backend` (`codex/billie-knowledge-pdf` or merged `master`) with a disposable MongoDB replica set, `KWS_BACKEND_OWNER_TOKEN`, `KWS_SESSION_SECRET`, and `KWS_FOUNDER_PASSCODE`.
2. Wire connected-mode `GET /api/kws/leads` filter query parameters once backend PR for tenant-scoped prospect filters (described in backend `docs/NEXT_TASK.md`) is implemented.
3. Add live WebSocket voice audio playback/microphone test against a verified `gemini-fish` sandbox environment once owner-approved.
4. Configure production deployment environment variables, HTTPS origin headers, and staging visual smoke checks.
