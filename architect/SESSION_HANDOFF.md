# Session Handoff: Chat Agent SDK

## Goal
Continue implementing the local chat interface backed by the Claude Agent SDK. The initial agent workspace is intentionally limited to `U:\Claude Code\architect`; broader project access is not enabled yet.

## Current implementation
- Backend uses the official `@anthropic-ai/claude-agent-sdk` dependency (`backend/package.json`; currently `^0.3.325`) and Zod 4.
- Global connection settings are stored in Prisma model `chat_config` (`backend/prisma/schema.prisma`): `api_url`, `model`, provider and connection metadata. No auth/user relation. The table has already been pushed by the user.
- Config endpoints: `GET` and `PUT /api/chat/config`.
- Chat endpoint: `POST /api/chat/messages`, streams Server-Sent Events; request body is `{ message, session_id? }`.
- Agent service: `backend/src/services/chatAgentService.ts` uses `query()` and resumes SDK sessions via `session_id`.
- Frontend chat UI at `frontend/app/chat/page.tsx` streams responses and carries session ID between turns.
- Backend base URL default used by chat API is `http://localhost:3001` (override via `NEXT_PUBLIC_API_URL`).

## Safety constraints — keep these in place
- Agent `cwd` must remain `U:\Claude Code\architect`; derive it from the backend source location, not request input or chat config.
- Do not add `additionalDirectories`.
- Available tools currently limited to file reading/writing/editing and search (`Read`, `Write`, `Edit`, `Glob`, `Grep`). `Bash`, subagents, and web tools are denied.
- Use `acceptEdits`; do not switch to bypass permissions.
- Backend checks local credential presence (`ANTHROPIC_API_KEY` or `ANTHROPIC_AUTH_TOKEN`). Keep credentials in backend environment only, never in `chat_config` or frontend.
- Optional `api_url` is treated as an Anthropic base URL and restricted to localhost for now. It does not determine the agent workspace.
- Chat configuration routes are restricted to loopback requests. Revisit access-control design before exposing this app to a LAN or internet.
- The Agent SDK runs its own Claude Code agent process. It does not attach to an already-open interactive CLI session.

## Verification already done
- `npm --prefix backend run typecheck` passed after Zod 4 updates.
- Backend server and frontend were not started by the assistant.
- Full backend build was attempted and surfaced existing Zod 4 errors in `backend/src/controllers/financeAccountController.ts`; those `.errors` accesses were changed to `.issues`, after which typecheck passed. Re-run build if needed; do not assume it passed.

## Next steps
1. Inspect the actual files listed below before editing; working tree may have changed since this note.
2. Check backend build and frontend TypeScript/build (user prefers to start servers and perform runtime tests themselves).
3. Verify SSE behavior and session resume locally, using the user's test rather than starting servers automatically.
4. Confirm actual SDK permissions restrict writes to `architect` (the configured `cwd` and no extra directories are the intent); do not expand scope without explicit instruction.
5. Later, if requested, design an explicit safe mechanism for access to other folders; do not accept arbitrary folder paths from chat requests.
6. Remove accidental root-level `package.json` and `package-lock.json` only after inspecting contents and confirming they are artifacts from the earlier misplaced npm install. They were left in place because deletion was blocked and their provenance was not confirmed.

## Key files
- `backend/src/services/chatAgentService.ts`
- `backend/src/controllers/chatController.ts`
- `backend/src/routes/chatConfigRoutes.ts`
- `backend/src/controllers/chatConfigController.ts`
- `backend/src/services/chatConfigService.ts`
- `backend/src/main.ts`
- `backend/prisma/schema.prisma`
- `frontend/app/chat/page.tsx`
- `frontend/lib/api/chatConfig.ts`
- `frontend/app/chat.css`
- `backend/package.json`
- `backend/src/config/env.ts`
- `backend/src/controllers/financeAccountController.ts`
