# Dhrudhi Picks: handover to Claude Code

Snapshot: 2026-12-09 (Asia/Calcutta). Owner: Tirupati. Previous agent: Codex in VS Code.
Read sections 4 to 6 when starting a stage. Do not re-read this file otherwise.

## 1. What this is
Dhrudhi Picks is a curated Indian deals site at dhrudhi.in/picks, earning affiliate commission.
Two separate apps, connected only through Firestore:
- **Deal Collector** (local FastAPI + vanilla JS + SQLite + SQLAlchemy + Telethon). SQLite is the source of truth. Collect, extract, dedupe, review, approve, convert affiliate link, publish.
- **Website** (Next.js 15 static export on Firebase Hosting, GitHub Actions deploy). It only reads published deals from Firestore at runtime, so a new deal never needs a deploy.

First business milestone: collect one product, approve it, publish it to Firestore, see it on dhrudhi.in with correct price, marketplace and our own affiliate link. Then update or unpublish it locally and see the site change without a deploy.

## 2. Repos and environments
| Item | Value |
|---|---|
| Collector repo | C:\Users\PC\Documents\Projects\telegram_deal_collecor (Windows, PowerShell, .venv) |
| Website repo | C:\Users\PC\Documents\Projects\Dhrudhi-Main-Site (GitHub dhrudhi/Dhrudhi-Main-Site) |
| Firebase project | dhrudhi-labs-website (Spark plan, no billing authorised) |
| Firestore | created in production mode; collection `publishedDeals` |
| Collector credentials | service account key kept OUTSIDE Git; path only in collector `.env` as GOOGLE_APPLICATION_CREDENTIALS |
| Website workflows | push to main = PRODUCTION deploy; PR into main = public preview channel; PR into picks-foundation = tests only |

## 3. Hard rules (never break)
1. SQLite is the source of truth. Never modify the live DB directly. Work on copies. Live changes only through the explicit migration scripts, after a user-made verified backup.
2. Migrations are explicit, additive, reversible, never applied at startup. Fresh DBs are stamped with the latest version. A startup guard refuses to run on an older DB.
3. Never print, read or commit secrets: `.env`, Telegram sessions, service-account JSON, backups, API keys. CUELINKS_API_KEY is secret. AMAZON_ASSOCIATE_TAG is public.
4. Never publish or copy another publisher's affiliate link or ID. Keep original, resolved, canonical and our own affiliate URL as separate fields. Verification is offline: structural check, no requests to marketplace pages.
5. Amazon: only the website link may appear in any chat output (WhatsApp and Telegram), never the affiliate URL. Any website link is refused while SITE_PICKS_LIVE=false or while the deal is not PUBLISHED on the website.
6. Images: only rights = PERMITTED may be uploaded or published. Only the user sets PERMITTED, with source and basis. Never substitute another product's image.
7. Never invent expiry dates. Unknown expiry after UNKNOWN_OFFER_EXPIRY_HOURS (default 48) is flagged for verification, never auto-expired.
8. Sample deals (is_sample) never publish.
9. No cloud writes, billing changes or production Firebase calls without the user. Test with the Firebase Emulator.
10. Website: never push to or merge into main, never run `firebase deploy` except `--only firestore:rules,firestore:indexes --project dhrudhi-labs-website`, and never edit `.github/workflows` without asking.
11. Logo marks: never draw, recolour or monogram a logo. Production shows a mark only when its manifest status is "official". Only the user sets that. Amazon allows only its "available at Amazon" tag, unaltered, at least 125px (stacked) or 200px (horizontal) wide.
12. Honest copy: no fake counters, urgency, "100+ stores", "Collector Club", invented countdowns. A test enforces this.
13. One stage per session. Plan first, wait for the user's "go". Small commits. Show command output as evidence.

## 4. State: done
**Collector** (branch `main` contains Stages 1 to 3, tag `stage3-live`)
- Git baseline and checkpoint (`checkpoint/pre-phase2`). Backup script `scripts/live_backup.ps1`: SQLite online backup, gpg AES256, the user types the passphrase.
- Migration 2026120809 (statuses and new columns): editorial NEEDS_REVIEW/APPROVED/REJECTED (duplicates are REJECTED with rejection_reason=DUPLICATE and duplicate_of_deal_id), publication NOT_PUBLISHED/PENDING/PUBLISHED/FAILED/UNPUBLISHED plus an `operation` field (PUBLISH/UPDATE/UNPUBLISH/EXPIRE), validity ACTIVE/UNKNOWN/PRICE_CHANGED/OUT_OF_STOCK/EXPIRED. WhatsApp status is separate. The website publisher reads only `website_publication_status`.
- Migration 2026120810: ImageRights UNKNOWN/PERMITTED/RESTRICTED/EXPIRED_PERMISSION. Rights gate in publisher and public document. `PUT /api/v1/images/{id}/rights` (needs source and basis, sets verified_at server-side, enqueues UPDATE for every published deal using the asset). `pending_storage_removals` derived by query.
- Test suite is independent of the live DB (synthetic legacy fixture, conftest guard).
- Applied to the live DB and verified through Stage 3. Last recorded live hash (collector stopped): 830B4DCB41DEC0CFF0EB81B13CFBEBA5A7BEA9734D03A31CBEAA8E62C359EFF3.
- Live data: 19 deals (5 sample), 10 image assets all rights=UNKNOWN, 0 deals with our affiliate link, 9 THIRD_PARTY deals (blocked), 3 duplicates.

