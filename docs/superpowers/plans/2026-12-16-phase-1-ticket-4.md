# Phase 1: App Shell and Ticket 4 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A dark-themed Shift Ready app where a student can play Ticket 4 ("Connected but no internet") end to end (investigate with chat, checks and a fake terminal, resolve, self-score their writing) and get a scored result.

**Architecture:** Vite + React SPA. Ticket content is data (`src/content/`). Scoring and the investigation session are pure functions in `src/lib/` with unit tests; pages only render state and call them. The fake Windows terminal is ported from netlearning. No login or storage in this phase: best scores live in a React context for the session.

**Tech Stack:** React 19, Vite, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), React Router, Vitest + @testing-library/react + jsdom.

**Spec:** `docs/ARCHITECTURE.md` (wins) and `README.md` (content and scoring). Read both before Task 1.

## Global Constraints

- Main goal: make the student industry-ready as a VA. Prefer realism to gamification.
- Dark mode only. Palette from netlearning `[data-theme="dark"]`: panel `#0c1524`, surface `#17243a`, ink `#e7eef7`, on-ink `#0c1524`, muted `#a3b4cc`, line `#36496a`, warn `#f0b27a`, orange `#e8731a`, green `#2e9b57`, blue `#3b7de0`, brown `#a8693c`. No theme switcher.
- System font stack only (no web fonts: slow internet).
- Works at 360 px wide and by keyboard only. Color is never the only signal (priority/status/pass also in text). WCAG AA contrast.
- Content lives in `src/content/*.ts`, never in components.
- Do not invent technical facts. Each content item has `review: "draft" | "sourced" | "expert"` and `sources`. Mark `"sourced"` only if every technical claim was checked against a listed official source; otherwise `"draft"`. The label is shown on screen.
- Copy rules: writing score labelled **"Self-scored"**; ticket work labelled **"Practice work"**; never promise a job.
- New packages only those in Tech Stack.
- Pass mark: **75 of 100 with no critical mistake.**
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Student submits with empty or whitespace-only reply/note: Submit stays disabled until priority, cause, fix, escalate are chosen and both texts are non-blank. (Task 6 test)
2. Terminal input in odd forms (`IPCONFIG`, `  ipconfig  `, `ipconfig /all`): still counts as running the ipconfig check; empty input does nothing. (Task 4 test)
3. Clicking the same question or check twice: no duplicate chat line, fact, or penalty. (Task 3 test)
4. "Try again" after a result: investigation, choices and writing reset; best score kept and a worse attempt does not replace it. (Task 3 and Task 6 tests)
5. Unknown ticket URL (`/tickets/nope`): a "Ticket not found" page with a link home, no crash. (Task 6 test)

---

## File structure

```
index.html
vite.config.ts               Vite + Tailwind plugin + Vitest config (jsdom)
src/
  main.tsx                   router + BestScoresProvider
  index.css                  Tailwind import, theme tokens, .btn/.pop/.shake ported from netlearning
  types.ts                   Priority, Choice, Action, Ticket, Source, Review
  content/
    checklists.ts            REPLY_CHECKLIST, NOTE_CHECKLIST, PRIORITY_GUIDE
    tickets.ts               tickets: Ticket[]  (Ticket 4 only for now)
  lib/
    scoring.ts               scoreTicket, isBetter, PASS_MARK
    session.ts               investigation session (pure)
    bestScores.tsx           in-memory best-score context
  components/
    Terminal.tsx             ported fake Windows terminal
    terminalSim.ts           ported command logic (run, ip helpers)
    ReviewLabel.tsx          Draft / Checked against sources / Reviewed by support professional
    Layout.tsx               header + footer honesty line
  pages/
    Home.tsx
    TicketWorkspace.tsx      investigation + resolve form, phone tabs
    TicketResult.tsx         breakdown, missed items, samples, self-score
    NotFound.tsx
tests/
  scoring.test.ts  session.test.ts  content.test.ts  terminal.test.ts  workspace.test.tsx
```

---

