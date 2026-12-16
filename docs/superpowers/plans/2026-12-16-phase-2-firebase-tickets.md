# Phase 2: Firebase Sign-in, Sync and All 10 Tickets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Students sign in with Google, their best ticket results sync between devices through Firestore, and all 10 tickets are playable from an inbox, each checked against sources.

**Architecture:** Firebase is reached only through two small interfaces, `AuthApi` and `ProgressStore`, so the UI is tested with in-memory fakes and the real Firebase code is tested against the local emulator. Progress is one Firestore document per student (`users/{uid}`), updated one field at a time with the keep-the-best rule. Ticket content stays in `src/content/tickets.ts`.

**Tech Stack:** existing (React 19, Vite, TS, Tailwind 4, React Router, Vitest) + `firebase` (web SDK) + dev: `firebase-tools`, `@firebase/rules-unit-testing`.

**Spec:** `docs/ARCHITECTURE.md` (wins) and `README.md` (ticket content). Read §4 of ARCHITECTURE before Task 1.

## Global Constraints

- Main goal: make the student industry-ready as a VA. A ticket must never pass on an answer a real employer would reject.
- Sign-in: Google only, **`signInWithPopup` everywhere** (Firebase redirect-best-practices: redirect breaks on non-Firebase hosts in browsers that block third-party storage). `auth/popup-blocked` → message `"Your browser blocked the sign-in window. Allow pop-ups for this site and try again."`; `auth/popup-closed-by-user` / `auth/cancelled-popup-request` → no message.
- Sign-in screen copy, exactly: `"Your name, email and scores are visible to the app admin. Interview recordings never leave your device."`
- Open to anyone with a Google account. Admin = one UID written in `firestore.rules` as the literal `ADMIN_UID_PLACEHOLDER` until Joshua replaces it. No admin UI this phase.
- Firestore: one doc per student `users/{uid}`; never overwrite the whole doc after creation; ticket saves use dot-path `updateDoc` on `tickets.<id>` plus `lastActive`.
- Keep-the-best: a pass beats a fail whatever the score; same status → higher score.
- Written replies and notes are never sent to Firestore.
- Offline: `persistentLocalCache({ tabManager: persistentMultipleTabManager() })`.
- Tickets: never show the correct priority before the result (inbox and header show level and status, not priority).
- Content: `review: "sourced"` only if every teaching claim is confirmed on a listed official source page you opened; else `"draft"` plus a CHECKLIST Bugs line naming the unconfirmed claim. Simulated terminal output may approximate Windows layout.
- Emulator project id: `demo-shift-ready` (no real project needed for dev/tests).
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A Firestore doc that is missing fields, has wrong types, or was hand-edited: the app loads with defaults and never crashes. (Task 2 test)
2. Sign-in popup blocked or closed: friendly message only when blocked; the sign-in button works again. (Task 4 test)
3. Google account with no display name: name falls back to the part of the email before `@`. (Task 2 test)
4. Settings name empty, whitespace or over 80 characters: Save disabled for blank; input capped at 80; rules reject over 80. (Task 4 and Task 1 tests)
5. Signing out in the middle of a ticket: returns to the sign-in screen, no crash, and signing in again shows synced best scores. (Task 4 test)

---

## File structure

```
firebase.json  .firebaserc  firestore.rules  .env.example  vercel.json
vitest.emu.config.ts                 emulator-only tests (*.emu.test.ts)
src/lib/
  progressModel.ts   Progress, TicketRecord, cleanProgress, toRecord, isBetterRecord, newProgress (pure)
  progressStore.ts   ProgressStore interface + memoryStore (tests, dev without Firebase)
  firebase.ts        initFirebase(), firebaseAuthApi(), firestoreStore()
  auth.tsx           AppUser, AuthApi, AuthProvider, useAuth
  progress.tsx       ProgressProvider, useProgress (replaces bestScores.tsx, deleted)
src/pages/  SignIn.tsx  Inbox.tsx  Settings.tsx  (+ Home, TicketWorkspace, TicketResult updated)
src/content/tickets.ts   all 10 tickets
tests/
  renderApp.tsx                      test helper: fake auth + memoryStore
  progressModel.test.ts  auth.test.tsx  inbox.test.tsx
  rules.emu.test.ts  firestoreStore.emu.test.ts
```

