// Browsers built into apps (Messenger, Facebook, Instagram, LINE...). Google blocks sign-in inside them
// ("disallowed_useragent"), so the student must open the page in Chrome or Safari instead.
const IN_APP = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|; wv\)/i

export function isInAppBrowser(userAgent: string = navigator.userAgent): boolean {
  return IN_APP.test(userAgent)
}
