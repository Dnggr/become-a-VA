# Shift Ready: Architecture and Design

Status: design approved 2026-12-16. No code yet.

> **Main goal: make the student industry-ready as a VA / support worker.** Every decision about content,
> scoring and features is judged by whether it moves a student closer to doing the real job well.
> This is what we build toward, never what the app promises: the honesty rules still apply.
Date: 2026-12-16

The README is the source for **what** the app teaches (lessons, tickets, final shift, interview
questions, scoring rules, phases). This document covers **how** it is built and records the
decisions made in planning. Where they differ, this document wins and the README gets updated.

---

## 1. Intent

A free web app that trains Joshua and his classmates for remote IT / chat support jobs by making
them do the work: lessons, simulated tickets, a final shift, interview practice, and a printable
portfolio. Success means classmates can finish the track without help and come out able to explain
and perform basic support work, with practice work to show.

**Users:** Joshua's classmates (Philippine college students). Often on a phone or low-end laptop,
slow internet. Not for sale.

### Goals
- A classmate can finish Ticket 4 without help (Phase 1 bar), then the whole track.
- Progress follows a student between phone and laptop.
- Joshua can see how classmates are doing.
- Usable at 360 px wide, by keyboard, and on slow or dropping internet. "Dropping" means the app keeps
  working if the connection goes away after it has loaded. Opening the app cold with no connection
  (service worker / installable app) is **not** in version 1. *(Claude's call: it needs extra code
  and an offline sign-in design, and the README asks only for slow internet.)*

### Non-goals (version 1)
- Other tracks (Website VA, Technical VA, QA)
- Payments, job board, certificates
- AI chat or AI grading
- Video lessons
- Taglish or other languages (English only)
- Light mode or theme switching
- Anti-cheat. A student could edit their own scores; this is practice among classmates.
- Admin editing or resetting student data

### Anti-goals (failure even if it works)
- Promising or implying a job.
- Presenting practice work as real client work.
- Presenting content as expert-reviewed when it is not.
- Uploading interview recordings anywhere.
- One student being able to read another student's data.

---

## 2. Decisions made in planning

| # | Question | Decision |
|---|---|---|
| 1 | Who is it for? | Joshua and classmates. Free. Also Joshua's portfolio project. |
| 2 | Name | **Shift Ready** |
| 3 | Language | English only |
| 4 | Login | **Yes.** Google sign-in via Firebase, required. Purpose: sync progress across devices, and an admin view. |
| 5 | Content review | No human reviewer available. Content is **checked against trusted sources**, which are listed per lesson and ticket. Three-level label (below). |
| 6 | Reuse `netlearning` | Port selected pieces (section 7). Not the Next.js structure. |
| 7 | Visual style | **Dark mode only**, help-desk look, based on netlearning's "Server room" colors |
| - | Sync approach | **One Firestore document per student**, Firestore offline cache, per-field "keep the best" writes (approach A, section 4) |
| - | Admin sees | Scores, name and Gmail address. **Not** written replies or notes. Read-only. Joshua is the only admin. |
| - | Who can sign in | Anyone with a Google account |
| - | Export / import | **Dropped.** Cloud sync replaces it. |

### Content review label

Every lesson and ticket has `review: "draft" | "sourced" | "expert"`, shown on screen:

| Value | Label shown | Meaning |
|---|---|---|
| `draft` | Draft | Not checked yet |
| `sourced` | Checked against sources | Facts verified against official sources, listed under the content |
| `expert` | Reviewed by support professional | A person with real support experience checked it |

Content ships as `sourced` at best. Sources should be official where possible: Microsoft Learn for
Windows commands and tools, CISA / Google / Microsoft security guidance for phishing and identity
verification. Each content item carries `sources: { title: string; url: string }[]`.
This replaces the README's `reviewed: boolean`.

---

## 3. Stack

| Need | Choice | Why |
|---|---|---|
| App | React + Vite + TypeScript | Per README. A client-only single-page app; no server rendering needed. |
| Style | Tailwind CSS | Per README |
| Pages | React Router | Per README |
| Login | Firebase Authentication, Google provider only | Every student has a Google account; no passwords to handle |
| Progress | Cloud Firestore with persistent local cache | Sync across devices, works offline |
| Recording | Browser MediaRecorder | Built in. Recordings live only in memory. |
| PDF | Browser print page | No PDF package |
| Hosting | Vercel (static build) | Free, familiar. SPA rewrite so deep links work. |
| Tests | Vitest for logic; Firebase emulator + `@firebase/rules-unit-testing` for security rules | |

Firebase free (Spark) plan is enough for a class.

---

## 4. Login, sync and admin

