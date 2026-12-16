import type { Ticket } from '../../types'

// Ticket 7: I clicked a weird email link (phishing, password entered).
export const t7: Ticket = {
  id: 't7',
  title: 'I clicked a weird email link',
  level: 'hard',
  customer: { name: 'Faye', mood: 'HR staff, scared', device: 'Windows 11 work laptop, company email account' },
  message: 'I got an email saying my account would be locked. I clicked the link. Is that bad?',
  actions: [
    {
      id: 'entered-password',
      label: 'After clicking, did you type anything on the page?',
      kind: 'ask',
      reveals: 'Yes... it looked like our sign-in page, so I typed my email and password.',
      fact: 'She entered her password on the page',
      value: 'key',
    },
    {
      id: 'when',
      label: 'When did this happen?',
      kind: 'ask',
      reveals: 'About 10 minutes ago.',
      fact: 'It happened 10 minutes ago',
      value: 'key',
    },
    {
      id: 'sender',
      label: "Ask Faye to read out the sender's address and the link address (without clicking again)",
      kind: 'check',
      reveals: 'The sender is "IT Support" but the address is a random free email. The link went to a site that is not the company domain.',
      fact: 'Sender and link are not from the company',
      value: 'key',
    },
    {
      id: 'sign-ins',
      label: "Check the account's recent sign-in activity",
      kind: 'check',
      reveals: 'A successful sign-in 4 minutes ago from another country. Faye is in the office.',
      fact: 'Sign-in from an unknown location 4 minutes ago',
      value: 'key',
    },
    {
      id: 'mfa-prompt',
      label: 'Did you approve any sign-in prompt on your phone, or share a code with anyone?',
      kind: 'ask',
      reveals: 'A prompt popped up on my phone right after, and I tapped Approve because I thought it was me.',
      fact: 'She approved a sign-in prompt right after entering her password',
      value: 'key',
    },
    {
      id: 'others',
      label: 'Did anyone else get the same email?',
      kind: 'ask',
      reveals: 'I think my teammate got it too. I am not sure if she clicked.',
      value: 'neutral',
    },
    {
      id: 'attachment',
      label: 'Did the email have an attachment you opened?',
      kind: 'ask',
      reveals: 'No, just the link.',
      value: 'neutral',
    },
    {
      id: 'printer',
      label: 'Is your printer working?',
      kind: 'ask',
      reveals: 'Yes? Why?',
      value: 'useless',
    },
    {
      id: 'speed',
      label: 'Run an internet speed test',
      kind: 'check',
      reveals: 'Internet is fine. This does not help with the account.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'phished', label: 'Phishing: her password was stolen and someone is using the account' },
    { id: 'real-lock', label: 'A real account-lock warning from IT' },
    { id: 'spam-only', label: 'Harmless spam' },
    { id: 'virus-download', label: 'A virus was downloaded from an attachment' },
    { id: 'wrong-password', label: 'She mistyped her password' },
  ],
  correctCause: 'phished',
  fixes: [
    {
      id: 'secure-and-report',
      label: 'Act now: change her password, sign out all sessions, check MFA, report the email as phishing, and escalate to security',
      why: 'Someone already signed in with her password. Changing it and ending all sessions locks them out; security needs to know to protect others.',
    },
    {
      id: 'just-delete',
      label: 'Tell her to just delete the email and move on',
      critical: true,
      why: 'Her password is already stolen and someone is signed in. Deleting the email does nothing to stop them.',
    },
    {
      id: 'wait-and-see',
      label: 'Wait and watch the account for a day',
      critical: true,
      why: 'Every minute the attacker stays signed in they can read mail, steal data, or phish others from her account.',
    },
    {
      id: 'antivirus-only',
      label: 'Only run an antivirus scan',
      critical: true,
      why: 'There was no attachment. The danger is the stolen password: a scan leaves the attacker signed in.',
    },
    {
      id: 'reply-sender',
      label: 'Reply to the sender to ask if it was real',
      critical: true,
      why: 'Never contact the attacker, and this leaves the stolen account open. Secure the account and report it instead.',
    },
  ],
  correctFix: 'secure-and-report',
  priority: 'P1',
  escalate: true,
  escalateCritical: true,
  sampleReply: `Hi Faye,

Thank you for telling me right away. You did the right thing by reporting it. That email was a phishing scam, and because your password was typed on the fake page, we need to secure your account now:

1. I'm changing your password and signing your account out everywhere. You'll need to sign in again with the new password.
2. Please use Report > Phishing on that email in Outlook, then delete it. Don't click the link again.
3. I'm checking your sign-in security (MFA) and passing this to our security team, who may contact you.

If you used the same password anywhere else, change it there too. I'll message you as soon as your account is secured.`,
  sampleNote: `Problem: User clicked a phishing link 10 min ago and entered company email password.
Checked: User also approved an MFA prompt after entering the password. Sender is a free email posing as IT; link not on company domain. Successful sign-in from another country 4 min ago.
Cause:   Phishing. Credentials stolen; account accessed by an unknown party.
Fix:     Password reset. All sessions revoked. MFA checked. Email reported as phishing. A teammate may have received it too.
Result:  Escalated to security as P1. Waiting on security review.`,
  walkthrough: [
    'Ask what she did on the page. Typing a password on a fake page means the password is stolen, not just "a bad click".',
    'Ask whether she approved a sign-in prompt or shared a code. Approving a prompt right after typing the password can let the attacker past MFA.',
    'Ask when, and check recent sign-ins. A successful sign-in from another country minutes ago means someone is in the account now.',
    'Check the sender and link without clicking. A free email address and a non-company link confirm it is phishing.',
    'Act fast: change the password, sign out all sessions, check MFA, report it as phishing and escalate to security. A teammate may have the same email, so security can warn others.',
    'Priority P1: a stolen work account is a security incident, and the attacker is active right now.',
  ],
  review: 'sourced',
  sources: [
    {
      title: 'How to protect against phishing attacks (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/defender-endpoint/malware/phishing',
    },
    {
      title: 'Revoke user access in an emergency in Microsoft Entra ID (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access',
    },
    { title: 'Hacked accounts (NCSC)', url: 'https://www.ncsc.gov.uk/section/respond-recover/hacked-accounts' },
    {
      title: 'Teach employees to avoid phishing (CISA)',
      url: 'https://www.cisa.gov/audiences/small-and-medium-businesses/secure-your-business/teach-employees-avoid-phishing',
    },
  ],
}
