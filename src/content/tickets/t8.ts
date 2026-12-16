import type { Ticket } from '../../types'

// Ticket 8: Clients say my emails bounce (mailbox full).
export const t8: Ticket = {
  id: 't8',
  title: 'Clients say my emails bounce',
  level: 'medium',
  customer: { name: 'George', mood: 'Salesperson, losing deals', device: 'Outlook on Windows 11, company Microsoft 365 mailbox' },
  message: 'Two clients told me their emails to me came back. I can still send fine.',
  actions: [
    {
      id: 'send-or-receive',
      label: 'Is the problem sending, receiving, or both?',
      kind: 'ask',
      reveals: 'I can send. But I have not received anything new since yesterday afternoon.',
      fact: 'He can send but has received nothing since yesterday',
      value: 'key',
    },
    {
      id: 'bounce-text',
      label: 'Can a client forward you the bounce message? What does it say?',
      kind: 'ask',
      reveals: 'It says: "The recipient\'s mailbox is full and can\'t accept messages now." and "554 5.2.2 mailbox full".',
      fact: 'Bounce says 554 5.2.2 mailbox full',
      value: 'key',
    },
    {
      id: 'storage',
      label: "Check George's mailbox storage",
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
      reveals: 'Internet is fast, and sending works. The bounce is on the receiving mailbox.',
      value: 'useless',
    },
    {
      id: 'spam-filter',
      label: 'Ask the clients to check their spam folders',
      kind: 'ask',
      reveals: 'They did. Their messages bounced back, they never reached George.',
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
  sampleReply: `Hi George,

Thanks for flagging this quickly. Your mailbox is full, so the server is sending new emails back to the people who send them. Sending still works, which is why it seemed fine from your side.

Here's how we fix it now:
1. Empty your Deleted Items folder. It's holding about 18 GB.
2. In the search box type messagesize:>5 mb to find big emails. Save any attachments you need, then delete the emails you don't.
3. I'll check with our admin about turning on your archive so this doesn't happen again.

Once there's space, new mail arrives again. Please ask your two clients to resend their emails. I'll check your storage with you in 15 minutes.`,
  sampleNote: `Problem: Inbound mail to user bounces; sending works. Two clients affected. Others receive normally.
Checked: Bounce text "554 5.2.2 mailbox full". Mailbox at 100%. Deleted Items 18 GB; large attachments in Sent Items.
Cause:   Mailbox over its storage quota.
Fix:     User emptied Deleted Items and removed large items (saved attachments first). Asked admin about archive/quota.
Result:  Storage below limit; test email received. Clients asked to resend.`,
  walkthrough: [
    'Split sending from receiving. He can send but receives nothing, so the problem is with mail coming in.',
    'Read the bounce. "554 5.2.2 mailbox full" says exactly why: his mailbox has used up its storage.',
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
      title: 'NDR error 554 5.2.2 mailbox full (Microsoft Learn)',
      url: 'https://learn.microsoft.com/en-us/exchange/troubleshoot/email-delivery/cannot-send-mail-mepf',
    },
    {
      title: 'Reduce the size of your mailbox and Outlook data files (Microsoft Support)',
      url: 'https://support.microsoft.com/en-us/outlook/reduce-the-size-of-your-mailbox-and-outlook-data-files-pst-and-ost',
    },
  ],
}