### Who can sign in
**Anyone with a Google account** (Joshua's decision). No allowlist or domain check. Strangers who find
the link can sign in, get their own record, and appear in the admin list; the sign-in screen tells
everyone their name, email and scores are visible to the admin.

### Sign-in flow
1. Signed out: a sign-in screen with the app name, one sentence about what it is, a
   **Sign in with Google** button, and the line: *"Your name, email and scores are visible to the
   app admin. Interview recordings never leave your device."*
2. Signed in: the app. Everything except the sign-in screen requires sign-in.
3. Sign out lives in Settings.

Use popup sign-in everywhere (`signInWithPopup`), on phones too. Firebase's redirect best-practices page says
redirect sign-in breaks on hosts other than Firebase Hosting (such as Vercel) in browsers that block third-party
storage. If the browser blocks the popup, the app says: "Your browser blocked the sign-in window. Allow pop-ups for
this site and try again." Closing the popup shows nothing.

### Data model

One document per student: `users/{uid}`

```ts
type Progress = {
  name: string;            // from Google, editable in Settings
  email: string;           // from Google, not editable
  createdAt: Timestamp;
  lastActive: Timestamp;   // updated at most once per session start / save
  lessons:   Record<string, { best: number; passed: boolean }>;   // best = correct answers out of 5
  tickets:   Record<string, { best: number; passed: boolean; critical: boolean }>;
  shift:     { best: number; passed: boolean; critical: boolean } | null;
  interview: Record<string, true>;  // question ids marked done
  portfolio: string[];              // ids of work the student chose to include
};
```

- `tickets[id].critical` records whether the **best** attempt had a critical mistake (admin shows it).
- Written replies and notes are **not stored**. The portfolio shows the student's best attempt's
  writing only if it is stored locally (see "Portfolio writing" below).
- Readiness score is **computed**, never stored. Admin computes it with the same function.
  Inputs *(Claude's call; the README fixes only the weights)*:
  - Lessons 20%: lessons passed / 8
  - Tickets 40%: average over all 10 tickets of the best score, where a ticket counts as 0 if not
    attempted **or not passed** (a critical-mistake 90 is not practice completed)
  - Final shift 25%: best score if passed, else 0
  - Interview 15%: min(questions done, 10) / 10, since 10 of 15 is the pass mark

### Track order
Nothing is locked. Students can open any lesson, ticket, the final shift or interview practice at any
time. Home's **Continue** button goes to the first unfinished item in track order (lessons, tickets,
final shift, interview, portfolio). *(Claude's call: the README says "students can retry anything"
and Phase 1 tests Ticket 4 on its own.)*

### Saving: "keep the best"

- Each save updates only the one field that changed (`tickets.t4`, `lessons.l2`, ...), using
  dot-path `updateDoc`, never a whole-document overwrite.
- Before writing, compare with the cached value and only write if the new attempt is better.
  **A passing attempt always beats a failing one, whatever the score**; between two attempts with the
  same pass status, the higher score wins. So `best`, `passed` and `critical` always describe one
  real attempt, and a passed ticket never flips back to failed. *(Claude's call: a critical-mistake
  attempt can score 90 and still fail; it must not replace an 80 pass.)* This keeps the best result in
  normal use. Known edge case: two devices both offline improving the same item can leave the
  lower of the two after sync. Accepted.
- Firestore's persistent local cache (`persistentLocalCache` with multi-tab manager) makes reads
  and writes work offline and sync when back online.
- The first sign-in creates the document if missing.

### Portfolio writing
The portfolio needs the student's written reply and note for the tickets they choose. Since writing
is not sent to the server (admin must not read it), store the best attempt's reply and note in
`localStorage` on the device that wrote it, keyed by uid + ticket id. On another device the
portfolio shows the scores and the sample answer instead, with a note that the writing stays on the
device it was written on. *(Builder: if this proves confusing in Phase 5 testing, raise it; the
alternative is storing writing in a separate subcollection that admin rules cannot read.)*

### Admin
- **Who:** Joshua only. Admin identity is a single UID, written into `firestore.rules`, and a
  `VITE_ADMIN_UID` env var the client uses only to decide whether to show the Admin link.
  The rules are what enforce it.
- **Route:** `/admin`. Non-admins who open it see "Not found".
- **List:** name, Gmail, readiness %, lessons passed (x/8), tickets passed (x/10), final shift best,
  last active. Sortable by column, with a search box. All read-only.
- **Detail (click a student):** each lesson's best and pass/fail, each ticket's best, pass/fail and
  critical mistake flag, final shift, and interview questions done.
- **Never shows:** written replies, notes, recordings.

### Security rules (must be tested)
- A signed-in user can read and write only `users/{their uid}`.
- The admin UID can read any `users/*`. The admin cannot write other users' documents.
- Until Joshua signs in for the first time, `firestore.rules` holds the literal `ADMIN_UID_PLACEHOLDER`, so no one is admin.
- No one else can read or list anything.
- `email` and `createdAt` cannot be changed after creation.
- Basic shape checks (types of top-level fields); not anti-cheat.

---

## 5. App structure

```
src/
  content/       lessons.ts  tickets.ts  shift.ts  interview.ts   (data only)
  pages/         one file per screen
  components/    shared UI only
  lib/
    scoring.ts     ticket, shift, quiz and readiness scoring (pure functions)
    progress.ts    read/merge/save progress; the only file that talks to Firestore data
    firebase.ts    init app, auth, Firestore with offline cache
    auth.ts        sign in / out, current user hook
    clean.ts       shape-checking of anything read from storage (ported from netlearning)
  types.ts
firestore.rules
tests/           scoring, readiness, content integrity, rules (emulator)
docs/            ARCHITECTURE.md  CHECKLIST.md  ACTIVITY.md
```

### Screens
Per README, with these changes:
- **0. Sign in** (new)
- **8. Settings:** name, sign out. (Export, import and reset are dropped. Reset is dropped too;
  students can retry anything and the best score is kept.)
- **9. Admin** (new, Joshua only)

The ticket workspace layout is per the README sketch; on phones, three tabs: Chat, Facts, Resolve.

### Ticket data shape
Per README, except:
- `reviewed: boolean` becomes `review: "draft" | "sourced" | "expert"` plus `sources`.
- Checks that are commands (`ipconfig`, `ping`, `nslookup`) may carry a `terminal` scenario, so
  the student types the command into the ported fake terminal and reads real-looking output. Its
  fact is revealed once the command is run. Used at least in Tickets 4 and 5, and Lesson 5.

---

## 6. Look

- Dark only. Based on netlearning "Server room" palette (`#17243a` background, `#e7eef7` text).
- Help-desk feel: calm, dense, readable. Status and priority use text **and** color, never color alone.
- Contrast meets WCAG AA. Works at 360 px.

---

## 7. Reuse from `netlearning`

Path: `~/programming/webdev/netlearning` (Next.js 16). Copy and adapt; drop `"use client"` and swap
`next/link` for React Router `Link`.

| Port | From | Use |
|---|---|---|
| Fake Windows terminal | `src/visuals/Terminal.tsx`, `src/lab/sim.ts` | Command checks in tickets, Lesson 5 |
| Quiz, question card, review | `src/components/Quiz.tsx`, `QuestionCard.tsx`, `Review.tsx` | Lesson quizzes; pass mark 4 of 5 |
| Shape-check pattern | `clean()` in `src/lib/progress.ts` | `lib/clean.ts` |
| Dark palette | `src/lib/theme.ts`, `globals.css` | Server room colors only, no switcher |
| Reference only | modules 12 and 18, `src/visuals/terminals.tsx` | Notes when writing ticket and interview content; facts still get checked against sources |

Not ported: CCNA visuals, lab, exam, search, page structure.

---

## 8. Approaches considered (sync)

| | Approach | Trade-off | Outcome |
|---|---|---|---|
| **A** | One Firestore document per student, offline cache, per-field best-score writes | Rare offline two-device edge case can lose a best score | **Chosen**: least code, fits a class |
| B | One document per lesson and ticket | Avoids the edge case; more reads and code, slower admin | Rejected: too much for the size |
| C | localStorage as truth, custom sync to Firebase | Hand-written merge logic | Rejected: reimplements what Firestore does |

---

## 9. Build phases (updated from README)

| Phase | Build | Done when |
|---|---|---|
| 0 | Docs approved | Joshua approves |
| 1 | App shell, dark theme, ported terminal, Ticket 4 fully playable, scoring. **No login yet**; progress in memory. | A classmate can finish Ticket 4 without help |
| 2 | Firebase project, Google sign-in, Firestore sync, security rules + rules tests, all 10 tickets, inbox | Every ticket passes and fails correctly; progress shows up on a second device |
| 3 | 8 lessons with quizzes (ported quiz) | Lesson progress syncs |
| 4 | Final shift, interview practice | Recording works on Android Chrome and desktop; denied mic does not crash |
| 5 | Portfolio, readiness score, admin page | Portfolio prints on A4; admin sees classmates and cannot be reached by non-admins |
| 6 | Content sourcing pass, test with 5 classmates | Every item is `sourced` with listed sources; confusing parts fixed |

Content for each phase is checked against sources while it is written, not saved for Phase 6.
Phase 1 skips login so the core simulator can be tested on its own first.

---

## 10. Required tests

From README:
- Perfect answers with a full self-score give 100
- A critical mistake always fails the ticket
- The useless-action penalty stops at 10 points
- Readiness weights add up to 100%
- Broken or missing saved data does not crash the app
- Every ticket's `correctCause` and `correctFix` exist in its choices

Added:
- Security rules: a student cannot read or write another student's document; a non-admin cannot list users; admin can read but not write others
- "Keep the best": a lower score never replaces a higher one
- Every content item has a `review` value, and `sourced` items have at least one source

---

## 11. Left to the builder

- Exact component breakdown and file names inside `pages/` and `components/`
- Tailwind setup and exact tokens beyond the base palette
- Loading and offline indicators (should exist; form is open)
- Admin table sorting and search details
- Firebase project creation steps (document them in CHECKLIST.md; Joshua does the console steps)
