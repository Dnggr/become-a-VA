import type { Ticket } from '../../types'

// Ticket 9: The whole office is offline (provider outage).
export const t9: Ticket = {
  id: 't9',
  title: 'The whole office is offline',
  level: 'hard',
  customer: { name: 'Hana', mood: 'Office manager, under pressure', device: 'Office of 30 people, one modem and router' },
  message: 'Nobody here has internet. We have client calls at 2 PM. When will it be fixed?',
  actions: [
    {
      id: 'how-many',
      label: 'Is everyone affected, or only some people?',
      kind: 'ask',
      reveals: 'Everyone. All 30 people, laptops and desktops, cable and Wi-Fi.',
      fact: 'All 30 people are offline, wired and Wi-Fi',
      value: 'key',
    },
    {
      id: 'modem-lights',
      label: 'Ask Hana to look at the modem lights',
      kind: 'check',
      reveals: 'Power is green. The light labelled Internet is red.',
      fact: 'Modem Internet light is red',
      value: 'key',
    },
    {
      id: 'provider-status',
      label: "Check the internet provider's status page (from your own connection)",
      kind: 'check',
      reveals: 'The provider reports an outage in the office’s area. No fix time is given yet.',
      fact: 'Provider reports an area outage; no fix time yet',
      value: 'key',
    },
    {
      id: 'restarted-modem',
      label: 'Has anyone restarted the modem and router?',
      kind: 'ask',
      reveals: 'Yes, 10 minutes ago. The Internet light came back red.',
      fact: 'Modem restart did not help',
      value: 'key',
    },
    {
      id: 'other-tickets',
      label: 'Check the ticket queue for other reports from this office',
      kind: 'check',
      reveals: 'Seven more tickets from the same office in the last 15 minutes, all saying no internet.',
      fact: 'Seven other tickets from the same office',
      value: 'key',
    },
    {
      id: 'when-started',
      label: 'When did it start?',
      kind: 'ask',
      reveals: 'Around 11:40.',
      value: 'neutral',
    },
    {
      id: 'mobile-data',
      label: 'Do people have phones with mobile data?',
      kind: 'ask',
      reveals: 'Most do. Mobile data works.',
      value: 'neutral',
    },
    {
      id: 'browser',
      label: 'Which web browser is everyone using?',
      kind: 'ask',
      reveals: 'All kinds. Nothing works on any of them.',
      value: 'useless',
    },
    {
      id: 'clear-cache',
      label: 'Ask everyone to clear their browser cache',
      kind: 'ask',
      reveals: 'Some tried. Still no internet.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'isp-outage', label: 'Internet provider outage in the area' },
    { id: 'router-broken', label: 'The office router is broken' },
    { id: 'virus', label: 'A virus spread across the office' },
    { id: 'dns-wrong', label: 'Wrong DNS settings on everyone’s PC' },
    { id: 'bill-unpaid', label: 'The internet bill was not paid' },
  ],
  correctCause: 'isp-outage',
  fixes: [
    {
      id: 'incident-and-escalate',
      label: 'Open one main incident, link the other reports to it, escalate, report the outage to the provider, and send everyone honest updates',
      why: 'The fault is outside the office. Your job is to coordinate: one record, the right people told, and regular updates without guessing.',
    },
    {
      id: 'promise-time',
      label: 'Tell everyone it will be fixed by 2 PM',
      why: 'The provider has not given a fix time. Promising one you cannot keep breaks trust when it is missed.',
    },
    {
      id: 'factory-reset',
      label: 'Factory-reset the office router',
      critical: true,
      why: 'The outage is in the provider’s area. A factory reset wipes the office’s network setup and makes recovery slower for all 30 people.',
    },
    {
      id: 'fix-one-by-one',
      label: 'Troubleshoot each person’s PC one by one',
      why: 'All 30 are down at once and the modem shows no internet. Fixing PCs one at a time wastes hours on the wrong thing.',
    },
    {
      id: 'close-duplicates',
      label: 'Close the other seven tickets without telling anyone',
      critical: true,
      why: 'Those people still need updates. Link their tickets to the main incident so they hear when it is fixed.',
    },
  ],
  correctFix: 'incident-and-escalate',
  priority: 'P1',
  escalate: true,
  sampleReply: `Hi Hana,

Thank you for reporting this quickly. Your internet provider has confirmed an outage in your area. The office equipment is fine; the problem is on the provider's side, so there is nothing your team needs to restart.

What we're doing:
- I've opened one main incident for the whole office and escalated it to our network team.
- We've reported it to the provider and asked for a repair time. They haven't given one yet, so I can't promise 2 PM.
- I'll send you an update every 30 minutes, or sooner if anything changes.

For the 2 PM client calls, people can join from their phones or use a mobile hotspot if your company allows it.`,
  sampleNote: `Problem: Whole office (30 users) offline, wired and Wi-Fi. Started about 11:40.
Checked: Modem Internet light red; restart did not help. Provider status page reports an area outage, no ETA. 7 other tickets from the same office.
Cause:   Internet provider outage.
Fix:     Opened main incident and linked related tickets. Escalated to network team. Reported to provider. Suggested phones/hotspot for 2 PM calls.
Result:  Waiting on provider. Updates to office manager every 30 minutes.`,
  walkthrough: [
    'Ask how many are affected. Everyone, on cable and Wi-Fi, points to something they all share: the modem or the provider.',
    'Check the modem lights and whether a restart helped. A red Internet light after a restart means the connection from the provider is down.',
    'Check the provider’s status from another connection. An area outage confirms the cause is outside the office.',
    'Open one main incident and link the related reports to it, so everyone gets the same updates.',
    'Escalate, report to the provider, and give honest updates on a schedule. Never promise a repair time the provider has not given.',
    'Priority P1: the whole office is down and there are client calls soon.',
  ],
  review: 'sourced',
  sources: [
    {
      title: 'Fix Wi-Fi connection issues in Windows (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/windows/fix-wi-fi-connection-issues-in-windows-9424a1f7-6a3b-65a6-4d78-7f07eee84d2c',
    },
    {
      title: 'Managing incidents with your IT service desk (Atlassian)',
      url: 'https://confluence.atlassian.com/servicedeskcloud/managing-incidents-with-your-it-service-desk-817562151.html',
    },
  ],
}
