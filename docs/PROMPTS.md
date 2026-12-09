# Prompt library

Run one prompt per session: `/clear`, then `/stage <id>`. The agent plans first and waits for your "go".
W = website repo. C = collector repo. M = steps you do yourself.

## Defaults for every stage (so the agent doesn't ask)
- Collector stages (C*): the collector repo is `..\telegram_deal_collecor`. Branch from `main` with
  `git switch -c <branch> main`. Uncommitted edits carry over: leave them, never stash or discard,
  and stage only the files the stage changed. Never touch untracked `data/`.
- Stage prompts that need a decision get the safe default stated here, not a question.
- Never run `scripts/live_backup.ps1` or touch the live DB: those are M steps.
- Website stages stay on `picks-design`, collector stages on their own branch. No push, no PR.

## W1: replace placeholders (website)
```
Replace the [TODO] placeholders in /about, /contact, /privacy and /terms with:
Operator: "<name>", Email: "<email>", Address: "<address>".
Invent no other facts. Show git diff for those pages, run lint, tsc, tests and build, commit.
```

## W2: pass 5 (website)
```
No push, no PR, no deploy. Plan in max 8 lines.
1. Wide-screen fit: /picks only (html:has(.picks-theme)); root font-size
   clamp(16px, calc(10px + 0.4vw), 22px) staying 16px at 1500px and below; container
   max-width and padding in rem (about 78rem); hero band and trust strip stay full-bleed.
   Verify 1280, 1440, 1920, 2560, 3440, 390; content should fill 60-75% at 1920 and 2560.
   The 1440 landmark tests must still pass. Save screenshots in design/screens/.
2. Hero artwork: remove the visible rounded box (mix-blend-mode: multiply plus a radial
   mask-image fade on the outer 12%; no border, shadow or background on the wrapper).
   Keep LCP and CLS unchanged.
3. verify-prod-out fails the production build if "[TODO" appears in out/. List what remains.
4. You MAY edit .github/workflows/firebase-hosting-merge.yml and
   firebase-hosting-pull-request.yml, only to add the env: block (NEXT_PUBLIC_FIREBASE_*
   from repository variables, NEXT_PUBLIC_PICKS_NOINDEX default 'true'). Show the diff.
5. Is the Cuelinks verification meta tag in src/app/layout.tsx on this branch and on main?
6. lint, tsc --noEmit, tests, build. Commit when green.
```

## W3: Firestore hardening (website)
```
No push, no PR, no deploy. Plan in max 5 lines.
1. firestore.rules: allow list: if resource.data.status == "PUBLISHED" && request.query.limit <= 50;
2. Every listing query uses where("status","==","PUBLISHED") and limit(24), with "show more"
   pagination (startAfter).
3. Emulator rules tests: list without limit denied; limit 51 denied; list without status filter
   denied; list of UNPUBLISHED/EXPIRED denied; get of unpublished denied; get of missing returns
   not-found; create/update/delete denied.
4. firestore.indexes.json has the composite index each listing query needs (same fields, same order).
5. Contract check (read-only, collector repo): print the Firestore collection name, status field and
   value the collector writes, next to the website's. They must match "publishedDeals" and "PUBLISHED".
Run tests and build. Commit when green.
```

## C1: apply Stage 4 migration 2026120811 (collector)
```
Branch phase4/affiliate-and-post. Do NOT touch the live DB until I create
.claude/state/BACKUP_VERIFIED. Plan in max 8 lines.
Before that, on copies only:
(a) grep proof that nothing reachable from verify_deal_affiliate_link makes a network call
    (follow imports into adapters);
(b) rehearsal for Stage 4: copy the live DB with the SQLite online backup API, run migrate_stage4 up,
    smoke-test (health, deals, duplicates), run down on a second copy; compare all 28 table
    counts, the status matrix and rights distribution; live SHA-256 unchanged. If anything fails, stop.
Then STOP and tell me to run scripts/live_backup.ps1 myself (collector stopped) and create the marker.
After the marker exists:
1. .venv\Scripts\python.exe scripts\migrate_stage4.py up --db data\deal_collector.db
2. Verify: integrity_check, foreign_key_check, 28 table counts (schema_migrations = 11, others unchanged),
   status matrix, rights UNKNOWN x10, assert_latest_migrated, health/deals/duplicates endpoints.
3. Save the post-apply SHA-256 outside the repo (C:\Users\PC\Documents\Projects\deal_collector_backups\).
4. On success: merge into main, tag stage4-live. On failure: stop, print the rollback command, do not retry.
```

