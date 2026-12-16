import type { Ticket } from '../../types'

// Ticket 6: My computer is very slow (full drive, many startup apps).
export const t6: Ticket = {
  id: 't6',
  title: 'My computer is very slow',
  level: 'medium',
  customer: { name: 'Ed', mood: 'Accountant, not technical, frustrated', device: 'Windows 11 laptop, 256 GB drive' },
  message: 'It takes forever to open anything. I think I need a new computer.',
  actions: [
    {
      id: 'when-slow',
      label: 'Is it slow all the time, or only when doing something specific?',
      kind: 'ask',
      reveals: 'All the time. Starting up takes about 5 minutes.',
      fact: 'Slow all the time; startup takes about 5 minutes',
      value: 'key',
    },
    {
      id: 'storage',
      label: 'Ask Ed to open Settings > System > Storage and read how full drive C is',
      kind: 'check',
      reveals: 'Drive C: 251 GB used of 256 GB. That is 98% full.',
      fact: 'Drive C is 98% full',
      value: 'key',
    },
    {
      id: 'startup-apps',
      label: 'Ask Ed to open Task Manager > Startup apps and count what is enabled',
      kind: 'check',
      reveals: '23 apps are Enabled, including three game launchers and two cloud sync apps he does not use.',
      fact: '23 apps start with Windows, many unused',
      value: 'key',
    },
    {
      id: 'what-changed',
      label: 'Did anything change in the last month?',
      kind: 'ask',
      reveals: 'I downloaded a lot of big client files and scanned records. They are all in Downloads.',
      fact: 'Large client files were downloaded to the Downloads folder',
      value: 'key',
    },
    {
      id: 'backup',
      label: 'Are your client files backed up anywhere?',
      kind: 'ask',
      reveals: 'Some are on my external drive. Not the newest ones.',
      value: 'neutral',
    },
    {
      id: 'age',
      label: 'How old is the laptop?',
      kind: 'ask',
      reveals: 'About two years.',
      value: 'neutral',
    },
    {
      id: 'wifi',
      label: 'How strong is your Wi-Fi signal?',
      kind: 'ask',
      reveals: 'Full bars. But even opening File Explorer is slow.',
      value: 'useless',
    },
    {
      id: 'printer',
      label: 'Check whether the printer is connected',
      kind: 'check',
      reveals: 'He does not use a printer.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'disk-full-startup', label: 'Drive almost full, plus too many startup apps' },
    { id: 'virus', label: 'A virus' },
    { id: 'slow-internet', label: 'Slow internet' },
    { id: 'hardware-failing', label: 'The laptop hardware is failing' },
    { id: 'windows-broken', label: 'Windows is broken and needs reinstalling' },
  ],
  correctCause: 'disk-full-startup',
  fixes: [
    {
      id: 'free-space-startup',
      label: 'Free up space safely (Storage Sense, temporary files, move old client files to the external drive or approved storage, empty Recycle Bin) and turn off unneeded startup apps',
      why: 'Low disk space and too many startup apps both slow a PC down. Fixing both without losing his work solves it.',
    },
    {
      id: 'delete-files',
      label: 'Delete the big files in Downloads to make room',
      critical: true,
      why: 'Those are client files and the newest ones are not backed up. Deleting a customer’s work without asking can destroy it for good.',
    },
    {
      id: 'reinstall-windows',
      label: 'Reinstall Windows',
      critical: true,
      why: 'Too drastic. It takes hours, can wipe his unbacked-up client files, and the real cause is a full drive and startup apps.',
    },
    {
      id: 'buy-new',
      label: 'Tell him to buy a new laptop',
      why: 'The laptop is two years old and the cause is fixable in a few minutes.',
    },
    {
      id: 'run-antivirus-only',
      label: 'Only run an antivirus scan',
      why: 'A scan does no harm, but nothing points to a virus and it leaves the full drive as it is.',
    },
  ],
  correctFix: 'free-space-startup',
  priority: 'P3',
  escalate: false,
  sampleReply: `Hi Ed,

Thanks for the details. I found two things slowing your laptop down: drive C is 98% full, and 23 apps start every time Windows starts. Here's the plan:

1. Copy the client files you're done with to your external drive first, then check they open from there. Only then remove them from Downloads.
2. Open Settings, then System, then Storage, and run Cleanup recommendations or Storage Sense to clear temporary files.
3. Empty the Recycle Bin.
4. Open Task Manager, go to Startup apps, and disable the game launchers and the sync apps you don't use.
5. Restart the laptop.

I won't delete any of your files. Tell me how the restart goes and we'll check the free space together.`,
  sampleNote: `Problem: Laptop slow all the time; startup about 5 minutes. Started after large video downloads.
Checked: Drive C 98% full (251 of 256 GB). 23 startup apps enabled, many unused.
Cause:   Low disk space plus too many startup apps.
Fix:     Sent user steps: copy finished client files to external drive and check them before removing; clear temporary files; empty Recycle Bin; disable unused startup apps; restart. No user files deleted by support.
Result:  Waiting for user to confirm speed and free space.`,
  walkthrough: [
    'Ask when it is slow. "All the time, even at startup" points to the whole system, not one app.',
    'Check storage. A drive that is almost full slows Windows down and can block updates.',
    'Check startup apps. Each app that starts with Windows slows startup and keeps running in the background.',
    'Ask what changed: big client file downloads. These are the customer’s work, so never delete them. Move them to a backup first, check they open, then remove.',
    'Free space with safe tools (Storage Sense, cleanup recommendations, Recycle Bin) and turn off startup apps he does not need.',
    'Priority P3: one person, slow but still working.',
  ],
  review: 'sourced',
  sources: [
    {
      title: 'Free up drive space in Windows (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/windows/free-up-drive-space-in-windows-85529ccb-c365-490d-b548-831022bc9b32',
    },
    {
      title: 'Tips to improve PC performance in Windows (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows',
    },
    {
      title: 'Configure startup applications in Windows (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/windows/experience/startup-boot/configure-startup-applications-in-windows',
    },
  ],
}
