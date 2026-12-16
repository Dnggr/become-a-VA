import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')
const token = (name: string) => css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))![1]

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('contrast (WCAG AA)', () => {
  it.each(['ink', 'muted', 'warn', 'good'])('%s text is at least 4.5:1 on panel and surface', (name) => {
    expect(ratio(token(name), token('panel'))).toBeGreaterThanOrEqual(4.5)
    expect(ratio(token(name), token('surface'))).toBeGreaterThanOrEqual(4.5)
  })

  it('control borders (edge) are at least 3:1 on panel and surface', () => {
    expect(ratio(token('edge'), token('panel'))).toBeGreaterThanOrEqual(3)
    expect(ratio(token('edge'), token('surface'))).toBeGreaterThanOrEqual(3)
  })
})
