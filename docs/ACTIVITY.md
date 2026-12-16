# Activity log

Short log of what each AI session changed. Newest first.

## 2026-12-16: Phase 2 build (branch `phase-2-firebase`)
- Google sign-in (popup only), one Firestore document per student, keep-the-best saves with dot-path updates, offline cache.
- Security rules with emulator tests (`npm run test:emu`): own document only, admin read-only, email and createdAt locked, name 1–80 characters.
- Settings: change your name, sign out. Ticket inbox (`/tickets`) with status and best score; Home shows tickets passed and Continue.
- All 10 tickets, each `sourced` (Microsoft Learn/Support, CISA, NCSC, Atlassian, NETGEAR). One file per ticket in `src/content/tickets/`.
- Terminal: `ipconfig /flushdns`. New `--good` color for "Passed" text (4.5:1).
- `vercel.json` SPA rewrite. Checked in a real browser against the emulator: sign-in, sync, offline.

## 2026-12-16: Teach and polish (branch `teach-and-polish`)
- Every ticket now has a `walkthrough` ("How a pro solves it") shown on every result screen.
- Terminal: `ipconfig /release` and `/renew` change the PC (`execute()` in `terminalSim.ts`, `Scenario.afterRenew`); renew then ping works. Plain `ipconfig` no longer shows DHCP/DNS lines (only `/all`). `/release` and `/renew` no longer count as the ipconfig check.
- New `--edge` color for borders of buttons and inputs (3:1 contrast, tested in `tests/contrast.test.ts`).
- Terminal output scrolls sideways on phones instead of wrapping; grid columns can shrink (no page overflow at 360 px).
- Sourcing pass: Ticket 4 is now `sourced` (Microsoft Learn: ipconfig, APIPA, ping, Event 4199). Walkthrough and fact wording follow the sources; the admin-rights point is a contingency line in the sample reply (no official source). `ping <name>` shows `name [ip]`.
- Cleanups from the Phase 1 review: reuse `isBetter`, fact list keys, App indentation, stronger "lower pass stays best" test.

## 2026-12-16: Phase 1 build (branch `phase-1-ticket-4`)
- Vite + React + TS + Tailwind v4 + React Router + Vitest. Dark theme only, system fonts.
- `lib/scoring.ts` (ticket scoring, keep-the-best rule), `lib/session.ts` (questions/checks/terminal commands), `lib/bestScores.tsx` (in-memory best scores, replaced by Firestore in Phase 2).
- Ported netlearning's fake Windows terminal (`components/terminalSim.ts`, `Terminal.tsx`).
- Ticket 4 content in `content/tickets.ts`, marked **Draft**: ipconfig facts confirmed on Microsoft Learn, 169.254/APIPA claim still needs an official source (see CHECKLIST Bugs).
- Ticket screen: Chat / Facts / Resolve (tabs on phones), self-scored writing against samples, result with breakdown, missed checks and correct answers.
- Checked in a real browser at 360 px and 1280 px; full keyboard-only run passes.

## 2026-12-16: Planning (Phase 0)
- Went through the README's open questions with Joshua. Decisions are recorded in `ARCHITECTURE.md` section 2.
- Changes from the README: login added (Firebase, Google, open to anyone), admin view (scores + Gmail, read-only),
  English only, dark mode only, export/import dropped, content labelled draft / sourced / expert.
- Reviewed `~/programming/webdev/netlearning` for reuse: terminal sim, quiz components, shape-checking, dark palette.
- Wrote `ARCHITECTURE.md`, `CHECKLIST.md`, `ACTIVITY.md`, `.gitignore`; updated README to match.
- No code yet.
