import type { Ticket } from '../types'

const ticket4: Ticket = {
  id: 't4',
  title: 'Connected but no internet',
  level: 'medium',
  customer: { name: 'Mark', mood: 'Office staff, frustrated', device: 'Windows 11 desktop' },
  message: 'It says connected but nothing loads. Everyone else is fine.',
  actions: [
    {
      id: 'only-you',
      label: 'Is it only your PC, or are other people affected too?',
      kind: 'ask',
      reveals: "Just mine. Everyone around me is working fine.",
      fact: "Only Mark's PC is affected",
      value: 'key',
    },
    {
      id: 'when',
      label: 'When did it start?',
      kind: 'ask',
      reveals: 'This morning, when I turned my PC on. It was fine yesterday.',
      fact: 'Started this morning; worked yesterday',
      value: 'key',
    },
    {
      id: 'cable-or-wifi',
      label: 'Are you on a network cable or on Wi-Fi?',
      kind: 'ask',
      reveals: "A cable. It's plugged into the wall port under my desk.",
      fact: 'Wired (Ethernet) connection',
      value: 'key',
    },
    {
      id: 'ipconfig',
      label: 'Run ipconfig in the terminal',
      kind: 'check',
      command: 'ipconfig',
      reveals: 'The PC has a 169.254.x.x address.',
      fact: 'IP address is 169.254.x.x',
      value: 'key',
    },
    {
      id: 'restarted',
      label: 'Have you restarted your PC?',
      kind: 'ask',
      reveals: 'Yes, twice. Same thing.',
      value: 'neutral',
    },
    {
      id: 'cable-check',
      label: 'Ask Mark to check the cable at both ends',
      kind: 'check',
      reveals: 'The cable is firmly in at the PC and the wall, and the light on the port is on.',
      value: 'neutral',
    },
    {
      id: 'browser',
      label: 'Which web browser are you using?',
      kind: 'ask',
      reveals: "Chrome. But it's not just Chrome, nothing works.",
      value: 'useless',
    },
    {
      id: 'clear-cache',
      label: 'Can you clear your browser cache?',
      kind: 'ask',
      reveals: 'Done. Still nothing loads.',
      value: 'useless',
    },
    {
      id: 'isp-status',
      label: "Check the internet provider's outage page",
      kind: 'check',
      reveals: 'No outage reported. Everyone else in the office is online anyway.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'no-dhcp', label: 'The PC did not get an IP address from DHCP' },
    { id: 'isp-down', label: 'The internet provider is down' },
    { id: 'browser-broken', label: 'The web browser is broken' },
    { id: 'dns-wrong', label: 'The DNS settings are wrong' },
    { id: 'cable-out', label: 'The network cable is unplugged' },
  ],
  correctCause: 'no-dhcp',
  fixes: [
    {
      id: 'release-renew',
      label: 'Run ipconfig /release, then ipconfig /renew. Confirm a valid IP address and that a website opens.',
      why: 'Renewing asks the DHCP server for a new address. If renewing fails, escalate to the network team.',
    },
    {
      id: 'restart-router',
      label: 'Restart the office router',
      critical: true,
      why: 'Everyone else is online, so the router is working. Restarting it would cut off the whole office.',
    },
    {
      id: 'call-isp',
      label: 'Call the internet provider',
      why: 'The provider is fine: everyone else is online. The problem is on this one PC.',
    },
    {
      id: 'reinstall-browser',
      label: 'Reinstall the web browser',
      why: 'Nothing on the network works, not just the browser. The 169.254 address shows the PC never got a working address.',
    },
    {
      id: 'copy-static-ip',
      label: "Type in a fixed IP address copied from a coworker's PC",
      critical: true,
      why: 'Every device on a network needs its own address. Copying one gives two PCs the same address, and Windows checks for exactly that kind of duplicate. Fixed addresses are the network team’s job.',
    },
  ],
  correctFix: 'release-renew',
  priority: 'P3',
  escalate: false,
  terminal: {
    ip: '169.254.71.12',
    prefix: 16,
    gateway: '',
    dns: '',
    dhcp: true,
    up: [],
    names: { 'example.com': '203.0.113.9' },
    dnsWorks: false,
    afterRenew: {
      ip: '192.168.1.23',
      prefix: 24,
      gateway: '192.168.1.1',
      dns: '192.168.1.1',
      dhcp: true,
      up: ['192.168.1.1', '8.8.8.8', '1.1.1.1', '203.0.113.9'],
      names: { 'example.com': '203.0.113.9' },
      dnsWorks: true,
    },
  },
  sampleReply: `Hi Mark,

Thanks for the details, and sorry this is slowing your morning down. Your PC did not get a network address from the office network, so nothing can load even though it says connected. Let's fix it:

1. Click Start, type cmd, and open Command Prompt.
2. Type ipconfig /release and press Enter.
3. Type ipconfig /renew and press Enter.
4. Open any website to check that it loads.

If you see a message saying you need administrator rights, stop there and tell me, and I will take it from there.

Please reply and tell me whether a website opens. If it still does not work, I will pass this to our network team right away and keep you updated.`,
  sampleNote: `Problem: User cannot open any website. One PC affected (wired), started this morning.
Checked: Other users online. ipconfig showed a 169.254.x.x (APIPA) address.
Cause:   PC did not get an IP address from DHCP.
Fix:     Ran ipconfig /release and ipconfig /renew. PC received a valid IP.
Result:  User opened two websites. Confirmed working.`,
  walkthrough: [
    "Ask who is affected. Only Mark's PC is down and everyone else is online, so the office internet and router are fine. The problem is on his PC.",
    'Ask what changed and when. It worked yesterday and broke this morning on one PC only, so look at that PC, not the whole network.',
    'Run ipconfig. An address starting with 169.254 means no DHCP server answered, so Windows gave itself an address (this is called APIPA). With it, the PC can only reach computers on its own local network, not other networks or the internet.',
    'Fix it: ipconfig /release, then ipconfig /renew, to ask for a new address. Run ipconfig again and look for a normal address and a default gateway, then have Mark open a website.',
    'If renewing fails, escalate to the network team and say what you already checked, so they do not start over.',
    'Priority P3: one person is affected and the fix is quick. No escalation, because the fix worked.',
  ],
  // Sourced 2026-12-16. Teaching claims checked against the pages below. The terminal is a simulation:
  // its output layout follows Windows but is not a byte-for-byte copy.
  review: 'sourced',
  sources: [
    {
      title: 'ipconfig (Windows commands), Microsoft Learn',
      url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig',
    },
    {
      title: 'How to use automatic TCP/IP addressing without a DHCP server (APIPA), Microsoft Learn',
      url: 'https://learn.microsoft.com/en-us/windows-server/troubleshoot/how-to-use-automatic-tcpip-addressing-without-a-dh',
    },
    {
      title: 'ping (Windows commands), Microsoft Learn',
      url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping',
    },
    {
      title: "Event ID 4199: Windows client can't get an IP address from the DHCP server (duplicate address detection), Microsoft Learn",
      url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/event-4199-windows-client-cannot-get-ip-address-dhcp-server',
    },
  ],
}

export const tickets: Ticket[] = [ticket4]

export function getTicket(id: string): Ticket | undefined {
  return tickets.find((t) => t.id === id)
}
