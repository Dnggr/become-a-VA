import { describe, expect, it } from 'vitest'
import { execute, run } from '../src/components/terminalSim'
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

const renewable: Scenario = {
  ...noDhcp,
  afterRenew: {
    ip: '192.168.1.23',
    prefix: 24,
    gateway: '192.168.1.1',
    dns: '192.168.1.1',
    dhcp: true,
    up: ['192.168.1.1', '8.8.8.8', '203.0.113.9'],
    names: { 'example.com': '203.0.113.9' },
    dnsWorks: true,
  },
}

describe('ipconfig output', () => {
  it('plain ipconfig names the adapter and leaves out DHCP and DNS lines', () => {
    const out = run(noDhcp, 'ipconfig').join('\n')
    expect(out).toContain('Ethernet adapter Ethernet:')
    expect(out).not.toContain('DHCP Enabled')
    expect(out).not.toContain('DNS Servers')
  })

  it('ipconfig /all adds the DHCP and DNS lines', () => {
    const out = run(noDhcp, 'ipconfig /all').join('\n')
    expect(out).toContain('DHCP Enabled')
    expect(out).toContain('DNS Servers')
  })
})

describe('execute: commands that change the PC', () => {
  it('ipconfig /renew applies the renewed settings and then ping works', () => {
    const renewed = execute(renewable, 'ipconfig /renew')
    expect(renewed.output.join('\n')).toMatch(/IPv4 Address.*192\.168\.1\.23/)
    expect(renewed.scenario.ip).toBe('192.168.1.23')
    expect(run(renewed.scenario, 'ping 8.8.8.8').join('\n')).toContain('Received = 4')
  })

  it('ipconfig /renew with no DHCP answer reports the error and changes nothing', () => {
    const result = execute(noDhcp, 'ipconfig /renew')
    expect(result.output.join('\n')).toContain('unable to contact your DHCP server')
    expect(result.scenario).toBe(noDhcp)
  })

  it('ipconfig /release drops the address, and renew after it still works', () => {
    const released = execute(renewable, 'IPCONFIG  /release')
    expect(released.scenario.ip).toBe('0.0.0.0')
    expect(run(released.scenario, 'ping 8.8.8.8').join('\n')).toContain('Received = 0')
    expect(execute(released.scenario, 'ipconfig /renew').scenario.ip).toBe('192.168.1.23')
  })

  it('other commands leave the PC unchanged', () => {
    const result = execute(noDhcp, 'ping 8.8.8.8')
    expect(result.scenario).toBe(noDhcp)
    expect(result.output).toEqual(run(noDhcp, 'ping 8.8.8.8'))
  })
})

describe('ping by name', () => {
  it('shows the name with its address, like Windows', () => {
    const working: Scenario = { ...noDhcp, ...noDhcp.afterRenew, ip: '192.168.1.23', prefix: 24, gateway: '192.168.1.1', up: ['192.168.1.1', '203.0.113.9'], dnsWorks: true }
    expect(run(working, 'ping example.com')[0]).toBe('Pinging example.com [203.0.113.9] with 32 bytes of data:')
  })

  it('ping by address shows just the address', () => {
    expect(run(noDhcp, 'ping 8.8.8.8')[0]).toBe('Pinging 8.8.8.8 with 32 bytes of data:')
  })
})

const badDns: Scenario = {
  ip: '192.168.1.40',
  prefix: 24,
  gateway: '192.168.1.1',
  dns: '203.0.113.53',
  dhcp: true,
  up: ['192.168.1.1', '8.8.8.8', '203.0.113.9'],
  names: { 'example.com': '203.0.113.9' },
  dnsWorks: false,
}

describe('DNS ticket support', () => {
  it('ipconfig /flushdns prints the success line and leaves the PC unchanged', () => {
    const result = execute(badDns, 'ipconfig /flushdns')
    expect(result.output).toContain('Successfully flushed the DNS Resolver Cache.')
    expect(result.scenario).toBe(badDns)
  })

  it('with a broken DNS server, ping by address works but nslookup times out', () => {
    expect(run(badDns, 'ping 8.8.8.8').join('\n')).toContain('Received = 4')
    expect(run(badDns, 'nslookup example.com').join('\n')).toContain('timed out')
    expect(run(badDns, 'ping example.com').join('\n')).toContain('could not find host')
  })

  it('ipconfig /all shows the DNS server in use', () => {
    expect(run(badDns, 'ipconfig /all').join('\n')).toMatch(/DNS Servers.*203\.0\.113\.53/)
  })
})
