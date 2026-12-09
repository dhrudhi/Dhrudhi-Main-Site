# Dhrudhi Main Site: rules for Claude Code

Next.js 15 static export on Firebase Hosting, with the new /picks section reading Firestore at runtime.
Full state and runbook: docs/HANDOVER.md. Prompt library: docs/PROMPTS.md. Read only the section you need.

## Never
- Push to or merge into main (the Action deploys production on merge). Don't open or merge PRs unasked.
- Run `firebase deploy` except `--only firestore:rules,firestore:indexes --project dhrudhi-labs-website`, and only when the user asks.
- Edit `.github/workflows/**` unless the prompt explicitly allows it (an ask prompt appears).
- Read or commit `.env*` (except `.env.example`), service-account keys, `firebase-debug.log`.
- Set a logo manifest status to "official". Only the user does. Never draw, recolour or monogram a logo. No Amazon wordmark file in `public/`.
- Use fake counters or urgency copy: "1,424", "100+ stores", "10 minutes", "100% Price Checked", "Collector Club", "Stock Pulse", "LIMITED STOCK". A test fails the build.
- Ship fixtures: NEXT_PUBLIC_PICKS_PREVIEW must never be set for a production build.
- Change the main homepage (src/app/page.tsx, globals.css, sections/*).

## Contracts
Firestore collection `publishedDeals`, field `status` == "PUBLISHED". List queries must filter on status and use a limit of at most 50. Detail page: `/picks/deal?id=<public_document_id>`. Public config via NEXT_PUBLIC_FIREBASE_*. `NEXT_PUBLIC_PICKS_NOINDEX` defaults true. Missing config shows the friendly empty state, never "not configured".

## Commands
- Lint: `npm run lint 2>&1 | tail -20`   Types: `npx tsc --noEmit 2>&1 | tail -20`
- Tests: `npm test 2>&1 | tail -30`   Build: `npm run build 2>&1 | tail -30`
- Emulator rules tests: see package.json scripts (needs Java).

## Workflow
1. `/stage <id>`: plan in at most 12 lines, wait for "go". One stage per session.
2. Small commits on `picks-design`. Local only unless the user says push.
3. Screenshots go to `design/screens/`. Don't read PNGs back unless asked.
4. After a stage: `/verify`, `/handoff`, `/clear`.

## Token discipline
- Name files; don't scan the tree. Never read `out/`, `.next/`, `node_modules/`; use grep via the scout subagent.
- Pipe long output through `tail`/`grep`. Keep replies short: changed / deviations / still open.
- Don't re-read docs/HANDOVER.md after the first read in a session.

# Compact instructions
When compacting, keep: current stage and branch, files changed, failing checks, user decisions, exact next step. Drop command output and exploration.
