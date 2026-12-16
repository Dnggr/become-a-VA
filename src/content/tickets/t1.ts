import type { Ticket } from '../../types'

// Ticket 1: My Wi-Fi is gone (airplane mode).
export const t1: Ticket = {
  id: 't1',
  title: 'My Wi-Fi is gone',
  level: 'easy',
  customer: { name: 'Ana', mood: 'Student, polite but worried', device: 'Windows 11 laptop' },
  message: 'Hi, my laptop suddenly has no Wi-Fi. I have a class in an hour.',
  actions: [
    {
      id: 'other-devices',
      label: 'Do your other devices connect to the same Wi-Fi?',
      kind: 'ask',
      reveals: 'Yes, my phone is on the same Wi-Fi and it works fine.',
      fact: 'Her phone works on the same Wi-Fi',
      value: 'key',
    },
    {
      id: 'networks-listed',
      label: 'When you click the Wi-Fi icon, do you see any networks listed?',
      kind: 'ask',
      reveals: 'No, the list is completely empty.',
      fact: 'No Wi-Fi networks are listed',
      value: 'key',
    },
    {
      id: 'what-changed',
      label: 'Did you press any keys or change any settings before it stopped?',
      kind: 'ask',
      reveals: 'Maybe? I was wiping my keyboard just before it happened.',
      fact: 'She was cleaning the keyboard right before it stopped',
      value: 'key',
    },
    {
      id: 'quick-settings',
      label: 'Ask Ana to open Quick Settings and read out the Wi-Fi and Airplane mode buttons',
      kind: 'check',
      reveals: 'Airplane mode is highlighted (on). The Wi-Fi button is off.',
      fact: 'Airplane mode is on',
      value: 'key',
    },
    {
      id: 'restarted',
      label: 'Have you restarted the laptop?',
      kind: 'ask',
      reveals: 'Not yet. Should I?',
      value: 'neutral',
    },
    {
      id: 'where',
      label: 'Where are you connecting from?',
      kind: 'ask',
      reveals: 'My dorm room. The router is in the hallway.',
      value: 'neutral',
    },
    {
      id: 'browser',
      label: 'Which web browser are you using?',
      kind: 'ask',
      reveals: 'Chrome, but nothing can connect at all.',
      value: 'useless',
    },
    {
      id: 'speed-test',
      label: 'Ask her to run an internet speed test',
      kind: 'check',
      reveals: 'She cannot: the laptop has no connection to run it on.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'airplane-on', label: 'Airplane mode was turned on by accident' },
    { id: 'router-down', label: 'The Wi-Fi router is down' },
    { id: 'isp-outage', label: 'The internet provider has an outage' },
    { id: 'driver-broken', label: 'The Wi-Fi driver is broken' },
    { id: 'password-changed', label: 'The Wi-Fi password was changed' },
  ],
  correctCause: 'airplane-on',
  fixes: [
    {
      id: 'airplane-off',
      label: 'Turn off airplane mode, connect to the Wi-Fi, and confirm a website opens',
      why: 'Airplane mode turns off Wi-Fi. Turning it off brings the networks back.',
    },
    {
      id: 'factory-reset-router',
      label: 'Factory-reset the Wi-Fi router',
      critical: true,
      why: 'Her phone works on the same Wi-Fi, so the router is fine. A factory reset wipes its settings and cuts off everyone who uses it.',
    },
    {
      id: 'reinstall-driver',
      label: 'Reinstall the Wi-Fi driver',
      why: 'Nothing points at the driver, and airplane mode explains everything. Check the simple setting first.',
    },
    {
      id: 'forget-network',
      label: 'Forget the Wi-Fi network and type the password again',
      why: 'No networks are listed at all, so the password is not the problem.',
    },
    {
      id: 'call-isp',
      label: 'Tell her to call the internet provider',
      why: 'Her phone works on the same Wi-Fi, so the internet is up. The problem is on the laptop.',
    },
  ],
  correctFix: 'airplane-off',
  priority: 'P3',
  escalate: false,
  sampleReply: `Hi Ana,

Don't worry, this looks like a quick fix and you'll make your class. Your laptop's airplane mode is on, which turns off Wi-Fi. Let's turn it off:

1. Click the network, sound and battery icons at the bottom right of the screen.
2. If the Airplane mode button is highlighted, click it to turn it off.
3. Make sure the Wi-Fi button is on, then pick your dorm Wi-Fi.
4. Open any website to check that it loads.

Tell me if a website opens. If the networks still don't show up, reply here and I'll stay with you until it works.`,
  sampleNote: `Problem: Laptop showed no Wi-Fi networks. One device affected; her phone works on the same Wi-Fi.
Checked: Network list empty. Quick Settings showed Airplane mode on, Wi-Fi off.
Cause:   Airplane mode turned on by accident (she was cleaning the keyboard).
Fix:     Turned off Airplane mode, reconnected to the dorm Wi-Fi.
Result:  Website opened. Confirmed working.`,
  walkthrough: [
    'Ask who and what is affected. Her phone works on the same Wi-Fi, so the router and the internet are fine. The problem is on the laptop.',
    'Ask what she sees. An empty network list means the laptop is not even looking for Wi-Fi, which points to a setting, not a password or signal problem.',
    'Ask what changed. She was cleaning the keyboard just before it stopped, so a stray key press or setting change is worth checking.',
    'Check Quick Settings. Airplane mode turns off wireless connections, including Wi-Fi. Turn it off, turn Wi-Fi on, and confirm a website opens.',
    'Priority P3: one person is affected and there is a quick fix. If her class started in 10 minutes, the guide would make it P2.',
  ],
  review: 'sourced',
  sources: [
    { title: 'Essential network settings and tasks in Windows (Microsoft Support)', url: 'https://support.microsoft.com/en-us/windows/experience/connectivity-networking/essential-network-settings-and-tasks-in-windows' },
    { title: 'Fix Wi-Fi connection issues in Windows (Microsoft Support)', url: 'https://support.microsoft.com/en-us/windows/fix-wi-fi-connection-issues-in-windows-9424a1f7-6a3b-65a6-4d78-7f07eee84d2c' },
  ],
}