---

### Task 1: Firebase config, security rules and rules tests

**Files:** Create `firebase.json`, `.firebaserc`, `firestore.rules`, `vitest.emu.config.ts`, `tests/rules.emu.test.ts`. Modify `package.json`, `vite.config.ts` (exclude `**/*.emu.test.ts` from `npm test`).

**Interfaces:**
- Produces: script `npm run test:emu` = `firebase emulators:exec --only firestore,auth --project demo-shift-ready "vitest run -c vitest.emu.config.ts"`; script `npm run emulators` = `firebase emulators:start --only firestore,auth --project demo-shift-ready`. Emulator ports: firestore 8080, auth 9099, UI off.
- Produces the document shape every later task writes: keys exactly `name, email, createdAt, lastActive, lessons, tickets, shift, interview, portfolio`.

Rules (the logic the tests pin): signed-in user reads/creates/updates only `users/{their uid}`; admin (`ADMIN_UID_PLACEHOLDER`) can read any user doc and list `users`; no one deletes; create requires `email == request.auth.token.email`; update cannot change `email` or `createdAt`; shape: `keys().hasOnly([...9 keys])`, `name` string 1–80 chars, `email` string, `lessons/tickets/interview` maps, `portfolio` list, `shift` map or null, `createdAt/lastActive` timestamps.

- [ ] **Step 1:** Install `firebase` and dev `firebase-tools @firebase/rules-unit-testing`. Add config files and scripts.
- [ ] **Step 2: Write failing tests** `tests/rules.emu.test.ts` (use `initializeTestEnvironment({ projectId: 'demo-shift-ready', firestore: { rules } })`, `assertSucceeds/assertFails`, a `validDoc(email)` helper using `serverTimestamp()`):
  - `student creates and reads own doc`
  - `student cannot read another student's doc`
  - `student cannot list users`
  - `signed-out user cannot read`
  - `create with someone else's email fails`
  - `update of email or createdAt fails`
  - `update with an extra field fails`; `name longer than 80 fails`; `empty name fails`
  - `dot-path ticket update succeeds`
  - `admin can read and list, cannot update another student's doc`
  - `nobody can delete`
- [ ] **Step 3:** `npm run test:emu` → FAIL (no rules yet / deny-all).
- [ ] **Step 4:** Write `firestore.rules`.
- [ ] **Step 5:** `npm run test:emu` → PASS; `npm test` still PASS and does not pick up `.emu` files.
- [ ] **Step 6: Commit** `"Add Firebase config and tested security rules"`.

---

### Task 2: Progress model (pure)

**Files:** Create `src/lib/progressModel.ts`, `tests/progressModel.test.ts`.

**Interfaces:**
- Consumes: `TicketScore` (`src/lib/scoring.ts`).
- Produces:
```ts
export type TicketRecord = { best: number; passed: boolean; critical: boolean }
export type Progress = {
  name: string; email: string
  lessons: Record<string, { best: number; passed: boolean }>
  tickets: Record<string, TicketRecord>
  shift: TicketRecord | null
  interview: Record<string, true>
  portfolio: string[]
}
export function displayName(name: string | null | undefined, email: string): string // trims, caps 80, falls back to email before '@'
export function newProgress(user: { name: string; email: string }): Progress
export function cleanProgress(raw: unknown, fallback: { name: string; email: string }): Progress
export function toRecord(score: TicketScore): TicketRecord   // best = total, critical = criticals.length > 0
export function isBetterRecord(next: TicketRecord, current: TicketRecord | undefined): boolean
```
- [ ] **Step 1: Write failing tests:**
  - `cleanProgress(undefined)`, `(null)`, `("x")`, `([])` → `newProgress(fallback)`
  - `keeps valid tickets and drops bad ones` (`{t1:{best:80,passed:true,critical:false}, t2:{best:"x"}, t3:null}` → only t1)
  - `drops non-finite or out-of-range best` (`NaN`, `-5`, `101`)
  - `bad name falls back to displayName of fallback`
  - `displayName("", "ana.reyes@gmail.com")` → `"ana.reyes"`; `displayName("  Ana  ", …)` → `"Ana"`; 100-char name → 80 chars
  - `toRecord` of a critical 90 → `{best: 90, passed: false, critical: true}`
  - `isBetterRecord`: pass beats higher fail; higher wins same status; equal is not better; anything beats undefined
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (port the never-throw style of netlearning `clean()`). **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `"Add progress model with safe parsing"`.