**Collector, branch `phase4/affiliate-and-post` (commit d9334f4, NOT merged, migration NOT applied)**
- Migration 2026120811 adds `deals.canonical_url` (script `scripts/migrate_stage4.py`).
- Canonicalizer strips third-party tags and unwraps EarnKaro/Cuelinks/bitli wrappers. Cuelinks adapter (key from env only, manual-paste fallback). Offline affiliate verification. Per-provider `chat_sharing_allowed` (Amazon hard false).
- Build Post service (image only if PERMITTED, caption, link, disclosure, "price checked <time>"). All chat routes share its rules, including `publishing/confirm`, which validates server-side.
- `scripts/audit_affiliate_links.py` (read-only). 113 passed, 2 skipped.

**Website, branch `picks-design`** (from `picks-foundation`; last verified commit c9c988a)
- /picks UI in the cream and gold design: hero with artwork, trust strip, category chips, equal-height deal cards, store strip, empty/loading/error states, local fonts (Playfair Display, Inter).
- Legal pages: /about /contact /privacy /affiliate-disclosure /terms /editorial-policy, sitemap, robots. `NEXT_PUBLIC_PICKS_NOINDEX` defaults true.
- Marketplace marks via `public/picks/logos/manifest.json`. The five logos are AI redraws, status "unverified", so production shows text names. Amazon tag not supplied yet.
- Tests: honesty strings, fixture-leak, internal links, production env guard (build fails without NEXT_PUBLIC_FIREBASE_*), rules tests (emulator).
- firestore.rules: public `get` if missing or PUBLISHED; `list` only for PUBLISHED; no client writes; default deny. Indexes: status + publishedAt, with optional marketplace and category.

**Firebase / GitHub** (user reports done): Firestore production mode, service account with Cloud Datastore User role (key outside Git), six GitHub repository variables NEXT_PUBLIC_FIREBASE_*.

## 5. State: not confirmed (verify before assuming)
- Whether Stage 4 migration was applied to the live DB, and whether a verified backup exists with a passphrase the user knows. Check `schema_migrations` on a COPY, never the live file.
- Website prompts W1, W2, W3 (see PROMPTS.md) may not have run: placeholders `[TODO: ...]` in /about /contact /privacy /terms, wide-screen fit, hero edge box, workflow env block, list cap at 50.
- Whether rules and indexes are deployed in Firebase (a 401 occurred once before re-login). If W3 changes the rules, redeploy.
- AMAZON_ASSOCIATE_TAG in collector `.env`.

## 6. Next, in order
1. Website: run W1, W2, W3. Review diffs. No push.
2. Collector: run C1 (apply Stage 4). The user runs the backup and creates the marker file. Then merge `phase4/affiliate-and-post` into main and tag `stage4-live`.
3. Collector: run C2 (`phase5/firebase-live`), end to end on the emulator.
4. User deploys rules and indexes (command in PROMPTS.md, M1).
5. User pushes `picks-design` and opens a PR into main. Test the preview link. Do not merge yet.
6. First real deal: set AMAZON_ASSOCIATE_TAG, convert and verify one Amazon deal, approve, publish with `--deal-id`, check on the preview link.
7. Merge to main (production deploy). Set SITE_PICKS_LIVE=true. Keep NOINDEX until content and policy pages are final.
8. Run C3 (unknown-expiry flag and sample block), then lifecycle and cleanup (dry run first), health dashboard.

## 7. Deferred (do not build now)
Per-deal Open Graph previews, server rendering/SEO (Cloud Run), comparison engine, price-history charts, extra sources (CSV, feeds, RSS), Storage uploads (needs billing), hero motion polish, layout fidelity harness. Hero source image needs the handbag and laptop regenerated unbranded before launch. Real logos: official files from Cuelinks or brand press pages, then flip manifest status.

## 8. Contracts
- Firestore: collection `publishedDeals`, document ID = stable public document ID, field `status` = "PUBLISHED" (tombstones UNPUBLISHED/EXPIRED), `publishedAt`, `marketplace`, `category`. Detail page: `/picks/deal?id=<public_document_id>`. List queries must filter status == PUBLISHED, limit at most 50.
- Website env names: NEXT_PUBLIC_FIREBASE_API_KEY, _AUTH_DOMAIN, _PROJECT_ID, _STORAGE_BUCKET, _MESSAGING_SENDER_ID, _APP_ID; NEXT_PUBLIC_PICKS_NOINDEX; NEXT_PUBLIC_PICKS_PREVIEW (never in production).
- Collector settings: SITE_PICKS_LIVE, PUBLIC_SITE_BASE_URL, affiliate disclosure text, REQUIRE_PERMITTED_IMAGE (default false), provider chat sharing, FIREBASE_ENABLED (default false).
- Migrations 2026120801 to 08 run at startup; 09, 10, 11 only through `scripts/migrate_phase2.py`, `migrate_stage3.py`, `migrate_stage4.py` with `up|down --db <path>`.

## 9. Working agreements
- The user runs anything that needs a passphrase, key, console login or live apply.
- Evidence over claims: after each stage, `/verify` runs a separate read-only check.
- Token discipline: see CLAUDE.md in each repo. `/clear` between stages, `/handoff` first.
