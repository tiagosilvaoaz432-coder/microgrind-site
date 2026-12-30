/**
 * Browser entry for every site page. Bundled to /mg-attr.js by marketing/bundle-mg-attr.mjs
 * (npm run build), loaded with <script type="module"> right after mg.js (chrome.mjs, headAssets).
 *
 * 1. Reads the tab's first ad source (lib/attribution.mjs). It keeps it in
 *    sessionStorage['mg-attr'] only after «Estatística» (localStorage mg-consent=granted;
 *    auditoria da app LEG-03, decisão D36). Before that the source lives only in this page's
 *    memory: kept if the visitor allows «Estatística» on this page (event mg:consent from
 *    mg.js), never written otherwise, and deleted when «Estatística» is withdrawn.
 * 2. Forwards utm_* (plus mg_land / mg_ref) to same-host /app links: href, and the install
 *    dialog's data-web and data-ig-copy. A capture-phase click listener catches links that
 *    were added or changed after this ran.
 *    The code of the address (?codigo=) goes on the same links and on the site's own (lib/partner-code.mjs):
 *    it only travels in the links, nothing is stored.
 * 3. Counts the visit once per document with public.record_web_hit (lib/web-hit.mjs):
 *    no cookies, no identifiers, so it runs without cookie consent. GA4 stays behind
 *    «Estatística» and the ChatGPT ads pixel behind «Publicidade» (lib/ga4.mjs, mg.js).
 *
 * No secrets live in this file or in the bundle: scripts/inject-web-hit-config.mjs sets
 * window.__MG_HIT__ = { url, key } on the assembled Pages folder at publish time only.
 * Without it, nothing is sent (local builds, previews without the env).
 */
import {
  ATTRIBUTION_STORAGE_KEY,
  captureSessionAttribution,
  forwardAppLinks,
  parseAttribution,
  readStoredAttribution,
  webHitPathGroup,
  withForwardedUtms,
  writeStoredAttribution,
} from '../lib/attribution.mjs';
import { partnerCodeFromSearch, withPartnerCode } from '../lib/partner-code.mjs';
import { recordWebHit } from '../lib/web-hit.mjs';

const APP_URL_ATTRS = ['data-web', 'data-ig-copy'];

function storageOf(win) {
  try {
    return win.sessionStorage ?? null;
  } catch {
    return null;
  }
}

function rewriteNamedUrl(el, name, baseHref, attr) {
  const href = el.getAttribute(name);
  if (!href) return;
  const next = withForwardedUtms(href, baseHref, attr);
  if (next !== href) el.setAttribute(name, next);
}

/** The install dialog keeps the web-app URL on data-web and data-ig-copy, not on href. */
function rewriteAppUrlAttributes(doc, baseHref, attr) {
  for (const name of APP_URL_ATTRS) {
    for (const el of doc.querySelectorAll(`[${name}]`)) {
      rewriteNamedUrl(el, name, baseHref, attr);
    }
  }
}

/** «Estatística»: the key mg.js and the app's banner store (lib/ga4.mjs GA4_CONSENT_KEY). */
function analyticsAllowed(win) {
  try {
    return win.localStorage?.getItem('mg-consent') === 'granted';
  } catch {
    return false;
  }
}

function forgetStoredOrigin(storage) {
  try {
    storage?.removeItem(ATTRIBUTION_STORAGE_KEY);
  } catch {
    return;
  }
}

function documentStamp(win) {
  try {
    return String(win.performance?.timeOrigin ?? 'site');
  } catch {
    return 'site';
  }
}

/** @param {Window & { __MG_HIT__?: { url?: string, key?: string } }} win */
export function bootSiteAttribution(win) {
  try {
    const storage = storageOf(win);
    const visit = {
      search: win.location.search,
      referrer: win.document.referrer,
      pathname: win.location.pathname,
      pageHost: win.location.hostname,
    };
    let pending = null;
    let attr;
    if (analyticsAllowed(win)) {
      attr = captureSessionAttribution({ ...visit, storage });
    } else {
      attr = readStoredAttribution(storage) ?? parseAttribution(visit);
      pending = attr;
    }
    const baseHref = win.location.href;
    forwardAppLinks(win.document, baseHref, attr);
    rewriteAppUrlAttributes(win.document, baseHref, attr);
    const partnerCode = partnerCodeFromSearch(win.location.search);
    const carryCode = (el, name) => {
      const href = partnerCode ? el.getAttribute(name) : null;
      const next = href ? withPartnerCode(href, baseHref, partnerCode) : href;
      if (next !== href) el.setAttribute(name, next);
    };
    if (partnerCode) {
      for (const anchor of win.document.querySelectorAll('a[href]')) carryCode(anchor, 'href');
      for (const name of APP_URL_ATTRS) {
        for (const el of win.document.querySelectorAll(`[${name}]`)) carryCode(el, name);
      }
    }
    win.document.addEventListener(
      'click',
      (event) => {
        const target = event.target;
        const anchor = target?.closest?.('a[href]');
        if (anchor) {
          rewriteNamedUrl(anchor, 'href', baseHref, attr);
          carryCode(anchor, 'href');
        }
        const carrier = target?.closest?.('[data-web], [data-ig-copy]');
        if (!carrier) return;
        for (const name of APP_URL_ATTRS) {
          rewriteNamedUrl(carrier, name, baseHref, attr);
          carryCode(carrier, name);
        }
      },
      true
    );
    // mg.js saved a choice: keep the origin read at start with «Estatística», delete it without.
    win.document.addEventListener('mg:consent', (event) => {
      if (event?.detail?.analytics === true) {
        if (pending && !readStoredAttribution(storage)) writeStoredAttribution(storage, pending);
      } else {
        forgetStoredOrigin(storage);
      }
      pending = null;
    });
    const hit = win.__MG_HIT__;
    recordWebHit({
      pathGroup: webHitPathGroup(win.location.pathname),
      source: attr.source,
      pathname: win.location.pathname,
      stamp: documentStamp(win),
      storage: storageOf(win),
      endpoint: hit?.url && hit.key ? { url: hit.url, apiKey: hit.key } : null,
      fetchImpl: typeof win.fetch === 'function' ? win.fetch.bind(win) : undefined,
    });
  } catch {
    /* Attribution must never break the page. */
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  bootSiteAttribution(window);
}