---

### Task 3: Progress store: memory and Firestore

**Files:** Create `src/lib/progressStore.ts`, `src/lib/firebase.ts`, `tests/progressStore.test.ts`, `tests/firestoreStore.emu.test.ts`, `.env.example`.

**Interfaces:**
- Consumes: Task 2 types.
- Produces:
```ts
// progressStore.ts
export interface ProgressStore {
  ensure(user: AppUser): Promise<void>                       // create doc if missing; else touch lastActive
  watch(user: AppUser, onChange: (p: Progress) => void): () => void  // emits cleaned progress, incl. local unsaved writes
  saveTicket(uid: string, ticketId: string, record: TicketRecord): Promise<void>
  saveName(uid: string, name: string): Promise<void>
}
export function memoryStore(seed?: Record<string, Progress>): ProgressStore
// firebase.ts
export function initFirebase(): { auth: Auth; db: Firestore }   // reads VITE_FIREBASE_* ; VITE_USE_EMULATORS=true connects 9099/8080
export function firestoreStore(db: Firestore): ProgressStore
export function firebaseAuthApi(auth: Auth): AuthApi              // Task 4 type; signInWithPopup + GoogleAuthProvider
```
`AppUser = { uid: string; name: string; email: string }` is defined in `src/lib/auth.tsx` (Task 4); create that file now with just the type exports `AppUser`, `AuthApi` so this task compiles.
`AuthApi = { watch(cb: (u: AppUser | null) => void): () => void; signIn(): Promise<void>; signOut(): Promise<void> }`.
Firestore `saveTicket`: `updateDoc(ref, { ['tickets.' + id]: record, lastActive: serverTimestamp() })`. `watch` uses `onSnapshot` and passes `cleanProgress(snap.data(), user)`. `.env.example` lists `VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID, VITE_ADMIN_UID, VITE_USE_EMULATORS`.
- [ ] **Step 1: Write failing tests**
  - `tests/progressStore.test.ts` (memory): `ensure creates a new progress once`; `watch emits after saveTicket`; `saveName updates name`; `unsubscribe stops updates`.
  - `tests/firestoreStore.emu.test.ts` (emulator, rules loaded, auth via `connectAuthEmulator` + emulator sign-in with a fake Google credential or `RulesTestEnvironment.authenticatedContext(uid,{email}).firestore()` passed to `firestoreStore`): `ensure creates a doc that passes the rules`; `ensure twice keeps createdAt`; `saveTicket writes only tickets.<id> and keeps other tickets`; `watch delivers cleaned progress`.
- [ ] **Step 2:** `npm test` and `npm run test:emu` → new tests FAIL.
- [ ] **Step 3:** Implement. **Step 4:** Both suites PASS.
- [ ] **Step 5: Commit** `"Add progress stores for memory and Firestore"`.

---

### Task 4: Sign-in, progress context, settings

**Files:** Create `src/pages/SignIn.tsx`, `src/pages/Settings.tsx`, `src/lib/progress.tsx`, `tests/renderApp.tsx`, `tests/auth.test.tsx`. Modify `src/lib/auth.tsx`, `src/App.tsx`, `src/main.tsx`, `src/components/Layout.tsx` (nav: Home, Tickets, Settings), `src/pages/Home.tsx`, `src/pages/TicketWorkspace.tsx`, existing UI tests to use `renderApp`. Delete `src/lib/bestScores.tsx`.

