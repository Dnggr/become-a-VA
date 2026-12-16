import type { Priority } from '../types'

export const REPLY_CHECKLIST = [
  'Acknowledges the problem',
  'Uses plain words',
  'Gives clear steps',
  'Says what happens next',
  'Stays polite',
]

export const NOTE_CHECKLIST = ['Problem', 'What was checked', 'Cause', 'Fix', 'Result or next step']

export const PRIORITY_GUIDE: { id: Priority; name: string; meaning: string; example: string }[] = [
  {
    id: 'P1',
    name: 'Critical',
    meaning: 'Many people cannot work, or there is a security incident',
    example: 'Office is offline, account compromised',
  },
  {
    id: 'P2',
    name: 'High',
    meaning: 'One person is fully blocked and it is urgent',
    example: 'Cannot join a client meeting in 10 minutes',
  },
  { id: 'P3', name: 'Normal', meaning: 'One person is affected, or there is a workaround', example: 'Printer is stuck' },
  { id: 'P4', name: 'Low', meaning: 'Question or small request', example: 'How to change an email signature' },
]

export const PRIORITY_NOTE = 'Real companies use their own rules.'