### Task 1: Scaffold, theme and layout

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig*.json`, `src/main.tsx`, `src/index.css`, `src/components/Layout.tsx`, `src/pages/Home.tsx`, `src/pages/NotFound.tsx`, `tests/app.test.tsx`

**Interfaces:**
- Produces: routes `/` → `Home`, `/tickets/:id` → `TicketWorkspace` (added in Task 6), `*` → `NotFound`. `Layout` wraps all routes. Tailwind color utilities `bg-panel`, `bg-surface`, `text-ink`, `text-on-ink`, `text-muted`, `border-line`, `text-warn`, `pair-orange|green|blue|brown`.

- [ ] **Step 1:** `npm create vite@latest . -- --template react-ts` (keep README, docs, .gitignore), install `react-router`, `tailwindcss @tailwindcss/vite`, dev deps `vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`. Add `"test": "vitest run"`. Configure Vitest `environment: "jsdom"`.
- [ ] **Step 2: Write the failing test** `tests/app.test.tsx`
  - `renders the app name`: render the app at `/` → `getByRole("heading", { name: "Shift Ready" })` exists.
  - `shows the honesty line`: text `"Practice only. Finishing does not guarantee a job."` is in the footer.
  - `unknown route shows not found`: render at `/zzz` → text `"Page not found"` and a link named `"Go home"`.
- [ ] **Step 3:** Run `npm test` → FAIL.
- [ ] **Step 4: Implement.** `index.css`: `@import "tailwindcss";`, `:root` tokens from Global Constraints, `@theme inline` mapping as netlearning `globals.css` lines 44–58 (drop the font vars; use system stack), body `bg-panel text-ink`. Port `.btn`, `.btn-quiet`, `.pop`, `.shake` from `~/programming/webdev/netlearning/src/app/globals.css` with `prefers-reduced-motion` respected. `Home`: h1 "Shift Ready", one line on what it is, a **Start Ticket 4** link to `/tickets/t4` (best score shown from Task 6 context later). Export an `App` route tree so tests can render it with `MemoryRouter`.
- [ ] **Step 5:** `npm test` → PASS. `npm run build` → no errors.
- [ ] **Step 6: Commit** (includes the docs from Phase 0)
```bash
git add -A && git commit -m "Scaffold Shift Ready: Vite, Tailwind dark theme, routes, Phase 0 docs"
```

---

### Task 2: Types and scoring

**Files:**
- Create: `src/types.ts`, `src/content/checklists.ts`, `src/lib/scoring.ts`, `tests/scoring.test.ts`

**Interfaces:**
- Produces (`src/types.ts`):
```ts
export type Priority = "P1" | "P2" | "P3" | "P4";
export type Review = "draft" | "sourced" | "expert";
export type Source = { title: string; url: string };
export type Choice = { id: string; label: string };
// Copied from netlearning Terminal.tsx minus ticket/notes/diagnosis; terminalSim.ts imports it from here.
export type Scenario = {
  ip: string; prefix: number; gateway: string; dns: string; dhcp: boolean;
  up: string[]; names: Record<string, string>; dnsWorks: boolean;
};
export type Action = Choice & {
  kind: "ask" | "check";
  reveals: string;          // ask: the customer's reply in chat. check: the result text.
  fact?: string;            // short line added to "Facts found"; required when value is "key"
  value: "key" | "neutral" | "useless";
  critical?: boolean;
  command?: string;         // check run by typing this command in the terminal (e.g. "ipconfig")
};
export type Ticket = {
  id: string; title: string; level: "easy" | "medium" | "hard";
  customer: { name: string; mood: string; device: string };
  message: string;
  actions: Action[];
  causes: Choice[]; correctCause: string;
  fixes: (Choice & { critical?: boolean; why: string })[]; correctFix: string;
  priority: Priority; escalate: boolean;
  escalateCritical?: boolean;   // a wrong escalation choice is a critical mistake (Tickets 3, 7)
  terminal?: Scenario;          // fake PC for command checks
  sampleReply: string; sampleNote: string;
  review: Review; sources: Source[];
};
```
- Produces (`src/content/checklists.ts`): `REPLY_CHECKLIST: string[]` = `["Acknowledges the problem", "Uses plain words", "Gives clear steps", "Says what happens next", "Stays polite"]`; `NOTE_CHECKLIST: string[]` = `["Problem", "What was checked", "Cause", "Fix", "Result or next step"]`; `PRIORITY_GUIDE: { id: Priority; meaning: string }[]` from README "Priority guide", plus the line `"Real companies use their own rules."`.
- Produces (`src/lib/scoring.ts`):
```ts
export const PASS_MARK = 75;
export type TicketAttempt = {
  taken: string[]; priority: Priority | null; cause: string | null; fix: string | null;
  escalate: boolean | null; replyChecks: boolean[]; noteChecks: boolean[];
};
export type TicketScore = {
  investigation: number; cause: number; fix: number; priorityEscalation: number; writing: number;
  penalty: number; total: number; passed: boolean;
  criticals: string[];       // human-readable reason per critical mistake
  missedKey: Action[]; uselessTaken: Action[];
};
export function scoreTicket(ticket: Ticket, attempt: TicketAttempt): TicketScore;
export function isBetter(next: TicketScore, current: TicketScore | undefined): boolean;
```
Rules: investigation = `Math.round(20 * keyTaken / keyTotal)`; cause 25 or 0; fix 20 or 0; priority 10 + escalation 5; writing = 2 per ticked item across the 5 reply + 5 note items; penalty = `min(10, 2 * uselessTaken)`; total = `max(0, sum − penalty)`; criticals from: taken action with `critical`, chosen fix with `critical` (reason = its `why`), `escalateCritical` and `escalate !== ticket.escalate`; passed = `total >= PASS_MARK && criticals.length === 0`. `isBetter`: true if no current; a pass beats a fail; same pass status → higher total.

- [ ] **Step 1: Write failing tests** in `tests/scoring.test.ts` using a small fixture ticket defined in the test (2 key, 1 neutral, 7 useless actions, one critical action, one critical fix, `escalateCritical: true`):
  - `perfect attempt scores 100 and passes` → total 100, passed true
  - `critical action fails even at high score` → criticals.length 1, passed false
  - `critical fix fails and reports its why` → criticals[0] equals that fix's `why`
  - `wrong escalation is critical only when escalateCritical`
  - `useless penalty caps at 10` → 6 useless taken → penalty 10
  - `half the key actions gives 10 investigation points`
  - `unanswered choices score 0 for those parts`
  - `total never below 0`
  - `74 fails, 75 passes` (vary writing ticks to land on each)
  - `isBetter: pass beats higher-scoring fail; higher total wins within same status; anything beats undefined`
- [ ] **Step 2:** `npx vitest run tests/scoring.test.ts` → FAIL (module missing).
- [ ] **Step 3:** Implement `types.ts`, `checklists.ts`, `scoring.ts` as specified.
- [ ] **Step 4:** Run again → PASS.
- [ ] **Step 5: Commit** `git commit -m "Add ticket types and scoring"` (with the files above).

---

### Task 3: Investigation session

**Files:**
- Create: `src/lib/session.ts`, `tests/session.test.ts`

**Interfaces:**
- Consumes: `Ticket`, `Action` (Task 2).
- Produces:
```ts
export type ChatLine = { from: "customer" | "you"; text: string };
export type Session = { taken: string[]; chat: ChatLine[]; facts: string[] };
export function startSession(ticket: Ticket): Session;          // chat = [{customer, ticket.message}]
export function takeAction(ticket: Ticket, s: Session, actionId: string): Session;
export function runCommand(ticket: Ticket, s: Session, input: string): Session; // marks matching command actions taken
```
`takeAction`: no-op if already taken or unknown id. `ask` → append `you: label`, `customer: reveals`. `check` → no chat lines. Either way append `fact` to facts if present. `runCommand`: normalize (trim, lowercase, collapse spaces); first word compared with each untaken action's `command` first word; match → same as `takeAction`. Empty input → unchanged.

- [ ] **Step 1: Write failing tests:**
  - `start shows the customer message`
  - `asking adds question and reply to chat and the fact to facts`
  - `taking the same action twice changes nothing` (deep-equal, same `taken` length)
  - `unknown action id changes nothing`
  - `runCommand matches "IPCONFIG", "  ipconfig  ", "ipconfig /all"` → ipconfig action taken once
  - `runCommand with empty input or unrelated command changes nothing`
  - `startSession again after actions gives a clean session` (retry)
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `git commit -m "Add ticket investigation session"`

---

### Task 4: Port the fake terminal

**Files:**
- Create: `src/components/terminalSim.ts`, `src/components/Terminal.tsx`, `tests/terminal.test.ts`
- Source: `~/programming/webdev/netlearning/src/visuals/Terminal.tsx`, `~/programming/webdev/netlearning/src/lab/sim.ts`

**Interfaces:**
- Consumes: `Scenario` from `src/types.ts` (Task 2).
- Produces: `export function run(s: Scenario, input: string): string[]` (export it; move from Terminal.tsx into `terminalSim.ts` together with `parseIp`, `maskText`, `sameNet` and only the helpers they need from `sim.ts`); `export function Terminal(props: { scenario: Scenario; onRun?: (input: string) => void }): JSX.Element`.

- [ ] **Step 1: Write failing tests** for `run` with a Ticket 4–style scenario (`ip: "169.254.71.12"`, `prefix: 16`, `gateway: ""`, `dns: ""`, `dhcp: true`, `up: []`, `dnsWorks: false`):
  - `ipconfig shows an Autoconfiguration IPv4 Address of 169.254.71.12`
  - `ping 8.8.8.8 fails` (output contains `"General failure"` or `"unreachable"`, and `Received = 0`)
  - `unknown command says it is not recognized`
  - `IPCONFIG works the same as ipconfig`
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port. Remove `"use client"`, the ticket blockquote and `diagnosis`/`QuestionCard`. Call `onRun?.(text)` after each submitted command (typed or suggestion). Suggestions: `ipconfig`, `ping 8.8.8.8`, `ping example.com`, `nslookup example.com`. Keep `role="log"` and the labelled input.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `git commit -m "Port fake Windows terminal from netlearning"`

---

### Task 5: Ticket 4 content, sourced

**Files:**
- Create: `src/content/tickets.ts`, `src/components/ReviewLabel.tsx`, `tests/content.test.ts`

**Interfaces:**
- Consumes: `Ticket`, `Scenario` (Task 2).
- Produces: `export const tickets: Ticket[]`; `export function getTicket(id: string): Ticket | undefined`; `ReviewLabel({ review, sources })` that shows the label text from ARCHITECTURE.md §2 and, if any, a "Sources" list of links.

Ticket 4 values pinned by README: id `"t4"`, title `"Connected but no internet"`, level `"medium"`, customer Mark, office staff, frustrated, device Windows 11, message `"It says connected but nothing loads. Everyone else is fine."`. Key asks: only your PC? / when did it start? / cable or Wi-Fi?. Key check: `ipconfig` (with `command: "ipconfig"`, fact `"IP address is 169.254.x.x"`). Facts: only his PC; IP 169.254.x.x. Correct cause: PC did not get an IP address from DHCP. Correct fix: `ipconfig /release` then `ipconfig /renew`, confirm valid IP, open a website. Priority P3, escalate false. Trap: blaming the internet provider (useless action and wrong cause). Include at least 2 neutral and 3 useless actions and 4–5 plausible wrong causes and fixes, each fix with a `why`. Sample reply and note: use README's "Example: bad vs good note" good note as the sample note's model. `terminal`: the scenario from Task 4 tests.

- [ ] **Step 1: Write failing tests** in `tests/content.test.ts` (loop over all `tickets`):
  - `correctCause and correctFix exist in choices`
  - `action, cause and fix ids are unique within a ticket`
  - `every key action has a fact`
  - `every command action has a terminal scenario on its ticket`
  - `sourced or expert items list at least one source with an https url`
  - `getTicket("t4") returns Ticket 4; getTicket("nope") is undefined`
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Research, then write the content.** Verify every technical claim (169.254 = APIPA when DHCP fails; what `/release` and `/renew` do; the `ipconfig` output wording) against official sources: start with Microsoft Learn's `ipconfig` command reference and Microsoft's APIPA/DHCP documentation. Open each URL and confirm it says what the content claims. List each one in `sources`. Set `review: "sourced"` only if all claims are confirmed; otherwise `"draft"` and note the gap in `docs/CHECKLIST.md` under Bugs.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `git commit -m "Add Ticket 4 content with sources"`

---

### Task 6: Ticket workspace, resolve and result

**Files:**
- Create: `src/lib/bestScores.tsx`, `src/pages/TicketWorkspace.tsx`, `src/pages/TicketResult.tsx`, `tests/workspace.test.tsx`
- Modify: `src/main.tsx` (route + provider), `src/pages/Home.tsx` (show Ticket 4 best score and pass/fail in text)

**Interfaces:**
- Consumes: `getTicket`, `startSession`/`takeAction`/`runCommand`, `scoreTicket`/`isBetter`/`PASS_MARK`, `Terminal`, `ReviewLabel`, checklists.
- Produces: `BestScoresProvider`, `useBestScores(): { best: Record<string, TicketScore>; record(id: string, score: TicketScore): void }` (`record` keeps the old one unless `isBetter`).

Screen flow (one route, `/tickets/:id`, three stages held in component state):
1. **Investigate + resolve:** header "Ticket #4" with customer, device, status, priority-in-text, `ReviewLabel`, "Practice work". Chat (customer message, ask buttons). Facts found + check buttons + `Terminal` (when `ticket.terminal`). Resolve: selects Priority (with PRIORITY_GUIDE shown), Cause, Fix, Escalate? (Yes/No), textareas "Reply to customer" and "Internal ticket note", **Submit** disabled until all four selects are set and both texts are non-blank.
   - At `< md` (768 px): three tabs **Chat**, **Facts**, **Resolve** (buttons with `aria-pressed` or a proper tablist); at `md+`: chat and facts side by side, resolve below (README sketch).
2. **Self-score:** student's reply beside `sampleReply` with REPLY_CHECKLIST checkboxes; student's note beside `sampleNote` with NOTE_CHECKLIST. Button **See my score**. Label the section "Self-scored".
3. **Result (`TicketResult`):** total out of 100, PASSED / NOT PASSED in text, part breakdown (investigation, cause, fix, priority & escalation, writing *(self-scored)*, penalty), each critical reason, "Questions and checks you missed" (`missedKey` labels), "Didn't help" (`uselessTaken`), the chosen wrong fix's `why`, best score so far. Buttons **Try again** (fresh session, writing cleared) and **Home**. Record the score with `record`.

- [ ] **Step 1: Write failing tests** in `tests/workspace.test.tsx` (render app in `MemoryRouter` with the provider, use `userEvent`):
  - `perfect play of Ticket 4 scores 100`: click all key asks, type `ipconfig` in the terminal, choose P3 / correct cause / correct fix / No, type reply and note, submit, tick all 10 boxes, See my score → text `"100"` and `"PASSED"`
  - `submit is disabled until choices are made and texts are non-blank` (whitespace-only reply keeps it disabled)
  - `typing ipconfig reveals the 169.254 fact in Facts found`
  - `try again clears the session but keeps the best score`: perfect run, Try again → chat has only the opening message; a worse second run → Home still shows best 100
  - `unknown ticket shows Ticket not found with a Go home link`
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement as above. Keep components flat; all text that is content comes from `tickets.ts`/`checklists.ts`.
- [ ] **Step 4:** `npm test` → all PASS. `npm run build` → OK.
- [ ] **Step 5: Commit** `git commit -m "Make Ticket 4 playable end to end"`

---

### Task 7: Real-browser check and phase wrap-up

**Files:**
- Modify: `docs/CHECKLIST.md`, `docs/ACTIVITY.md`

- [ ] **Step 1:** `npm run dev`, open in a browser (Playwright or Chrome tools). At **360×740**: tabs switch, nothing overflows horizontally, terminal usable. At **1280×800**: two-column layout. Play Ticket 4 to a pass and to a fail (pick "internet provider outage").
- [ ] **Step 2:** Keyboard only: Tab through actions, terminal input, selects, checkboxes, submit; focus is always visible.
- [ ] **Step 3:** Fix anything found; re-run `npm test`.
- [ ] **Step 4:** Tick Phase 1 build items in `CHECKLIST.md` (leave "classmate finishes without help" unticked for Joshua); add an `ACTIVITY.md` entry.
- [ ] **Step 5: Commit** `git commit -m "Phase 1 checks and docs"`. Stop here so Joshua can test with a classmate.
