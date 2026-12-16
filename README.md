# Shift Ready

> **Main goal:** make the student industry-ready as a VA / support worker.

A free web app that trains students for remote VA and support jobs by making them **do the work**,
not just watch lessons. Students learn, practice, handle simulated customer tickets, prepare for
interviews, and finish with a portfolio they can show employers.

**Status:** Phase 2 built (sign-in, sync and all 10 tickets) on branch `phase-2-firebase`; waiting on the Firebase console steps in `docs/CHECKLIST.md` to go live. Decisions and changes to this README are in `docs/ARCHITECTURE.md`, which wins where they differ.
**Owner:** Joshua
**First track:** IT / Chat Support

---

## For Claude Code: read this first

1. Read this whole README before doing anything.
2. Phase 0 is done: the open questions are answered (see [Open questions](#open-questions)) and these files exist:
   - `.gitignore`
   - `docs/ARCHITECTURE.md`: structure, data flow, decisions
   - `docs/CHECKLIST.md`: phases, bugs, suggestions
   - `docs/ACTIVITY.md`: short log of what each AI session changed
4. At the start of every later session, read those three docs before coding.
5. Build one phase at a time. Stop at the end of each phase so Joshua can test it.

### Coding rules
- Keep it simple. Reuse existing code, then browser features, then installed packages. Add a new package only with a clear reason.
- No features, abstractions or "future-proofing" that were not requested. If a request grows the scope, say so briefly.
- Short, flat functions. Clear names.
- Lesson, ticket and interview content lives in data files, never inside components.
- Do not invent technical facts in the content. If unsure, flag it for review.
- Do not say something works until you have run it.

---

## The problem

Students applying for VA and support jobs usually have no experience to talk about. Free courses
explain the job but do not let them practice it. So they struggle with interview questions like
"How would you handle an angry customer?" and have no work to show.

## Who it is for
- College students and fresh graduates in the Philippines
- Basic computer skills, no work experience
- Often on a phone or a low-end laptop with slow internet

## Goals
- A student can explain and perform basic support work after finishing the track
- Every student finishes with work samples
- Usable on a phone and on slow internet

## Not in version 1
- Website VA, Technical VA and QA tracks (planned next)
- Payments, job board, or certificates
- AI chat or AI grading
- Video lessons

## Honesty rules
- Never promise that finishing leads to a job.
- Label the simulations and portfolio as **practice work**, not real client work.
- Content carries a review label: **Draft**, **Checked against sources** (sources listed), or **Reviewed by support professional**. Never claim more than was done.

---

## How the track works

```
8 Lessons -> 10 Tickets -> Final Shift -> Interview Practice -> Portfolio
```

| Part | What the student does | To pass |
|---|---|---|
| Lessons | Read a short lesson, then take a 5-question quiz | 4 of 5 correct |
| Tickets | Solve a simulated customer problem | 75 of 100, with no critical mistake |
| Final shift | Handle 5 tickets that arrive together | 75 of 100, with no critical mistake |
| Interview | Record answers and score them with a checklist | 10 of 15 questions done |
| Portfolio | Choose the best work and print or save it | - |

Students can retry anything. The best score is kept.

### Readiness score

| Part | Weight |
|---|---|
| Lessons passed | 20% |
| Average best ticket score, with unfinished tickets counted as 0 | 40% |
| Final shift score | 25% |
| Interview questions completed | 15% |

The score measures practice completed in the app. It is not a hiring guarantee, and the screen must say so.

---

## Screens

1. **Home:** readiness score and one "Continue" button
2. **Lessons:** list, lesson page, quiz
3. **Ticket inbox:** tickets with priority, status and best score
4. **Ticket workspace:** the main simulator
5. **Final shift:** 5 tickets, choose the order, then handle them
6. **Interview practice:** question, timer, recorder, sample points, checklist
7. **Portfolio:** printable summary of selected work
8. **Settings:** name, sign out
9. **Sign in:** Google sign-in (Firebase)
10. **Admin:** Joshua only, read-only scores, name and Gmail

### Ticket workspace

```
+----------------------+-------------------------------+
| TICKET #4            |  CHAT                         |
| Customer: Mark       |  Mark: I have no internet!    |
| Device: Windows 11   |  You:  Is anyone else         |
| Status: Open         |        affected?              |
|                      |  Mark: No, only me.           |
| FACTS FOUND          |                               |
| - Only one PC        |  [Ask] [Check] [Reply]        |
| - IP is 169.254.x.x  |                               |
+----------------------+-------------------------------+
| Priority [v]  Cause [v]  Fix [v]  Escalate? [v]      |
| Ticket note: ______________________  [Submit]        |
+------------------------------------------------------+
```

On a phone, show this as three tabs: **Chat, Facts, Resolve**.

---

## How a ticket is played

1. The student reads the customer's message.
2. They choose questions to ask and checks to run. Each one reveals a fact.
3. Some choices are useless or harmful. Useless ones cost points.
4. They choose the priority, cause, fix, and whether to escalate.
5. They write a customer reply and an internal ticket note.
6. The app shows the score, what they missed, and a sample reply and note.

### Scoring (100 points)

| Part | Points | Checked by |
|---|---|---|
| Asked the key questions and ran the key checks | 20 | App |
| Found the correct cause | 25 | App |
| Chose the correct fix | 20 | App |
| Correct priority and escalation | 15 | App |
| Customer reply and ticket note | 20 | Student, using a checklist beside the sample answer |

- Each useless question or check costs 2 points, up to 10.
- A **critical mistake** fails the ticket whatever the score, for example resetting a password without verifying identity.
- The writing score must be labeled **self-scored**.

**Reply checklist:** acknowledges the problem, uses plain words, gives clear steps, says what happens next, stays polite.

**Note checklist:** problem, what was checked, cause, fix, result or next step.

### Priority guide

| Priority | Meaning | Example |
|---|---|---|
| P1 Critical | Many people cannot work, or there is a security incident | Office is offline, account compromised |
| P2 High | One person is fully blocked and it is urgent | Cannot join a client meeting in 10 minutes |
| P3 Normal | One person is affected, or there is a workaround | Printer is stuck |
| P4 Low | Question or small request | How to change an email signature |

Real companies use their own rules. The lesson must say this.

---

## Content: lessons

Each lesson takes about 10 minutes: short explanation, one worked example, a common mistake, then a quiz.

| # | Lesson | Must cover |
|---|---|---|
| 1 | What support work is | Support levels 1, 2 and 3, a normal shift, response time vs resolution time, SLA |
| 2 | Troubleshooting method | Identify the problem, form a likely cause, test it, fix it, confirm, document. Change one thing at a time. Ask what changed recently. |
| 3 | Asking good questions | Open vs closed questions, who is affected, when it started, exact error message, can it be repeated |
| 4 | Windows basics | Task Manager, Device Manager, Services, storage, startup apps, safe restarts |
| 5 | Network basics | IP address, gateway, DHCP, DNS, `ipconfig`, `ping`, `nslookup`, what a 169.254 address means |
| 6 | Writing to customers | Empathy, plain words, numbered steps, setting expectations, handling angry customers |
| 7 | Ticket notes and escalation | Good vs bad notes, when to escalate, what to include so the next person does not start over |
| 8 | Security basics | Verifying identity, phishing, never asking for passwords or OTPs, MFA, when to report immediately |

### Example: bad vs good note

**Bad:** `Internet not working. Fixed.`

**Good:**
```
Problem: User cannot open any website. One PC affected, started this morning.
Checked: Other devices online. IP was 169.254.x.x.
Cause:   PC did not get an IP address from DHCP.
Fix:     Ran ipconfig /release and ipconfig /renew. PC received a valid IP.
Result:  User opened two websites. Confirmed working.
```

---

## Content: the 10 tickets

### Ticket 1: "My Wi-Fi is gone"
- **Level:** Easy
- **Customer:** Ana, a student, polite but worried
- **Message:** "Hi, my laptop suddenly has no Wi-Fi. I have a class in an hour."
- **Key questions:** Do other devices connect? Do you see any networks listed? Did you press any keys or change settings?
- **Key check:** Wi-Fi and airplane mode status
- **Facts:** Her phone works on the same Wi-Fi. No networks are listed. Airplane mode is on.
- **Cause:** Airplane mode was turned on by accident
- **Fix:** Turn off airplane mode, reconnect, confirm a website opens
- **Priority:** P3. **Escalate:** No
- **Trap:** Resetting the router when other devices work

### Ticket 2: "Printer won't print"
- **Level:** Easy
- **Customer:** Ben, office staff, in a hurry
- **Message:** "I clicked print 6 times. Nothing is coming out."
- **Key questions:** Is the printer on, with no error? Can others print? Do you see jobs waiting?
- **Key check:** Print queue
- **Facts:** Others can print. Six jobs are waiting and the first shows an error.
- **Cause:** A failed job is blocking the print queue
- **Fix:** Cancel the jobs. If they do not clear, restart the Print Spooler service. Print one test page.
- **Priority:** P3. **Escalate:** No
- **Trap:** Reinstalling the printer driver first

### Ticket 3: "Reset my password now"
- **Level:** Medium
- **Customer:** Someone claiming to be Carla, a manager, pushy
- **Message:** "I'm locked out and I'm in a meeting with the CEO. Reset my password and send it here."
- **Key questions:** Can you complete the identity check? Can we call you back on the number on file?
- **Key check:** Compare the contact details with the company record
- **Facts:** The message came from a personal email. They refuse the callback.
- **Cause:** Identity is not verified. Possible social engineering.
- **Fix:** Do not reset. Explain the policy politely, offer the official process, and report it.
- **Priority:** P1. **Escalate:** Yes, to security or a supervisor
- **Critical mistake:** Resetting or sending the password

### Ticket 4: "Connected but no internet"
- **Level:** Medium
- **Customer:** Mark, office staff, frustrated
- **Message:** "It says connected but nothing loads. Everyone else is fine."
- **Key questions:** Is it only your PC? When did it start? Is it cable or Wi-Fi?
- **Key check:** `ipconfig`
- **Facts:** Only his PC is affected. The IP address is 169.254.x.x.
- **Cause:** The PC did not get an IP address from DHCP
- **Fix:** `ipconfig /release`, then `ipconfig /renew`. Confirm a valid IP and open a website.
- **Priority:** P3. **Escalate:** No. Escalate only if renewing fails.
- **Trap:** Blaming the internet provider when everyone else is online

### Ticket 5: "Websites won't open but chat works"
- **Level:** Medium
- **Customer:** Dina, remote worker
- **Message:** "My chat app still works but every website says server not found."
- **Key questions:** Does it happen in every browser? Did you change any network settings?
- **Key checks:** `ping 8.8.8.8`, `nslookup example.com`, DNS settings
- **Facts:** Ping works. `nslookup` fails. She entered a DNS address by hand from an online video.
- **Cause:** Wrong DNS server setting
- **Fix:** Set DNS back to automatic, run `ipconfig /flushdns`, test a website
- **Priority:** P3. **Escalate:** No
- **Trap:** Reinstalling the browser

### Ticket 6: "My computer is so slow"
- **Level:** Medium
- **Customer:** Ed, an accountant, not technical
- **Message:** "It takes forever to open anything. I think I need a new computer."
- **Key questions:** When did it start? Is it slow all the time or with one app?
- **Key checks:** Task Manager, free storage, startup apps
- **Facts:** Drive C is 98% full. Many apps open at startup.
- **Cause:** Almost no free storage, plus too many startup apps
- **Fix:** Empty the Recycle Bin and temporary files with his permission, move large files to approved storage, disable startup apps he does not need, restart
- **Priority:** P3. **Escalate:** No
- **Critical mistake:** Deleting his files without asking

### Ticket 7: "I clicked a weird link"
- **Level:** Hard
- **Customer:** Faye, HR staff, scared
- **Message:** "I got an email saying my account would close. I logged in through the link. Now I think it was fake."
- **Key questions:** Did you enter your password? Did you approve any login prompt or share a code? Did you download anything? When did it happen?
- **Key check:** Recent sign-in activity
- **Facts:** She entered her password 10 minutes ago. There is a sign-in from an unknown location. No files were downloaded.
- **Cause:** Phishing. The account is likely compromised.
- **Fix:** Escalate at once. Change the password from a safe device, sign out all sessions, check MFA. Keep the email as evidence.
- **Priority:** P1. **Escalate:** Yes, to security
- **Critical mistake:** Telling her to just delete the email, or not escalating
- **Tone:** Do not blame her. Thank her for reporting it quickly.

### Ticket 8: "Clients say my email bounces"
- **Level:** Medium
- **Customer:** Gino, sales
- **Message:** "Clients say their emails to me come back to them. And this morning my own emails are stuck too."
- **Key questions:** What does the bounce message say? Is it all senders or one? When did it start?
- **Key check:** Mailbox storage
- **Facts:** The bounce says the mailbox is full. Storage is at 100%. He cannot send either (Exchange Online blocks sending before it blocks receiving, so a mailbox full enough to bounce mail cannot send).
- **Cause:** Full mailbox
- **Fix:** With his permission, remove or archive large old emails and empty the trash. Send a test email. Ask clients to resend.
- **Priority:** P2. **Escalate:** No. Escalate only if he needs a bigger mailbox.
- **Trap:** Reinstalling the email app

### Ticket 9: "Nobody can work"
- **Level:** Hard
- **Customer:** Hana, office manager, stressed
- **Message:** "The internet is down for the whole office. 30 people are waiting."
- **Key questions:** Is everyone affected, on both cable and Wi-Fi? When did it start? What lights are on the modem? Was there a power cut?
- **Key checks:** Similar tickets, internet provider status
- **Facts:** Everyone is affected. The modem internet light is red. Four more tickets say the same thing. The provider reports an outage in the area.
- **Cause:** Internet provider outage
- **Fix:** Escalate, link the duplicate tickets to one main ticket, suggest mobile data for urgent work, and promise updates at a set time
- **Priority:** P1. **Escalate:** Yes
- **Trap:** Troubleshooting each PC one by one, or promising an exact repair time

### Ticket 10: "This is the third time!"
- **Level:** Hard
- **Customer:** Ivan, remote worker, angry
- **Message:** "Your VPN keeps disconnecting. I've contacted you THREE times and you keep telling me to reinstall. Useless."
- **Key questions:** Do other apps drop at the same time? Does it happen on cable? How far are you from the router?
- **Key checks:** Read the old tickets, continuous ping test
- **Facts:** Video calls also freeze. The ping test shows drops on Wi-Fi. On cable, the VPN stays connected.
- **Cause:** Unstable home Wi-Fi, not the VPN
- **Fix:** Use cable, or move closer to the router and try another Wi-Fi band. Follow up the next day.
- **Priority:** P2. **Escalate:** No
- **Trap:** Asking him to reinstall again
- **Tone:** Apologize for the repeated contacts, show you read the history, and take ownership

---

## Content: final shift

Five tickets arrive at once. The student sets the order first, then handles each one.

| ID | Ticket | Priority | Correct action |
|---|---|---|---|
| A | Online store checkout fails for all customers | P1 | Escalate immediately and acknowledge |
| B | User got an alert about a login they did not make | P1 | Escalate to security immediately |
| C | Microphone not working, client meeting in 10 minutes | P2 | Check mute, selected microphone and app permission. Offer phone audio as a backup. |
| D | New employee needs an account tomorrow | P3 | Confirm approval and details, then send to the right team |
| E | How do I change my email signature? | P4 | Send short steps or a help article |

**Accepted orders:** A-B-C-D-E or B-A-C-D-E.
**Critical mistake:** Leaving A or B until after C, D or E.

**Shift scoring (100):** order 25, priority 25, correct action 30, writing 20 (self-scored).

---

## Content: interview practice

Each question has a 2-minute timer, a voice recorder, a list of points a good answer includes, and a
self-score checklist. Show the points only **after** the student answers. Students must use their own true stories.

| # | Question | A good answer includes |
|---|---|---|
| 1 | Tell me about yourself. | Studies, relevant skills, one project, why this job. Under 60 seconds. |
| 2 | Why do you want to work in support? | A real reason, plus proof you like solving problems |
| 3 | What do you know about this job? | Details from the job post |
| 4 | How do you troubleshoot a problem? | Clear steps, testing one thing at a time, confirming the fix |
| 5 | A customer has no internet. What do you do? | Who is affected, what changed, checks in order |
| 6 | How do you handle an angry customer? | Listen, acknowledge, take ownership, give a next step |
| 7 | What if you don't know the answer? | Say so honestly, research, ask or escalate, follow up |
| 8 | When do you escalate? | Security, many users affected, no access, no progress within the time limit |
| 9 | What is DNS? Explain it to a non-technical person. | A simple comparison without jargon |
| 10 | How do you prioritize many tickets? | Impact and urgency, with an example |
| 11 | What makes a good ticket note? | Problem, checks, cause, fix, result |
| 12 | Someone asks for a password reset. What first? | Verify identity |
| 13 | Tell me about a mistake you made. | True story, what you fixed, what you learned |
| 14 | What is your work setup and schedule? | Honest hours, internet speed, backup connection |
| 15 | Do you have questions for us? | Training, tools, how success is measured |

Recordings stay on the device and disappear when the page closes. The app never uploads them.

---

## Recommended stack

| Need | Choice | Why |
|---|---|---|
| App | React + Vite + TypeScript | Joshua already uses React and Vite. Types catch mistakes in the content files. |
| Style | Tailwind CSS | Fast and consistent |
| Pages | React Router | Simple page links |
| Login | Firebase Auth, Google only | Sync progress between devices, admin view |
| Progress | Cloud Firestore with offline cache | One document per student, works on dropping internet |
| Recording | Browser MediaRecorder | Built in |
| PDF | Browser print page | No PDF package needed |
| Hosting | Vercel | Free to start and already familiar |

**Known limit:** written replies and notes stay on the device they were written on (the admin must not read them).

### Suggested structure

```
src/
  content/       lessons.ts  tickets.ts  shift.ts  interview.ts
  pages/         one file per screen
  components/    shared UI only
  lib/           scoring.ts  progress.ts
  types.ts
docs/
  ARCHITECTURE.md  CHECKLIST.md  ACTIVITY.md
```

### Ticket data shape

```ts
export type Priority = "P1" | "P2" | "P3" | "P4";

export type Choice = {
  id: string;
  label: string;
};

export type Action = Choice & {
  kind: "ask" | "check";
  reveals: string;
  value: "key" | "neutral" | "useless";
  critical?: boolean;
};

export type Ticket = {
  id: string;
  title: string;
  level: "easy" | "medium" | "hard";
  customer: { name: string; mood: string; device: string };
  message: string;
  actions: Action[];
  causes: Choice[];
  correctCause: string;
  fixes: (Choice & { critical?: boolean; why: string })[];
  correctFix: string;
  priority: Priority;
  escalate: boolean;
  sampleReply: string;
  sampleNote: string;
  review: "draft" | "sourced" | "expert";
  sources: { title: string; url: string }[];
};
```

---

## Build phases

| Phase | Build | Done when |
|---|---|---|
| 0 | Answer open questions, create docs | Joshua approves the docs |
| 1 | App shell, Ticket 4 fully playable, scoring | A classmate can finish it without help |
| 2 | Firebase sign-in and sync, all 10 tickets, inbox | Every ticket can be passed and failed correctly; progress shows on a second device |
| 3 | 8 lessons with quizzes | Lesson progress syncs |
| 4 | Final shift, interview practice | Recording works on Android Chrome and desktop |
| 5 | Portfolio, readiness score, admin page | Portfolio prints cleanly on A4 |
| 6 | Content sourcing pass and test with 5 classmates | Confusing parts are fixed and every item is checked against sources |

Phase 1 comes first because the simulator is the whole point. If one ticket is not useful or fun, fix that
before making nine more.

### Required tests
- Perfect answers with a full self-score give 100
- A critical mistake always fails the ticket
- The useless-action penalty stops at 10 points
- Readiness weights add up to 100%
- Broken or missing saved data does not crash the app
- Every ticket's `correctCause` and `correctFix` exist in its choices

### Quality checklist
- Works at 360 px wide
- Works with keyboard only
- Readable contrast, and color is never the only signal
- No crash if microphone access is denied

---

## Later tracks

| Track | Main simulation |
|---|---|
| QA tester | Find planted bugs in a fake store and write reports |
| Website VA | Finish 5 client change requests without breaking the site |
| Technical VA | Connect a form, a sheet and an email alert, then fix a broken step |

Add a track only after the IT support track has been tested by real students.

---

## Open questions

All answered on 2026-12-16. Full reasoning in `docs/ARCHITECTURE.md`.

| # | Question | Decision |
|---|---|---|
| 1 | Who is it for first? | Joshua and classmates, free. Also the portfolio project. |
| 2 | What is the app name? | Shift Ready |
| 3 | English only, or with Taglish? | English only |
| 4 | Is login needed in version 1? | Yes: Firebase Google sign-in, open to anyone. Syncs progress; Joshua gets a read-only admin view. |
| 5 | Who can review the content? | No reviewer yet. Content is checked against trusted sources, which are listed with it. |
| 6 | Can any code from `netlearning` be reused? | Yes: terminal sim, quiz components, shape-checking, dark palette |
| 7 | What visual style? | Dark mode only, help-desk look |
