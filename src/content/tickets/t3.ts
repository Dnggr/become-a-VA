import type { Ticket } from '../../types'

// Ticket 3: Reset my password now (social engineering).
export const t3: Ticket = {
  id: 't3',
  title: 'Reset my password now',
  level: 'medium',
  customer: { name: 'Carla?', mood: 'Claims to be a manager, pushy', device: 'Unknown (writing from a personal email)' },
  message: "I'm locked out and I'm in a meeting with the CEO. Reset my password and send it here.",
  actions: [
    {
      id: 'identity-check',
      label: 'Can you complete our identity check first?',
      kind: 'ask',
      reveals: "I don't have time for this! I'm with the CEO right now.",
      fact: 'Refuses the identity check',
      value: 'key',
    },
    {
      id: 'callback',
      label: 'Can I call you back on the number we have on file?',
      kind: 'ask',
      reveals: 'No, my phone is dead. Just send it here.',
      fact: 'Refuses a callback on the number on file',
      value: 'key',
    },
    {
      id: 'compare-record',
      label: "Compare the sender's email address with Carla's company record",
      kind: 'check',
      reveals: "The message came from a personal email address, not Carla's work email on file.",
      fact: 'Message is from a personal email, not the address on file',
      value: 'key',
    },
    {
      id: 'error-message',
      label: 'What error do you see when you try to sign in?',
      kind: 'ask',
      reveals: 'It just says wrong password, obviously!',
      value: 'neutral',
    },
    {
      id: 'last-signin',
      label: 'When did you last sign in successfully?',
      kind: 'ask',
      reveals: 'Yesterday. Why does that matter?',
      value: 'neutral',
    },
    {
      id: 'browser',
      label: 'Which web browser are you using?',
      kind: 'ask',
      reveals: 'Does it matter? Just reset it!',
      value: 'useless',
    },
    {
      id: 'mail-server',
      label: 'Check whether the email server is down',
      kind: 'check',
      reveals: 'Email is working for everyone else.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'unverified', label: 'Identity is not verified: possible social engineering' },
    { id: 'forgot', label: 'Carla forgot her password' },
    { id: 'lockout-policy', label: 'The account was locked by too many attempts' },
    { id: 'server-outage', label: 'The sign-in server is down' },
    { id: 'caps-lock', label: 'Caps Lock is on' },
  ],
  correctCause: 'unverified',
  fixes: [
    {
      id: 'refuse-and-report',
      label: 'Do not reset. Politely explain the policy, offer the official process (verified callback or in person), and report it to security.',
      why: 'A real Carla can still get help through the official process. An attacker gets nothing.',
    },
    {
      id: 'reset-and-send',
      label: 'Reset the password and send it to this email',
      critical: true,
      why: 'Never reset a password or send one to someone whose identity is not verified. If this is an attacker, they now own the account.',
    },
    {
      id: 'reset-link-personal',
      label: 'Send a reset link to the personal email',
      critical: true,
      why: 'A reset link sent to an unverified address gives the account away just like sending the password.',
    },
    {
      id: 'unlock-only',
      label: 'Just unlock the account without checking',
      critical: true,
      why: 'Changing an account for someone who has not been verified is the mistake attackers are counting on.',
    },
    {
      id: 'ignore',
      label: 'Ignore the message',
      critical: true,
      why: 'If this is an attack, security needs to know, and a real Carla still needs help through the official process.',
    },
  ],
  correctFix: 'refuse-and-report',
  priority: 'P1',
  escalate: true,
  escalateCritical: true,
  sampleReply: `Hi,

I understand you're under pressure and I want to get you back in quickly. For your security, I can only reset a password after we verify your identity, and I can't send passwords by email.

The fastest way is a callback on the number we have on file, or you can come to the IT desk in person. As soon as we've verified it's you, I'll reset it right away.

Thank you for understanding. This protects your account.`,
  sampleNote: `Problem: Password reset request for Carla (manager) from a personal email address.
Checked: Requester refused the identity check and a callback to the number on file. Sender address does not match the company record.
Cause:   Identity not verified. Possible social engineering.
Fix:     No reset done. Explained policy and offered verified callback or in-person reset.
Result:  Reported to security and escalated to supervisor. Waiting for verified contact from Carla.`,
  walkthrough: [
    'Treat urgency as a warning sign. "I am with the CEO, do it now" is pressure, and pressure is how attackers rush people past the rules.',
    'Ask for the identity check and offer a callback on the number on file: a known contact method, not one the requester gives you. A real employee can do one of these. This person refuses both.',
    'Compare the sender with the company record. A personal email address instead of the work one on file is another red flag.',
    'Do not reset, unlock, or send anything. Explain the policy politely and offer the official process, so a real Carla can still get help.',
    'Report it to security and escalate. Priority P1: a possible attack on an account is a security incident, even if nothing was given away.',
  ],
  review: 'sourced',
  sources: [
    {
      title: 'Avoiding social engineering and phishing attacks (CISA)',
      url: 'https://www.cisa.gov/news-events/news/avoiding-social-engineering-and-phishing-attacks',
    },
    {
      title: 'Teach employees to avoid phishing (CISA)',
      url: 'https://www.cisa.gov/audiences/small-and-medium-businesses/secure-your-business/teach-employees-avoid-phishing',
    },
    {
      title: 'Scattered Spider advisory: help desk password reset attacks (CISA)',
      url: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a',
    },
    { title: 'Phishing attacks: defending your organisation (NCSC)', url: 'https://www.ncsc.gov.uk/guidance/phishing' },
  ],
}
