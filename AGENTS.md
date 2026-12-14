# AGENTS.md — DNA Flag Ratings Web App

React + Vite + Firebase web application for www.dnaflagratings.com, deployed on Vercel.
Reference `../brain/facts.md` for Firestore paths/domain rules and `../brain/taste.md` for UI/copy standards.

## Commands
- **Dev server:** `npm run dev`
- **Production build (mandatory before done):** `npm run build`
- **Production preview (for Playwright):** `npm run preview`
- **Unit tests (scoring/math):** `npx vitest run`
- **E2E tests (against production build):** `npx playwright test`
- **Account & Security Rules suite (isolated Firebase Emulators):** `npm run test:accounts`

## Hard Boundaries (Never Violate)
- **Never commit secrets or alter Auth env keys silently:** Keep Firebase keys and `.env.local` out of Git; do not rename or change `VITE_*` variables used by `LoginModal` without explicit approval.
- **Never push to `main` automatically:** Stop after passing local builds/tests so the human can review the diff and commit.
- **Protect Vercel Storage (currently ~75% capacity):** Never commit large unoptimized images, raw college logo packs, or build artifacts into the repo.
- **No Duplicate Tabs or Components:** Before editing `App.jsx`, `AdminPanel`, `AdminCampManager`, or `SocialBioToolkit`, verify no tab or checklist component is registered or rendered twice.
- **Preserve Light Theme & Branding:** Maintain the white-background light theme, Perfect Game-style clarity, and existing brand colors. No fake decorative icons on headings or generic AI-template fonts.
- **Scoring Invariants (`dnaScore.js`):** Keep Max Speed display-only; preserve 70–75% measurable / 25–30% drill weighting, 6th–8th grade scaling, and scoring parity.
- **Firestore Rules:** Always preserve `.edu` email enforcement for new recruiter documents in `firestore.rules`.

## Definition of Done
Before reporting any task complete:
1. Run `npm run build` and confirm zero Vite/JSX syntax or bundling errors.
2. Run `npx vitest run` if `dnaScore.js` or any metric/rating logic was touched.
3. Run `npx playwright test` against `npm run preview` (waiting for Firestore client hydration) if any UI layout, tab, mobile view, or public profile was touched.
4. Run `npm run test:accounts` whenever `LoginModal`, `AdminPanel`, `firestore.rules`, or account/deletion logic is edited.
5. Provide a concise summary of files changed, build status, and test results.

## Decisions & Hard Exit Rules
- Read `../brain/DECISIONS.md` before changing scoring math, theme styling, public profile gating, or `.edu` / admin rules so intentional choices are never undone.
- **Stop & Report:** If `npm run build`, Vitest, or Playwright fails twice on the same error, stop immediately and report the exact error log instead of rewriting unrelated files or loosening tests.

## Changelog Rule
Before finishing any feature, UI edit, Firestore schema/rule change, or deploy:
1. Prepend a dated entry to `C:\Users\kdrex\brain\changelog.md` (What changed, Why, Files touched).
2. Update the `## Current Live State` section at the top if live behavior, routes, or defaults changed.
3. Never include secrets, tokens, or athlete PII.

