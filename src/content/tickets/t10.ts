import type { Ticket } from '../../types'

// Ticket 10: This is the third time! (angry repeat contact; weak Wi-Fi, not the VPN).
export const t10: Ticket = {
  id: 't10',
  title: 'This is the third time!',
  level: 'hard',
  customer: { name: 'Ivan', mood: 'Remote worker, angry: third contact', device: 'Windows 11 laptop, company VPN, home Wi-Fi' },
  message: "Your VPN keeps disconnecting. I've contacted you THREE times and you keep telling me to reinstall. Useless.",
  actions: [
    {
      id: 'old-tickets',
      label: "Read Ivan's old tickets",
      kind: 'check',
      reveals: 'Two earlier tickets this month, both "VPN disconnects". Both were closed after "reinstall the VPN app". Nobody tested his connection.',
      fact: 'Two earlier tickets were closed with "reinstall the VPN"; no one tested the connection',
      value: 'key',
    },
    {
      id: 'other-apps',
      label: 'Do other things drop too, like video calls?',
      kind: 'ask',
      reveals: 'Yes, now that you mention it, my video calls freeze a lot too.',
      fact: 'Video calls freeze too, not just the VPN',
      value: 'key',
    },
    {
      id: 'where',
      label: 'Where is your laptop compared to the router?',
      kind: 'ask',
      reveals: 'Two rooms away, behind a concrete wall. The router is in the living room.',
      fact: 'Laptop is two rooms and a concrete wall from the router',
      value: 'key',
    },
    {
      id: 'ping-t',
      label: 'Ask Ivan to run a continuous ping (ping 8.8.8.8 /t) for two minutes',
      kind: 'check',
      reveals: 'Replies with frequent "Request timed out." lines mixed in, and some very slow replies.',
      fact: 'Continuous ping shows drops and slow replies on Wi-Fi',
      value: 'key',
    },
    {
      id: 'cable-test',
      label: 'Ask Ivan to try an Ethernet cable to the router for 15 minutes',
      kind: 'check',
      reveals: 'On the cable, the VPN stays connected the whole time. No ping drops.',
      fact: 'On a cable, the VPN is stable',
      value: 'key',
    },
    {
      id: 'band',
      label: 'Which Wi-Fi network name is he on: the 2.4 GHz or 5 GHz one?',
      kind: 'ask',
      reveals: 'The one ending in 5G.',
      value: 'neutral',
    },
    {
      id: 'others-vpn',
      label: 'Check whether other remote workers report VPN drops',
      kind: 'check',
      reveals: 'No other VPN complaints today.',
      value: 'neutral',
    },
    {
      id: 'reinstall-again',
      label: 'Ask him to reinstall the VPN app one more time',
      kind: 'ask',
      reveals: 'Are you serious? That is exactly what the last two people said. It did not help.',
      value: 'useless',
    },
    {
      id: 'printer',
      label: 'Check his printer settings',
      kind: 'check',
      reveals: 'Not related to the VPN.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'weak-wifi', label: 'Weak, unstable Wi-Fi at his desk' },
    { id: 'vpn-server', label: 'The company VPN server is failing' },
    { id: 'vpn-account', label: 'His VPN account is broken' },
    { id: 'isp-outage', label: 'His internet provider is down' },
    { id: 'laptop-virus', label: 'A virus on the laptop' },
  ],
  correctCause: 'weak-wifi',
  fixes: [
    {
      id: 'stronger-connection',
      label: 'Use a wired connection, or move closer to the router (the 2.4 GHz band reaches further through walls if 5 GHz is weak), then follow up tomorrow',
      why: 'The VPN is stable on a cable, so the Wi-Fi signal at his desk is the problem. A cable or a stronger signal fixes it.',
    },
    {
      id: 'reinstall-vpn',
      label: 'Reinstall the VPN app',
      critical: true,
      why: 'That already failed twice, and the VPN works perfectly on a cable. A third reinstall wastes his time and tells him nobody read his history.',
    },
    {
      id: 'reset-vpn-account',
      label: 'Reset his VPN account',
      why: 'His account works on a cable. Resetting it only adds work and locks him out for a while.',
    },
    {
      id: 'escalate-vpn-server',
      label: 'Escalate to the VPN server team',
      why: 'No one else has VPN drops and his VPN is stable on a cable. The server team would find nothing.',
    },
    {
      id: 'new-laptop',
      label: 'Order him a new laptop',
      why: 'The laptop works fine on a cable. The issue is the Wi-Fi signal where he sits.',
    },
  ],
  correctFix: 'stronger-connection',
  priority: 'P2',
  escalate: false,
  sampleReply: `Hi Ivan,

I'm sorry you've had to contact us three times about this. I've read your two earlier tickets: both ended with a reinstall, and nobody tested your connection. That's on us, and I'm taking this one myself until it's fixed.

Thanks for running those tests, they told us a lot. Your VPN is fine: it stayed connected the whole time on the cable. The problem is the Wi-Fi signal at your desk, which drops for a moment and takes the VPN and your calls down with it.

Best options, in order:
1. Keep using the Ethernet cable while you work, if you can.
2. Or work closer to the router, away from the concrete wall.
3. If you have to stay where you are, try the Wi-Fi name without "5G". The 2.4 GHz band is slower but reaches further through walls.

I'll check in with you tomorrow to make sure it's holding. If the drops come back before then, reply here and it comes straight to me.`,
  sampleNote: `Problem: VPN drops every few minutes; video calls also freeze. Remote user on home Wi-Fi. Third contact: two earlier tickets closed with "reinstall VPN", connection never tested.
Checked: Laptop two rooms and a concrete wall from router, on 5 GHz. ping /t showed timeouts and slow replies on Wi-Fi. On Ethernet the VPN stayed connected, no drops. No other VPN reports.
Cause:   Weak, unstable Wi-Fi signal at the desk.
Fix:     Advised wired connection, or moving closer to the router, or the 2.4 GHz band.
Result:  Stable on Ethernet. Apologized for repeat contacts; I own this ticket. Follow up tomorrow.`,
  walkthrough: [
    'Read the old tickets first. Two reinstalls already failed, so do not suggest a third. Apologize, show you read the history, and take ownership.',
    'Ask whether other apps drop too. Video calls freezing as well means the connection is the problem, not just the VPN.',
    'Ask where the laptop is (distance and a concrete wall weaken Wi-Fi), then run a continuous ping (ping /t): "Request timed out" lines prove the connection is unstable.',
    'Test with a cable. Stable on a cable, unstable on Wi-Fi: the Wi-Fi signal is the cause.',
    'Fix the signal: use the cable, move closer, or try the 2.4 GHz band, which covers more distance but is slower. Follow up the next day.',
    'Priority P2: one person, but it keeps stopping their work, and this is the third contact.',
  ],
  review: 'sourced',
  sources: [
    {
      title: 'ping (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping',
    },
    {
      title: 'Fix Wi-Fi connection issues in Windows (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/windows/fix-wi-fi-connection-issues-in-windows-9424a1f7-6a3b-65a6-4d78-7f07eee84d2c',
    },
    {
      title: 'Difference between 2.4 GHz, 5 GHz and 6 GHz Wi-Fi (NETGEAR Support)',
      url: 'https://kb.netgear.com/29396/What-is-the-difference-between-2-4-GHz-5-GHz-and-6-GHz-wireless-frequencies',
    },
  ],
}