## C2: Firebase live-readiness (collector)
```
New branch phase5/firebase-live from main. FIREBASE_ENABLED stays false in committed files. Plan in max 10 lines.
1. Run the 2 skipped emulator tests with the Firestore emulator (document how to start it; needs Java).
2. End to end on the EMULATOR: fixture deal (APPROVED, OURS + VERIFIED affiliate, no PERMITTED image,
   not sample). Publish, read the Firestore document, show its fields. Confirm: no raw Telegram data,
   no internal notes, no third-party tag, no image URL (imageStatus MISSING), stable public document ID,
   collection publishedDeals, status PUBLISHED. Then update price, unpublish, expire; show each state.
   Run the website locally against the same emulator and screenshot /picks and /picks/deal?id=<id>.
3. Config safety: refuse to publish unless GOOGLE_APPLICATION_CREDENTIALS points to a file outside the
   repo; refuse if the project ID is not dhrudhi-labs-website; add a dry-run mode that prints what would
   be written. Never log credentials.
4. Commands: publish-one with explicit --deal-id and a confirmation prompt; a read-only command that
   lists current Firestore documents.
5. Block is_sample deals and deals whose affiliate is not OURS and VERIFIED (test both).
6. Full pytest, 0 failed. Commit when green. Summary includes the exact commands for the first real publish.
```

## C3: unknown-expiry flag and sample block (collector)
```
Branch from main. Plan in max 8 lines.
1. UNKNOWN_OFFER_EXPIRY_HOURS (default 48, configurable): a published or approved deal with no
   expires_at older than that gets needs_verification_since set and appears in the review queue and the
   ops counts. Never set expires_at, never auto-unpublish.
2. Confirm by test that is_sample deals can never publish through any route.
3. If a migration is needed: explicit, additive, reversible, never at startup, fresh DBs stamped,
   schema-drift and chain tests pass. Do not apply it to the live DB.
4. Tests: a 49h-old unknown-expiry deal is flagged and not expired; a deal with a real past expires_at
   expires and enqueues EXPIRE. Full pytest 0 failed. Commit when green.
```

## M1: steps you do yourself
1. **Deploy rules and indexes** (website repo, after W3, logged in as the project owner):
   `firebase deploy --only firestore:rules,firestore:indexes --project dhrudhi-labs-website`
   If it says 401: `firebase logout`, `firebase login --reauth`, retry. Never run a plain `firebase deploy`.
2. **Live backup** (collector stopped, your own terminal): `.\scripts\live_backup.ps1`. Type a passphrase you chose and saved in a password manager. Type it again to verify the restore. Then create the marker so the guard allows one live apply:
   `mkdir .claude\state -Force; New-Item .claude\state\BACKUP_VERIFIED -Force`
   Delete the marker after the apply. It expires after 2 hours anyway.
3. **Push and preview**: `git push -u origin picks-design`, open a PR into main, wait for the preview URL. Check: /picks empty state, six policy pages with your details, homepage unchanged, `noindex` in page source, no red permission-denied errors in the browser console. Do not merge until one real deal shows correctly.
4. **Production**: merge the PR, watch the Actions run, check dhrudhi.in. Roll back from the Firebase Hosting console if needed.

## V1: independent check (use `/verify`)
```
READ-ONLY. For the last stage, list every claim in its final summary and verify each with a command
(run tests, query a COPY of the DB, grep the code). Output a table: claim | command | result | PASS/FAIL.
Then list any rule in CLAUDE.md the change violates.
```
