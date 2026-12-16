import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isInAppBrowser } from '../src/lib/inAppBrowser'
import { renderApp } from './renderApp'

const MESSENGER =
  'Mozilla/5.0 (Linux; Android 13; SM-A135F) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0 Mobile Safari/537.36 [FB_IAB/Orca-Android;FBAV/440.0.0.30.118;]'
const FACEBOOK_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/440.0;]'
const INSTAGRAM = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36 Instagram 300.0.0.0'
const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 13; SM-A135F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'
const SAFARI_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1'

describe('isInAppBrowser', () => {
  it.each([MESSENGER, FACEBOOK_IOS, INSTAGRAM])('detects app browsers Google blocks: %s', (ua) =>
    expect(isInAppBrowser(ua)).toBe(true),
  )
  it.each([CHROME_ANDROID, SAFARI_IOS])('lets normal phone browsers through: %s', (ua) =>
    expect(isInAppBrowser(ua)).toBe(false),
  )
})

describe('sign-in screen inside Messenger', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('tells the student to open the page in Chrome or Safari', () => {
    vi.stubGlobal('navigator', { ...navigator, userAgent: MESSENGER })
    renderApp('/', { user: null })
    expect(screen.getByRole('alert')).toHaveTextContent(/Open this page in Chrome or Safari/)
  })

  it('shows no warning in a normal browser', () => {
    renderApp('/', { user: null })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
