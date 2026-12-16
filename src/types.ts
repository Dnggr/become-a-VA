export type Priority = 'P1' | 'P2' | 'P3' | 'P4'
export type Review = 'draft' | 'sourced' | 'expert'
export type Source = { title: string; url: string }
export type Choice = { id: string; label: string }

// A pretend PC for command checks. Ported from netlearning's Terminal scenario.
export type Scenario = {
  ip: string
  prefix: number
  gateway: string
  dns: string
  dhcp: boolean
  up: string[] // addresses that answer
  names: Record<string, string> // DNS names it can resolve
  dnsWorks: boolean
  afterRenew?: Omit<Scenario, 'afterRenew'> // the PC after a successful ipconfig /renew
}

export type Action = Choice & {
  kind: 'ask' | 'check'
  reveals: string // ask: the customer's reply in chat. check: the result text.
  fact?: string // short line added to "Facts found"; required when value is "key"
  value: 'key' | 'neutral' | 'useless'
  critical?: boolean
  command?: string // check run by typing this command in the terminal
}

export type Fix = Choice & { critical?: boolean; why: string }

export type Ticket = {
  id: string
  title: string
  level: 'easy' | 'medium' | 'hard'
  customer: { name: string; mood: string; device: string }
  message: string
  actions: Action[]
  causes: Choice[]
  correctCause: string
  fixes: Fix[]
  correctFix: string
  priority: Priority
  escalate: boolean
  escalateCritical?: boolean // a wrong escalation choice is a critical mistake
  terminal?: Scenario
  sampleReply: string
  sampleNote: string
  walkthrough: string[] // "How a pro solves it", shown on every result
  review: Review
  sources: Source[]
}
