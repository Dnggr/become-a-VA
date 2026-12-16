# Checklist

Main goal: make the student industry-ready as a VA / support worker. See `ARCHITECTURE.md`.

## Phases

- [x] **Phase 0:** Answer open questions, write docs. Approved 2026-12-16.
- [ ] **Phase 1:** App shell, dark theme, ported terminal, Ticket 4 fully playable, scoring. No login.
  - [x] Built and tested (43 automated tests; checked at 360 px and 1280 px, keyboard-only pass run). 2026-12-16
  - [ ] Done when: a classmate can finish Ticket 4 without help. **(Joshua to test)**
- [ ] **Phase 2:** Firebase (Google sign-in, Firestore sync, security rules + tests), all 10 tickets, inbox.
  - Done when: every ticket passes and fails correctly; progress shows up on a second device.
  - [x] Built and tested with the Firebase emulator: 203 app tests + 19 rules/store tests; sign-in, sync across two browser sessions, offline play then reconnect, 360 px and 1280 px, keyboard. 2026-12-16
  - [ ] Second real device on the real Firebase project. **(Joshua, after the console steps)**
- [ ] **Phase 3:** 8 lessons with quizzes.
  - Done when: lesson progress syncs.
- [ ] **Phase 4:** Final shift, interview practice.
  - Done when: recording works on Android Chrome and desktop; denied mic does not crash.
- [ ] **Phase 5:** Portfolio, readiness score, admin page.
  - Done when: portfolio prints on A4; admin works and non-admins cannot reach it.
- [ ] **Phase 6:** Content sourcing pass, test with 5 classmates.
  - Done when: every item is `sourced` with listed sources; confusing parts fixed.

## Joshua's console steps (before Phase 2 goes live)

- [ ] Create a Firebase project (Spark plan)
- [ ] Enable Authentication → Google provider
- [ ] Create a Firestore database
- [ ] Add a web app and copy its config into `.env.local`
- [ ] Add the Vercel domain to Authentication → Authorized domains
- [ ] After first sign-in, copy your UID into `firestore.rules` and `VITE_ADMIN_UID`

## Bugs

- [x] Ticket 4 sourced 2026-12-16 (APIPA, ipconfig, ping on Microsoft Learn). Not found in an official source, so worded as a contingency: whether `/release` and `/renew` need an admin prompt.

- [ ] Terminal: the `ipconfig /flushdns` success line ("Successfully flushed the DNS Resolver Cache.") is from memory; no official page shows the output. The terminal is a simulation, so this is allowed, but check it on a real Windows PC.
- [ ] Ticket 3: "call back on the number on file" is house practice. Sources say "use a known contact method" (CISA).

## Suggestions / later

- Bundle is about 222 kB gzipped since Firebase was added. If phones on slow data load slowly, split the Firebase code out of the first load.

- Taglish lesson explanations, if classmates struggle with English-only lessons
- Light mode, if classmates ask
- Find a support professional to move content from `sourced` to `expert`
- Opening the app with no connection (service worker)
- Later tracks: QA tester, Website VA, Technical VA (only after this track is tested)