**Interfaces:**
- Consumes: `AuthApi`, `ProgressStore`, Task 2 functions.
- Produces:
```ts
export function AuthProvider(props: { api: AuthApi; children: ReactNode }): JSX.Element
export function useAuth(): { status: 'loading' | 'signed-out' | 'signed-in'; user: AppUser | null; error: string | null; signIn(): void; signOut(): void }
export function ProgressProvider(props: { store: ProgressStore; children: ReactNode }): JSX.Element
export function useProgress(): { progress: Progress | null; recordTicket(id: string, score: TicketScore): void; setName(name: string): void }
export function App(): JSX.Element   // unchanged name; gating inside
// tests/renderApp.tsx
export function renderApp(path: string, opts?: { user?: AppUser | null; store?: ProgressStore; api?: Partial<AuthApi> }): { user: UserEvent; store: ProgressStore }
```
`recordTicket` writes only if `isBetterRecord(toRecord(score), progress.tickets[id])`. App: `loading` → "Loading…"; `signed-out` → `SignIn`; signed-in → routes. `main.tsx` wires `initFirebase()`; `firebaseAuthApi`; `firestoreStore`. `ensure(user)` runs once per sign-in. Result page "Best so far" and Home read from `progress`.
- [ ] **Step 1: Write failing tests** `tests/auth.test.tsx`:
  - `signed-out shows the sign-in screen with the visibility notice` (exact copy from Global Constraints) and a `Sign in with Google` button
  - `popup blocked shows the allow-pop-ups message; closed popup shows nothing` (fake `signIn` rejecting `{code:'auth/popup-blocked'}` / `{code:'auth/popup-closed-by-user'}`)
  - `signing in shows Home with the user's name`
  - `settings: blank name disables Save; input has maxLength 80; saving updates the header greeting`
  - `sign out from a ticket returns to sign-in; signing back in shows the saved best score` (same memory store)
  - Update existing `app`/`workspace` tests to `renderApp(path)` with a default signed-in user; they must pass unchanged otherwise.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; delete `bestScores.tsx`. **Step 4:** `npm test` PASS, `npm run build` OK.
- [ ] **Step 5: Commit** `"Add Google sign-in, synced progress and settings"`.

---

### Task 5: Inbox and Continue

**Files:** Create `src/pages/Inbox.tsx`, `tests/inbox.test.tsx`. Modify `src/App.tsx` (route `/tickets`), `src/pages/Home.tsx`.

**Interfaces:**
- Consumes: `tickets`, `useProgress`.
- Produces: `export function nextTicket(tickets: Ticket[], progress: Progress): Ticket | undefined` in `src/lib/track.ts` (first ticket in list order whose record is missing or not passed).

Inbox row: `Ticket #N`, title, customer name, level, status text `New` / `Passed` / `Not passed`, best score if any. No priority. Home: greeting, `Tickets passed: X of 10`, **Continue** → `nextTicket` (or text `"All 10 tickets passed."` with a link to the inbox).
- [ ] **Step 1: Write failing tests:** `nextTicket` (none done → t1; t1 passed → next in order; failed t1 → t1; all passed → undefined); inbox lists all tickets in order with statuses from a seeded store and no `P1`–`P4` text; Home Continue links to the right ticket and shows `Tickets passed: 1 of 10`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5: Commit** `"Add ticket inbox and Continue"`.

---

### Task 6: Terminal support for the DNS ticket

**Files:** Modify `src/components/terminalSim.ts`, `src/lib/session.ts`, `tests/terminal.test.ts`, `tests/session.test.ts`.

