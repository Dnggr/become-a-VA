import type { Ticket } from '../../types'

// Ticket 8: Clients say my emails bounce (mailbox full).
export const t8: Ticket = {
  id: 't8',
  title: 'Clients say my emails bounce',
  level: 'medium',
  customer: { name: 'Gino', mood: 'Salesperson, losing deals', device: 'Outlook on Windows 11, company Microsoft 365 mailbox' },
  message: 'Two clients say their emails to me come back to them. And this morning my own emails are stuck too.',
  actions: [
    {
      id: 'send-or-receive',
      label: 'Is the problem sending, receiving, or both?',
      kind: 'ask',
      reveals: "Nothing new has come in since yesterday, and now I can't send either: my emails sit in the Outbox. Outlook shows a warning that my mailbox is full.",
      fact: 'He cannot send or receive; Outlook warns the mailbox is full',
      value: 'key',
    },
    {
      id: 'bounce-text',
      label: 'Can a client forward you the bounce message? What does it say?',
      kind: 'ask',
      reveals: 'It says the message could not be delivered because the mailbox is full, with the code 5.2.2.',
      fact: 'Bounce says the mailbox is full (code 5.2.2)',
      value: 'key',
    },
    {
      id: 'storage',
      label: "Check Gino's mailbox storage",
      kind: 'check',
      reveals: 'Mailbox storage is at 100%. Deleted Items holds 18 GB; Sent Items has many messages with large attachments.',
      fact: 'Mailbox at 100%; large Deleted Items and attachments',
      value: 'key',
    },
    {
      id: 'others-receive',
      label: 'Are other people in the office receiving email normally?',
      kind: 'ask',
      reveals: 'Yes, my manager got client emails this morning.',
      fact: 'Others receive email normally',
      value: 'key',
    },
    {
      id: 'which-clients',
      label: 'Which clients reported it?',
      kind: 'ask',
      reveals: 'Two of my biggest accounts. Very embarrassing.',
      value: 'neutral',
    },
    {
      id: 'phone-mail',
      label: 'Do you also read email on your phone?',
      kind: 'ask',
      reveals: 'Yes, same account. Nothing new there either.',
      value: 'neutral',
    },
    {
      id: 'speed-test',
      label: 'Run an internet speed test',
      kind: 'check',
      reveals: 'Internet is fast. The bounce says the mailbox is full, which a speed test cannot change.',
      value: 'useless',
    },
    {
      id: 'spam-filter',
      label: 'Ask the clients to check their spam folders',
      kind: 'ask',
      reveals: 'They did. Their messages bounced back, they never reached Gino.',
      value: 'useless',
    },
  ],
  causes: [
    { id: 'mailbox-full', label: 'His mailbox is full' },
    { id: 'blocked-by-spam', label: 'His spam filter is blocking clients' },
    { id: 'server-down', label: 'The company email server is down' },
    { id: 'wrong-address', label: 'Clients are using the wrong address' },
    { id: 'outlook-broken', label: 'Outlook on his PC is broken' },
  ],
  correctCause: 'mailbox-full',
  fixes: [
    {
      id: 'free-mailbox',
      label: 'Free up space: empty Deleted Items, remove or save large attachments he no longer needs, and ask an admin about the archive or a bigger quota',
      why: 'A full mailbox rejects new mail. Getting it under the limit, or adding space, lets messages arrive again.',
    },
    {
      id: 'reinstall-outlook',
      label: 'Reinstall Outlook',
      why: 'The bounce comes from the mail server because the mailbox is full. Outlook on his PC is not the problem.',
    },
    {
      id: 'new-address',
      label: 'Give him a new email address',
      why: 'Clients already have his address, and the mailbox would just fill up again.',
    },
    {
      id: 'delete-everything',
      label: 'Delete all his old emails to make room',
      critical: true,
      why: 'Those emails may hold client deals and records. Deleting someone’s mail without asking can destroy work he needs.',
    },
    {
      id: 'whitelist',
      label: 'Add the clients to the safe senders list',
      why: 'Their mail is not being filtered; it is bounced because the mailbox is full.',
    },
  ],
  correctFix: 'free-mailbox',
  priority: 'P2',
  escalate: false,
  sampleReply: `Hi Gino,

Thanks for flagging this quickly. Your mailbox is full. When it reaches its limit, the server stops accepting new emails (so they bounce back to your clients) and also stops you from sending.

Here's how we fix it now:
1. Empty your Deleted Items folder. It's holding about 18 GB.
2. In the search box type messagesize:>5 mb to find big emails. Save any attachments you need, then delete the emails you don't.
3. I'll check with our admin about turning on your archive so this doesn't happen again.

Please don't delete anything you're unsure about; ask me first. Once there's space, I'll send you a test email to confirm mail arrives, and then you can ask your two clients to resend.`,
  sampleNote: `Problem: Inbound mail to user bounces (2 clients reported); user also cannot send. Others receive normally.
Checked: Bounce says mailbox full (5.2.2). Outlook shows mailbox-full warning. Mailbox at 100%. Deleted Items 18 GB; large attachments in Sent Items.
Cause:   Mailbox over its storage quota.
Fix:     Guided user to empty Deleted Items and remove large items he no longer needs (attachments saved first, with his OK). Asked admin about archive/quota.
Result:  Pending: test email once storage is below the limit, then clients resend.`,
  walkthrough: [
    'Ask about sending and receiving. Neither works, and Outlook warns the mailbox is full. Others in the office get mail, so the server is fine.',
    'Read the bounce. "Mailbox full" with code 5.2.2 says exactly why: his mailbox has used up its storage. At the limit, Exchange Online stops both receiving and sending.',
    'Check storage. 100% full, with a large Deleted Items folder: a common cause of a big mailbox.',
    'Free space without destroying his records: empty Deleted Items, find big items with messagesize:>5 mb, save attachments he needs first. Ask an admin about the archive or quota.',
    'Priority P2: one person, but he is missing client emails and losing business.',
  ],
  review: 'sourced',
  sources: [
    {
      title: 'Exchange Online limits (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits',
    },
    {
      title: 'DSNs and NDRs in Exchange 2013: 5.2.2 Mailbox full (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/exchange/dsns-and-ndrs-in-exchange-2013-exchange-2013-help',
    },
    {
      title: 'Reduce the size of your mailbox and Outlook data files (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/outlook/reduce-the-size-of-your-mailbox-and-outlook-data-files-pst-and-ost',
    },
  ],
}
