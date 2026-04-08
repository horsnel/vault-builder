---
Task ID: 2-a
Agent: fullstack-developer
Task: Build backend infrastructure - Zustand store + all API routes

Work Log:
- Created Zustand store (`src/lib/store.ts`) with SPA routing, auth state, UI state, toast system, glow theming
- Created `/api/auth/login` - POST login with cookie-based session (vault_session)
- Created `/api/auth/signup` - POST signup with cookie-based session
- Created `/api/auth/session` - GET session check (artist + fan), POST fan login, DELETE logout
- Rewrote `/api/vaults` - GET all vaults for authenticated artist, POST create vault (draft status)
- Created `/api/vaults/[id]` - GET single vault (owner or live/expired fans), PUT update, DELETE drafts only
- Created `/api/vaults/[id]/unlock` - POST unlock attempt with case-insensitive answer check, leak attempt tracking
- Created `/api/artists/[slug]` - GET public artist profile with live/expired vaults
- Created `/api/fans/profile` - GET current fan profile with unlocks, stats, and artist keychain
- Created `/api/upload` - POST file upload for audio/covers to public/uploads/
- Created `/api/stats` - GET dashboard stats (vaults, listeners, unlocks, leak attempts, recent unlocks)
- Created upload directories: public/uploads/audio/ and public/uploads/covers/
- All files pass ESLint with zero errors
- Dev server compiles successfully

Stage Summary:
- Complete cookie-based auth system (vault_session for artists, vault_fan_session for fans)
- Full CRUD for vaults with ownership verification
- Fan unlock system with answer validation and super fan detection (first 100)
- File upload endpoint for audio and cover art
- Dashboard stats aggregation endpoint
- Zustand store with SPA navigation history, toast notifications, and glow theming
