/**
 * The AE code of a leaflet or a shared link (?ae=AEFDUCP), carried to the app without storing anything
 * (auditoria da app de 22/12/2026, UX-211): a QR that opens the home page lost it, and the student had to go back
 * to the leaflet and type it. The app reads ?ae= on any of its pages (appfiles/lib/partners/partner-code.ts, same rule).
 */
const PARTNER_PARAM = 'ae';
const PARTNER_CODE = /^[A-Z0-9]{3,24}$/;

export function partnerCodeFromSearch(search) {
  const params = new URLSearchParams(search || '');
  for (const [key, value] of params) {
    if (key.toLowerCase() !== PARTNER_PARAM) continue;
    const code = value.replace(/[\s\u2010-\u2015\u2212._-]+/g, '').toUpperCase();
    return PARTNER_CODE.test(code) ? code : null;
  }
  return null;
}

/** The link with the code: the app's pages, and the site's own, so it is still there one page later. */
export function withPartnerCode(href, baseHref, code) {
  if (!code || !href || href.startsWith('#')) return href;
  let url;
  let base;
  try {
    url = new URL(href, baseHref);
    base = new URL(baseHref);
  } catch {
    return href;
  }
  const own = url.hostname.replace(/^www\./, '') === base.hostname.replace(/^www\./, '');
  if (!own || !/^https?:$/.test(url.protocol) || url.searchParams.has(PARTNER_PARAM)) return href;
  url.searchParams.set(PARTNER_PARAM, code);
  return url.toString();
}