- [ ] **Step 1: Write failing tests:** `ipconfig /flushdns prints "Successfully flushed the DNS Resolver Cache." and leaves the PC unchanged`; `/flushdns is a fix, not the ipconfig check`; with `{dnsWorks:false, up:['8.8.8.8',...]}` `ping 8.8.8.8` succeeds and `nslookup example.com` times out; `ipconfig /all` shows the manual DNS server.
- [ ] **Step 2:** FAIL. **Step 3:** Add `/flushdns` to `execute` and to `FIX_ARGS`. **Step 4:** PASS.
- [ ] **Step 5: Commit** `"Terminal: flushdns"`.

---

### Tasks 7–9: Ticket content, sourced (three batches)

**Task 7:** Tickets 1, 2, 3. **Task 8:** Tickets 5, 6, 7. **Task 9:** Tickets 8, 9, 10.

**Files:** Modify `src/content/tickets.ts` (order t1…t10), `tests/content.test.ts`.

Per ticket, from README "Content: the 10 tickets": id `t<N>`, title, level, customer, message, key questions/checks (value `key`, each with a `fact`), the listed facts, cause, fix, priority, escalate, traps (useless actions and/or wrong fixes with `why`), critical mistakes, tone notes (into `sampleReply` and `walkthrough`). Add ≥2 neutral and ≥2 useless actions, 4–5 causes, 4–5 fixes. Walkthrough 4–6 steps. Pinned criticals and flags:

| Ticket | priority | escalate | escalateCritical | critical (fix or action) |
|---|---|---|---|---|
| t1 | P3 | no | – | – |
| t2 | P3 | no | – | – |
| t3 | P1 | yes | yes | fix: reset/send password |
| t5 | P3 | no | – | – (terminal: DNS scenario, `afterRenew` = same settings) |
| t6 | P3 | no | – | fix: delete files without asking |
| t7 | P1 | yes | yes | fix: tell her to just delete the email |
| t8 | P2 | no | – | – |
| t9 | P1 | yes | – | fix: promise an exact repair time is a wrong fix (not critical) |
| t10 | P2 | no | – | – |

Also mark critical any wrong fix that would harm other people or data (same rule as Ticket 4).

- [ ] **Step 1: Write failing tests** in `tests/content.test.ts`: `tickets are t1…t10 in order`; the table above as one `it.each` (priority, escalate, escalateCritical, named critical fix ids); `t5 has a terminal where ping 8.8.8.8 works and nslookup fails`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3: Research, then write.** For each ticket, open official sources (Microsoft Learn / Microsoft Support for Windows, printing, storage, Outlook/Exchange bounces, Wi-Fi; CISA or vendor security guidance for Tickets 3 and 7) and confirm each teaching claim. List them in `sources`. Unconfirmed → `draft` + CHECKLIST Bugs line.
- [ ] **Step 4:** `npm test` PASS.
- [ ] **Step 5: Commit** `"Add Tickets N, N, N with sources"`.

---

### Task 10: Real-browser check, deploy config, docs

**Files:** Create `vercel.json` (SPA rewrite `{"rewrites":[{"source":"/(.*)","destination":"/"}]}`). Modify `docs/ARCHITECTURE.md` (popup-only sign-in; admin placeholder), `docs/CHECKLIST.md`, `docs/ACTIVITY.md`, `README.md` if needed.

- [ ] **Step 1:** `npm run emulators` + `VITE_USE_EMULATORS=true npm run dev`. Sign in with an emulator Google account; play Ticket 1 to a pass; open a second browser context with the same account: the pass shows there (sync).
- [ ] **Step 2:** 360 px and 1280 px: inbox, settings, sign-in, a ticket; no horizontal overflow; keyboard reaches everything.
- [ ] **Step 3:** Stop the emulator; with the app still open, play a ticket offline (DevTools offline / Playwright `context.setOffline(true)`); the best score shows; go back online; it persists after reload.
- [ ] **Step 4:** Update docs; tick Phase 2 build items (leave the second-real-device check for Joshua after the console steps).
- [ ] **Step 5:** `npm test`, `npm run test:emu`, `npm run build` all pass. **Commit** `"Phase 2 checks, deploy config and docs"`.
