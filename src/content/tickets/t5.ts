import type { Scenario, Ticket } from '../../types'

const pc: Omit<Scenario, 'afterRenew'> = {
  ip: '192.168.1.40',
  prefix: 24,
  gateway: '192.168.1.1',
  dns: '203.0.113.53', // typed in by hand from a video; it does not answer
  dhcp: true,
  up: ['192.168.1.1', '8.8.8.8', '1.1.1.1', '203.0.113.9'],
  names: { 'example.com': '203.0.113.9' },
  dnsWorks: false,
}

// Ticket 5: Websites won't open but chat works (wrong DNS server).
export const t5: Ticket = {
  id: 't5',
  title: "Websites won't open but chat works",
  level: 'medium',
  customer: { name: 'Dina', mood: 'Remote worker, puzzled', device: 'Windows 11 laptop on home Wi-Fi' },
  message: 'My chat app still works but every website says server not found.',
  actions: [
    {
      id: 'every-browser',
      label: 'Does it happen in every web browser?',
      kind: 'ask',
      reveals: 'Yes, Chrome and Edge both say server not found.',
      fact: 'Every browser fails the same way',
      value: 'key',
    },
    {
      id: 'changed-settings',
      label: 'Did you change any network settings recently?',
      kind: 'ask',
      reveals: 'Last night I followed a video to make my internet faster. I typed some numbers into the Wi-Fi settings.',
      fact: 'She typed a DNS address by hand from an online video',
      value: 'key',
    },
    {
      id: 'ping',
      label: 'Run ping in the terminal',
      kind: 'check',
      command: 'ping',
      reveals: 'Ping to an IP address gets replies, so the connection works.',
      fact: 'Ping by IP address works: the connection is up',
      value: 'key',
    },
    {
      id: 'nslookup',
      label: 'Run nslookup in the terminal',
      kind: 'check',
      command: 'nslookup',
      reveals: 'The DNS request times out.',
      fact: 'nslookup times out: DNS is not answering',
      value: 'key',
    },
    {
      id: 'dns-settings',
      label: "Ask Dina to read the DNS settings of her Wi-Fi connection",
      kind: 'check',
      reveals: 'The DNS server is typed in by hand: 203.0.113.53.',
      fact: 'DNS is set manually to 203.0.113.53',
      value: 'key',
    },
    {
      id: 'same-laptop',
      label: 'Is the chat app on the same laptop?',
      kind: 'ask',
      reveals: 'Yes, same laptop, same Wi-Fi.',
      value: 'neutral',
    },
    {
      id: 'restarted',
      label: 'Have you restarted the laptop?',
      kind: 'ask',
      reveals: 'Yes, this morning. Same thing.',
      value: 'neutral',
    },
    {
      id: 'clear-cache',
      label: 'Can you clear your browser cache?',
      kind: 'ask',
      reveals: 'Done. Still server not found.',
      value: 'useless',
    },
    {
      id: 'speed-test',
      label: 'Ask her to run an internet speed test website',
      kind: 'check',
      reveals: 'The speed test website will not open either.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'wrong-dns', label: 'Wrong DNS server setting' },
    { id: 'isp-down', label: 'The internet provider is down' },
    { id: 'browser-broken', label: 'The web browsers are broken' },
    { id: 'weak-wifi', label: 'The Wi-Fi signal is too weak' },
    { id: 'firewall', label: 'A firewall is blocking browsers' },
  ],
  correctCause: 'wrong-dns',
  fixes: [
    {
      id: 'dns-automatic',
      label: 'Set DNS back to automatic, run ipconfig /flushdns, and test a website',
      why: 'Going back to the automatic DNS server lets names turn into addresses again. Flushing clears any failed lookups Windows remembered.',
    },
    {
      id: 'reinstall-browser',
      label: 'Reinstall the web browser',
      why: 'Every browser fails the same way and ping works, so the browsers are fine. The DNS setting is wrong.',
    },
    {
      id: 'restart-router',
      label: 'Restart her home router',
      why: 'Ping by address works, so the connection is up. A router restart does not change the DNS address typed into her laptop.',
    },
    {
      id: 'call-isp',
      label: 'Tell her to call her internet provider',
      why: 'The internet works: ping by address gets replies and the chat app connects. The problem is a setting on her laptop.',
    },
    {
      id: 'another-video',
      label: 'Type in a different DNS address from another video',
      why: 'Random addresses from videos caused this. Use the automatic setting or what your company says.',
    },
  ],
  correctFix: 'dns-automatic',
  priority: 'P3',
  escalate: false,
  terminal: { ...pc, afterRenew: pc },
  sampleReply: `Hi Dina,

Thanks, that detail about the video helped a lot. The internet itself is working, but the DNS address typed in last night doesn't answer, so your laptop can't turn website names into addresses, and websites can't load. Your chat app is already connected, so it keeps working for now. Let's put it back:

1. Open Settings, then Network & internet, then Wi-Fi, then your Wi-Fi's properties.
2. Next to IP assignment (and DNS server assignment, if your Windows shows it), click Edit and choose Automatic (DHCP). Save.
3. Open Command Prompt, type ipconfig /flushdns and press Enter.
4. Open any website to check that it loads.

Let me know if a site opens. If you want a faster connection, tell me and we'll look at it together.`,
  sampleNote: `Problem: No websites open (server not found) on one laptop; chat app still works. Started after user changed settings from a video.
Checked: All browsers fail. ping 8.8.8.8 replies. nslookup times out. DNS set manually to 203.0.113.53.
Cause:   Wrong DNS server setting.
Fix:     Set DNS back to Automatic (DHCP). Ran ipconfig /flushdns.
Result:  Websites load. Confirmed working.`,
  walkthrough: [
    'Ask whether every browser fails. If they all do, the browser is not the problem.',
    'Ask what changed. She typed numbers into her network settings from a video last night: a strong clue.',
    'Run ping to an IP address. Replies mean the connection to the internet works.',
    'Run nslookup. It times out, so the DNS server is not answering. DNS is what turns a name like example.com into an address.',
    'Check the DNS settings: a manual address she typed in. Set DNS back to automatic, run ipconfig /flushdns, and test a website.',
    'Priority P3: one person is affected and there is a quick fix.',
  ],
  review: 'sourced',
  sources: [
    {
      title: 'nslookup (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup',
    },
    {
      title: 'ipconfig (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig',
    },
    {
      title: 'Change IP address of a network adapter (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/change-ip-address-network-adapter',
    },
    { title: 'Essential network settings and tasks in Windows (Microsoft Support)', url: 'https://support.microsoft.com/en-us/windows/experience/connectivity-networking/essential-network-settings-and-tasks-in-windows' },
  ],
}
