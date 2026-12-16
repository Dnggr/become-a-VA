import { describe, expect, it } from 'vitest'
import { run } from '../src/components/terminalSim'
import type { Scenario } from '../src/types'

const noDhcp: Scenario = {
  ip: '169.254.71.12',
  prefix: 16,
  gateway: '',
  dns: '',
  dhcp: true,
  up: [],
  names: { 'example.com': '203.0.113.9' },
  dnsWorks: false,
}

describe('terminal run', () => {
  it('ipconfig shows an Autoconfiguration IPv4 Address of 169.254.71.12', () => {
    const out = run(noDhcp, 'ipconfig').join('\n')
    expect(out).toMatch(/Autoconfiguration IPv4 Address.*169\.254\.71\.12/)
  })

  it('ping 8.8.8.8 fails', () => {
    const out = run(noDhcp, 'ping 8.8.8.8').join('\n')
    expect(out).toMatch(/General failure|unreachable/)
    expect(out).toContain('Received = 0')
  })

  it('unknown command says it is not recognized', () => {
    expect(run(noDhcp, 'format c:').join('\n')).toContain('is not recognized')
  })

  it('IPCONFIG works the same as ipconfig', () => {
    expect(run(noDhcp, 'IPCONFIG')).toEqual(run(noDhcp, 'ipconfig'))
  })
})
