import type { Ticket } from '../../types'

// Ticket 2: Printer won't print (stuck print queue).
export const t2: Ticket = {
  id: 't2',
  title: "Printer won't print",
  level: 'easy',
  customer: { name: 'Ben', mood: 'Office staff, in a hurry', device: 'Windows 11 desktop, shared office printer' },
  message: 'I clicked print 6 times. Nothing is coming out.',
  actions: [
    {
      id: 'printer-status',
      label: 'Is the printer on, and does it show any error?',
      kind: 'ask',
      reveals: "It's on. The little screen says Ready.",
      fact: 'Printer is on and shows Ready',
      value: 'key',
    },
    {
      id: 'others-print',
      label: 'Can other people print to it right now?',
      kind: 'ask',
      reveals: 'Yes, Carla just printed something.',
      fact: 'Others can print',
      value: 'key',
    },
    {
      id: 'jobs-waiting',
      label: 'Do you see any print jobs waiting on your PC?',
      kind: 'ask',
      reveals: 'There is a list with a bunch of things in it, I think.',
      fact: 'Jobs are waiting on his PC',
      value: 'key',
    },
    {
      id: 'print-queue',
      label: "Open the print queue on Ben's PC",
      kind: 'check',
      reveals: 'Six jobs are waiting. The first one shows Error.',
      fact: 'Six jobs waiting; the first shows an error',
      value: 'key',
    },
    {
      id: 'what-document',
      label: 'What are you trying to print?',
      kind: 'ask',
      reveals: 'A sales report, it is a PDF.',
      value: 'neutral',
    },
    {
      id: 'paper',
      label: 'Ask Ben to check the paper tray',
      kind: 'check',
      reveals: 'The tray is half full.',
      value: 'neutral',
    },
    {
      id: 'speed-test',
      label: 'Run an internet speed test on his PC',
      kind: 'check',
      reveals: 'The internet is fast. Printing does not need it here anyway.',
      value: 'useless',
    },
    {
      id: 'browser',
      label: 'Which web browser are you using?',
      kind: 'ask',
      reveals: "Edge? I'm printing a PDF, not a website.",
      value: 'useless',
    },
  ],
  causes: [
    { id: 'stuck-queue', label: 'A failed job is blocking the print queue' },
    { id: 'out-of-paper', label: 'The printer is out of paper' },
    { id: 'driver-broken', label: 'The printer driver is broken' },
    { id: 'printer-offline', label: 'The printer is offline for everyone' },
    { id: 'network-down', label: 'The office network is down' },
  ],
  correctCause: 'stuck-queue',
  fixes: [
    {
      id: 'clear-queue',
      label: 'Cancel the stuck jobs. If they will not clear, restart the Print Spooler service. Then print one test page.',
      why: 'The failed first job is holding up everything behind it. Clearing it lets printing continue.',
    },
    {
      id: 'reinstall-driver',
      label: 'Reinstall the printer driver first',
      why: 'The queue shows one failed job blocking the rest. Reinstalling the driver is slow and does not clear that job.',
    },
    {
      id: 'restart-shared-printer',
      label: 'Turn the shared printer off and on',
      why: 'Others are printing fine. Restarting the shared printer interrupts their jobs and leaves the stuck job on his PC.',
    },
    {
      id: 'print-again',
      label: 'Ask him to click print again',
      why: 'Every new job waits behind the failed one, so the queue only gets longer.',
    },
    {
      id: 'new-printer',
      label: 'Request a new printer',
      why: 'The printer works for everyone else.',
    },
  ],
  correctFix: 'clear-queue',
  priority: 'P3',
  escalate: false,
  sampleReply: `Hi Ben,

Thanks for the quick details. One of your print jobs failed and it's blocking the others behind it, so nothing comes out. Let's clear it:

1. Open Settings, then Bluetooth & devices, then Printers & scanners.
2. Click the office printer, then Open print queue.
3. Cancel all the jobs in the list.
4. Print your report once.

If the jobs won't cancel, tell me and I'll clear them from my side. Please don't click print again until the queue is empty.`,
  sampleNote: `Problem: User's print jobs not printing. Only his PC affected; others print fine.
Checked: Printer on and Ready. Print queue had 6 jobs; first job in Error.
Cause:   Failed job blocking the print queue.
Fix:     Cancelled all jobs (restart Print Spooler if they do not clear). Printed one test page.
Result:  Test page printed. Report printed. Confirmed working.`,
  walkthrough: [
    'Ask whether others can print. Carla can, so the printer and the network are fine. The problem is on Ben’s PC.',
    'Ask what the printer shows. "Ready" means the printer is not jammed or out of paper.',
    'Open the print queue. The first job shows Error and five more wait behind it: one failed job is blocking the rest.',
    'Cancel the jobs. If they will not clear, restart the Print Spooler service, which handles print jobs. Then print one test page to confirm.',
    'Tell him not to click print again until the queue is clear, or the stuck jobs come back.',
    'Priority P3: one person is affected and there is a quick fix.',
  ],
  review: 'sourced',
  sources: [
    {
      title: 'Fix print job stuck in queue errors in Windows (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/windows/hardware/printer/fix-print-job-stuck-in-queue-errors-in-windows',
    },
    {
      title: 'Fix printer connection and printing problems in Windows (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows',
    },
  ],
}
