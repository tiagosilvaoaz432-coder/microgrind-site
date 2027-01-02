import { RANKINGS_ON } from '../lib/app-limits.mjs';
import { ga4HeadSnippet } from '../lib/ga4.mjs';
import { SOCIAL_LINKS, headAssets, renderCookieBanner, renderFooter, renderHeader, renderInstallDialog } from './chrome.mjs';
import { RETIRED_VS_SLUGS, comparePair } from './compare.mjs';
import { CONTACT_EMAIL, DEFINITION, ORIGIN, PAIRS, SLOGAN, WEB_APP } from './content.mjs';
import { closingBand, pageHero, pageKind, relatedCards, tocNav } from './page-layout.mjs';
import { DEFAULT_PERIOD, FEATURED_PLAN, PAID_PLANS, PERIODS, PLAN_COPY, PLAN_FACTS, PLAN_ORDER, bestValuePeriod, periodSavingsPercent, planCard, pricingPair } from './plans.mjs';
import { renderInstallGuide } from './install.mjs';
import { pageMotionScript, renderWhoLevels } from './who.mjs';
import { ogImageTags, ogImageUrl } from './og.mjs';
import { studySitemapEntries } from './study-page.mjs';

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function absolute(path) {
  return path === '/' ? `${ORIGIN}/` : `${ORIGIN}${path}`;
}

export function relIndex(urlPath) {
  if (urlPath === '/') return 'index.html';
  const trimmed = urlPath.replace(/^\//, '').replace(/\/$/, '');
  if (trimmed.includes('..')) throw new Error(`Unsafe path: ${urlPath}`);
  return `${trimmed}/index.html`;
}

function renderInline(parts) {
  return parts
    .map((part) => {
      let text = escapeHtml(part.text);
      if (part.strong) text = `<strong>${text}</strong>`;
      if (part.em) text = `<em>${text}</em>`;
      if (part.href) {
        const external = part.href.startsWith('http') || part.href.startsWith('mailto:');
        const rel = external && part.href.startsWith('http') ? ' rel="noopener"' : '';
        return `<a href="${escapeHtml(part.href)}"${rel}>${text}</a>`;
      }
      return text;
    })
    .join('');
}

function renderCell(cell) {
  if (cell && typeof cell === 'object' && cell.kind === 'price') return `<span class="adv-price">${escapeHtml(cell.text)}</span>`;
  if (cell && typeof cell === 'object' && cell.kind === 'mark') {
    const glyph = { yes: '\u2713', no: '\u2717', unknown: '\u2013' }[cell.value];
    return `<span class="adv-glyph" aria-hidden="true">${glyph}</span><span class="visually-hidden">${escapeHtml(cell.label)}</span>`;
  }
  return Array.isArray(cell) ? renderInline(cell) : escapeHtml(cell);
}

function renderParagraph(block) {
  const negation = block.negation ? ' data-seo-negation="true"' : '';
  const cls = block.className ? ` class="${escapeHtml(block.className)}"` : '';
  const inner = block.parts ? renderInline(block.parts) : escapeHtml(block.text);
  return `<p${cls}${negation}>${inner}</p>`;
}

function renderTable(block) {
  const advantage = block.variant === 'advantage' || block.variant === 'hub';
  const head = block.headers
    .map((cell, index) => {
      const text = !advantage && index === 0 ? `<span class="visually-hidden">${renderCell(cell)}</span>` : renderCell(cell);
      const cls = advantage && index > 0 ? ' class="adv-col"' : '';
      return `<th scope="col"${cls}>${text}</th>`;
    })
    .join('');
  const body = block.rows
    .map((row) => {
      const cells = row
        .map((cell, index) => {
          if (index === 0) return `<th scope="row">${renderCell(cell)}</th>`;
          if (cell && typeof cell === 'object' && cell.kind === 'price') return `<td class="adv adv-price-cell">${renderCell(cell)}</td>`;
          if (cell && typeof cell === 'object' && cell.kind === 'mark') {
            return `<td class="adv adv-${cell.value}">${renderCell(cell)}</td>`;
          }
          return `<td>${renderCell(cell)}</td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');
  const negation = block.negation ? ' data-seo-negation="true"' : '';
  const cls = block.variant === 'hub' ? 'compare compare-adv compare-hub' : advantage ? 'compare compare-adv' : 'compare';
  return `<div class="${cls}"${negation}><table><caption class="visually-hidden">${escapeHtml(block.caption)}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function renderFaq(block) {
  const items = block.items
    .map((item) => {
      const answer = item.parts ? renderInline(item.parts) : escapeHtml(item.a);
      return `<details><summary>${escapeHtml(item.q)}</summary><div class="faq-a"><div><p>${answer}</p></div></div></details>`;
    })
    .join('');
  const html = `<h2>${escapeHtml(block.title)}</h2><div class="faq-list">${items}</div>`;
  const mentionsConfusion = block.items.some((item) => /mapa mental|mind map/i.test(`${item.q} ${item.a}`));
  return mentionsConfusion ? `<div data-seo-negation="true">${html}</div>` : html;
}

const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg>';

function factItem(fact, periods = '') {
  // The choices the credits are enough for (planCard() in plans.mjs): one line each, every number alike.
  const inner =
    typeof fact === 'string'
      ? `<span>${escapeHtml(fact)}</span>`
      : `<div>${escapeHtml(fact.text)}<ul class="pl-choices">${fact.items.map(([strong, rest]) => `<li><b>${escapeHtml(strong)}</b>${escapeHtml(rest)}</li>`).join('')}</ul></div>`;
  return `<li${periods ? ` data-period="${periods}"` : ''}>${CHECK}${inner}</li>`;
}

/**
 * The facts that depend on the billing period (how it renews, monthly credits), each tagged with the periods that
 * show it (data-period="semester year"). For every period, the visible list is the card's shared facts
 * followed by that period's own facts, in planCard() order.
 */
function periodFactItems(card) {
  const shared = card.facts.length;
  const longest = Math.max(...PERIODS.map((period) => card.periods[period].facts.length)) - shared;
  const items = [];
  for (let i = 0; i < longest; i += 1) {
    const periodsByText = new Map();
    for (const period of PERIODS) {
      const text = card.periods[period].facts[shared + i];
      if (text === undefined) continue;
      periodsByText.set(text, [...(periodsByText.get(text) ?? []), period]);
    }
    for (const [text, periods] of periodsByText) items.push(factItem(text, periods.join(' ')));
  }
  return items.join('');
}

/** Billing period choices, each with its saving against monthly; the best value carries a badge (PeriodPicker in the app). */
function periodPicker(locale) {
  const t = PLAN_COPY[locale];
  const best = bestValuePeriod();
  const radios = PERIODS.map((period) => {
    const on = period === DEFAULT_PERIOD;
    const save = periodSavingsPercent(period);
    const label = [t.periods[period], save > 0 ? t.periodSaveA11y(save) : null, period === best ? t.bestValue : null].filter(Boolean).join('. ');
    const saving = save > 0 ? `<span class="pl-period-save">${escapeHtml(t.periodSave(save))}</span>` : `<span class="pl-period-save is-base">${escapeHtml(t.noSaving)}</span>`;
    const badge = period === best ? `<span class="pl-period-best">${escapeHtml(t.bestValue)}</span>` : '';
    return `<button type="button" role="radio"${period === best ? ' class="is-best"' : ''} aria-checked="${on}" tabindex="${on ? 0 : -1}" aria-label="${escapeHtml(label)}" data-period-choice="${period}"><span class="pl-period-name">${escapeHtml(t.periods[period])}</span>${saving}${badge}</button>`;
  }).join('');
  return `<div class="pl-periods" role="radiogroup" aria-label="${escapeHtml(t.periodLabel)}">${radios}</div>`;
}

/**
 * One billing period of a paid card (PeriodPrice in the app): the monthly equivalent in front, the amount charged and
 * how often, the saving and, on the best value, its badge. The badge comes last, as in the app's accessibility label,
 * so the prices of every card stay on one line; it only wraps at « · ».
 */
function offerHtml(offer, locale) {
  const t = PLAN_COPY[locale];
  const best = offer.best ? `<p class="pl-best">${t.bestValueLong.split(' · ').map((part) => `<span>${escapeHtml(part)}</span>`).join(' · ')}</p>` : '';
  // "(71,88 € → 55,08 €)" stays on one line.
  const cut = offer.save ? offer.save.lastIndexOf(' (') : -1;
  const saving = !offer.save
    ? ''
    : cut < 0
      ? `<span class="pl-saving">${escapeHtml(offer.save)}</span>`
      : `<span class="pl-saving">${escapeHtml(offer.save.slice(0, cut))} <span class="pl-nowrap">${escapeHtml(offer.save.slice(cut + 1))}</span></span>`;
  const price = `<p class="pl-price"><span class="visually-hidden">${escapeHtml(t.equivalentA11y(offer.equivalent))}</span><span class="pl-amount" aria-hidden="true"><b>${escapeHtml(offer.equivalent)}</b><small>${escapeHtml(t.perMonth)}</small></span></p>`;
  return `<div class="pl-offer" data-period="${offer.period}">${price}<p class="pl-bill">${escapeHtml(offer.billed)}${saving}</p>${best}</div>`;
}

/**
 * Plan cards with the billing period picker. Every period's prices and terms are in the HTML; CSS shows the chosen
 * one (data-period on .pl) and mg.js switches it. Without JavaScript the picker is hidden and the page shows the
 * default period (Anual); the table further down lists every period.
 */
function renderPlans(block, locale) {
  const t = PLAN_COPY[locale];
  const cards = PLAN_ORDER.map((code) => {
    const card = planCard(code, locale);
    const featured = code === FEATURED_PLAN;
    const offers = card.periods
      ? PERIODS.map((period) => offerHtml(card.periods[period], locale)).join('')
      : `<div class="pl-offer"><p class="pl-price"><span class="pl-amount"><b>${escapeHtml(t.free)}</b></span></p><p class="pl-bill">${escapeHtml(t.freeNote)}</p></div>`;
    const price = `<div class="pl-offers">${offers}</div>`;
    const facts = card.facts.map((f) => factItem(f)).join('') + (card.periods ? periodFactItems(card) : '');
    const label = card.periods ? t.cta.paid(card.name) : t.cta.free;
    // Auditoria da app, ATV-02: the plan and the period travel to the app, which keeps them through
    // sign-up and onboarding and opens the plans screen on them (no charge until checkout).
    // mg.js updates the period when the student picks another one.
    const href = card.periods ? `${WEB_APP}plans?plan=${code}&amp;period=${DEFAULT_PERIOD}` : WEB_APP;
    const ctaData = card.periods ? ` data-plan-cta="${code}"` : '';
    const badge = featured ? `<span class="pl-badge">${escapeHtml(t.featured)}</span>` : '';
    return `<li class="pl-card mg-glass${featured ? ' is-featured' : ''}" id="plano-${code}" data-spotlight>${badge}<h3>${escapeHtml(card.name)}</h3><p class="pl-tag">${escapeHtml(card.tagline)}</p>${price}<ul class="pl-facts">${facts}</ul><a class="btn${featured ? ' btn-shine' : ' btn-ghost'}" href="${href}"${ctaData}>${escapeHtml(label)}</a></li>`;
  }).join('');
  return `<div class="pl" data-plans data-period="${DEFAULT_PERIOD}">
${periodPicker(locale)}
<p class="pl-intro">${escapeHtml(t.periodIntro)}</p>
<noscript><p class="pl-intro">${escapeHtml(t.noScript)}</p></noscript>
<ul class="pl-grid">${cards}</ul>
<p class="pl-note">${escapeHtml(t.note)}</p>
<p class="pl-note">${escapeHtml(t.seasonEnded)}</p>
</div>`;
}

function renderBlock(block, locale) {
  if (block.type === 'plans') return renderPlans(block, locale);
  if (block.type === 'negation') {
    return `<div data-seo-negation="true">${block.blocks.map((child) => renderBlock(child, locale)).join('')}</div>`;
  }
  if (block.type === 'levels') return renderWhoLevels(locale);
  if (block.type === 'install') return renderInstallGuide(locale, { id: 'guia', variant: 'page' });
  if (block.type === 'h2') {
    const html = `<h2>${escapeHtml(block.text)}</h2>`;
    return block.negation ? `<div data-seo-negation="true">${html}</div>` : html;
  }
  if (block.type === 'p') return renderParagraph(block);
  if (block.type === 'list') {
    const tag = block.ordered === false ? 'ul' : 'ol';
    const negation = block.negation ? ' data-seo-negation="true"' : '';
    const items = block.items
      .map((item) => `<li>${Array.isArray(item) ? renderInline(item) : escapeHtml(item)}</li>`)
      .join('');
    return `<${tag} class="page-list"${negation}>${items}</${tag}>`;
  }
  if (block.type === 'table') return renderTable(block);
  if (block.type === 'faq') return renderFaq(block);
  if (block.type === 'cta') {
    if (block.parts) {
      const html = `<p class="page-cta">${renderInline(block.parts)}</p>`;
      return block.negation ? `<div data-seo-negation="true">${html}</div>` : html;
    }
    return `<p class="page-cta"><a class="btn" href="${escapeHtml(block.href)}">${escapeHtml(block.label)}</a></p>`;
  }
  throw new Error(`Unknown block ${block.type}`);
}

export function collectFaqs(page) {
  const faqs = [];
  function walk(blocks) {
    for (const block of blocks) {
      if (block.type === 'faq') faqs.push(...block.items);
      if (block.type === 'negation') walk(block.blocks);
    }
  }
  walk(page.blocks);
  return faqs;
}

/**
 * Price range of MicroGrind's plans (EUR), one offer per plan on sale at its monthly price, from plans.mjs. The free
 * month is not an offer: it needs a card and one of these plans starts after it. Passe Época is no longer sold, so it is not an offer.
 */
export const APP_PRICE_RANGE = {
  low: (Math.min(...PAID_PLANS.map((code) => PLAN_FACTS[code].prices.month)) / 100).toFixed(2),
  high: (Math.max(...PAID_PLANS.map((code) => PLAN_FACTS[code].prices.month)) / 100).toFixed(2),
  count: PAID_PLANS.length,
};

/** What the app does, for search engines and AI answers. Keep in line with the app. */
export const APP_FEATURES = {
  pt: [
    'Mapa da matéria a partir dos teus apontamentos, sebenta, manual ou slides (PDF, Word, texto, fotos)',
    'Capítulos e lista das lições na ordem dos teus resumos',
    'Lições geradas uma a uma ou por capítulo inteiro, pela ordem que quiseres, com os créditos à vista antes de gerar',
    'Tutor IA em cada disciplina, a qualquer hora, que responde a partir dos teus ficheiros e mostra o ficheiro e a página',
    'Lições, flashcards com revisão espaçada, quizzes e respostas escritas avaliadas pela IA',
    'Simulações de exame com tempo contado; com IA, perguntas de desenvolvimento e casos práticos corrigidos',
    'Simulações em PDF, resolvidas em papel e corrigidas a partir de fotos',
    'Pontos fracos: o que mais falhas, com perguntas para o treinares',
    'Podcast de cada capítulo, a duas vozes, com transcrição',
    'Agenda: o estudo encaixado no teu horário, à volta dos testes e trabalhos',
    'Sessões do tamanho que quiseres: escolhes quantos itens queres estudar',
    'Notas em cada disciplina',
    'Faculdade e curso das listas oficiais; materiais partilhados por colegas, por cadeira',
    RANKINGS_ON ? 'Rankings do curso e da faculdade e locais perto da faculdade' : 'Locais perto da faculdade',
    'Grind Score (0 a 100) e sequência de dias',
    'Lembretes de estudo por notificação',
    'Web e telemóvel (PWA)',
  ],
  en: [
    'Subject Map from your notes, course pack, textbook or slides (PDF, Word, text, photos)',
    'Chapters and the list of lessons in the order of your own summaries',
    'Lessons generated one by one or a whole chapter at a time, in any order, with the credits shown before you generate',
    'AI Tutor for each subject, at any hour, answering from your files and showing the file and page',
    'Lessons, flashcards with spaced repetition, quizzes and AI-graded written answers',
    'Mock exams against the clock; with AI, written questions and practical cases are marked',
    'Mock exams as PDF, answered on paper and marked from photos',
    'Weak points: what you miss most, with questions to practise it',
    'A podcast for each chapter, with two voices and a transcript',
    'Agenda: study fitted into your timetable, around your tests and assignments',
    'Sessions of any size: you choose how many items to study',
    'Notes for each subject',
    'Faculty and course from the official lists; materials shared by classmates, by course unit',
    RANKINGS_ON ? 'Course and faculty rankings, and places near your faculty' : 'Places near your faculty',
    'Grind Score (0 to 100) and day streak',
    'Study reminders by notification',
    'Web and phone (PWA)',
  ],
};


export function jsonLd({ locale, path, title, description, faqs, breadcrumbs = [] }) {
  const pageUrl = absolute(path);
  const inLanguage = locale === 'en' ? 'en' : 'pt-PT';
  const graph = [
    {
      '@type': 'Organization',
      '@id': `${ORIGIN}/#org`,
      name: 'MicroGrind',
      url: `${ORIGIN}/`,
      // The square mark, not og.png: until 31 Dec 2026 that image had the old slogan written on it, on every page.
      logo: `${ORIGIN}/apple-touch-icon.png`,
      email: CONTACT_EMAIL,
      // The official profiles, so search engines and AI assistants tie them to the site.
      sameAs: SOCIAL_LINKS.map(([, href]) => href),
    },
    {
      '@type': 'WebSite',
      '@id': `${ORIGIN}/#website`,
      name: 'MicroGrind',
      url: `${ORIGIN}/`,
      inLanguage: 'pt-PT',
      publisher: { '@id': `${ORIGIN}/#org` },
    },
    {
      '@type': ['SoftwareApplication', 'MobileApplication'],
      '@id': `${ORIGIN}/#app`,
      name: 'MicroGrind',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      url: WEB_APP,
      description: DEFINITION[locale === 'en' ? 'en' : 'pt'],
      slogan: SLOGAN[locale === 'en' ? 'en' : 'pt'],
      inLanguage: ['pt-PT', 'en'],
      featureList: APP_FEATURES[locale === 'en' ? 'en' : 'pt'],
      offers: {
        '@type': 'AggregateOffer',
        lowPrice: APP_PRICE_RANGE.low,
        highPrice: APP_PRICE_RANGE.high,
        offerCount: APP_PRICE_RANGE.count,
        priceCurrency: 'EUR',
        url: `${ORIGIN}${locale === 'en' ? pricingPair.en : pricingPair.pt}`,
      },
      publisher: { '@id': `${ORIGIN}/#org` },
    },
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      inLanguage,
      isPartOf: { '@id': `${ORIGIN}/#website` },
      about: { '@id': `${ORIGIN}/#app` },
      publisher: { '@id': `${ORIGIN}/#org` },
    },
  ];
  if (breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumbs`,
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: absolute(crumb.path),
      })),
    });
  }
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      url: pageUrl,
      inLanguage,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Insert the Google tag once, immediately after `<head>`. */
export function withGa4Head(html) {
  if (html.includes('googletagmanager.com/gtag/js')) return html;
  const marker = '<head>';
  const at = html.indexOf(marker);
  if (at < 0) throw new Error('HTML is missing <head>.');
  return `${html.slice(0, at + marker.length)}\n${ga4HeadSnippet()}${html.slice(at + marker.length)}`;
}

export function renderPage(page, { allPages = [], analytics = true } = {}) {
  const lang = page.locale === 'en' ? 'en' : 'pt-PT';
  const otherPath = page.locale === 'en' ? page.ptPath : page.enPath;
  const faqs = collectFaqs(page);
  const ld = jsonLd({
    locale: page.locale,
    path: page.path,
    title: page.title,
    description: page.description,
    faqs,
    breadcrumbs: [
      { name: page.locale === 'en' ? 'Home' : 'Início', path: page.locale === 'en' ? '/en/' : '/' },
      { name: page.kicker, path: page.path },
    ],
  });
  const kind = pageKind(page);
  const h1Attr = page.h1Negation ? ' data-seo-negation="true"' : '';
  const ledeAttr = page.ledeNegation ? ' data-seo-negation="true"' : '';
  const articleClass = page.wide ? 'legal legal-wide' : 'legal';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
${analytics ? ga4HeadSnippet() : ''}<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.description)}">
<link rel="canonical" href="${absolute(page.path)}">
<link rel="alternate" hreflang="pt" href="${absolute(page.ptPath)}">
<link rel="alternate" hreflang="pt-PT" href="${absolute(page.ptPath)}">
<link rel="alternate" hreflang="en" href="${absolute(page.enPath)}">
<link rel="alternate" hreflang="x-default" href="${absolute(page.ptPath)}">
<meta property="og:site_name" content="MicroGrind">
<meta property="og:type" content="website">
<meta property="og:locale" content="${page.locale === 'en' ? 'en_GB' : 'pt_PT'}">
<meta property="og:locale:alternate" content="${page.locale === 'en' ? 'pt_PT' : 'en_GB'}">
<meta property="og:url" content="${absolute(page.path)}">
<meta property="og:title" content="${escapeHtml(page.title)}">
<meta property="og:description" content="${escapeHtml(page.description)}">
${ogImageTags(page.path, page.title, escapeHtml)}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(page.title)}">
<meta name="twitter:description" content="${escapeHtml(page.description)}">
<meta name="twitter:image" content="${ogImageUrl(page.path)}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<meta name="theme-color" content="#07090d">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>document.documentElement.classList.add('js');</script>
${headAssets(['/marketing.css', '/motion.css'])}
</head>
<body class="mg-page mg-page-${kind}">
${renderHeader({ locale: page.locale, otherPath, currentPath: page.path })}
<main id="conteudo" tabindex="-1">
${pageHero(page, { h1Attr, ledeAttr, updated: page.updatedHtml ?? '' })}
<div class="wrap pg-body${kind === 'legal' ? ' is-narrow' : ''}${kind === 'pricing' || kind === 'install' ? ' is-full' : ''}">
${kind === 'legal' || kind === 'pricing' || kind === 'install' ? '' : tocNav(page.locale)}
<article class="${articleClass}">
<div class="legal-inner">
${page.blocks.map((block) => renderBlock(block, page.locale)).join('\n')}
</div>
</article>
</div>
${relatedCards(page, allPages)}
${kind === 'legal' ? '' : closingBand(page.locale)}
</main>
${renderFooter({ locale: page.locale })}
${renderInstallDialog(page.locale)}
${renderCookieBanner(page.locale)}
${pageMotionScript()}
</body>
</html>
`;
}

/** @param {(path: string) => string} lastmodFor date (YYYY-MM-DD) each page last changed (lastmod.mjs). */
export function renderSitemap(lastmodFor) {
  const urls = PAIRS.flatMap((pair) => [
    { loc: pair.pt, pt: pair.pt, en: pair.en },
    { loc: pair.en, pt: pair.pt, en: pair.en },
  ]);
  const body = urls
    .map(
      (url) => `  <url>
    <loc>${absolute(url.loc)}</loc>
    <lastmod>${lastmodFor(url.loc)}</lastmod>
    <xhtml:link rel="alternate" hreflang="pt" href="${absolute(url.pt)}" />
    <xhtml:link rel="alternate" hreflang="pt-PT" href="${absolute(url.pt)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${absolute(url.en)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(url.pt)}" />
  </url>`
    )
    .concat(studySitemapEntries(lastmodFor))
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>
`;
}

/** Old niche URLs. Prepend these to the live _redirects; do not drop the /app rules. */
export const NICHE_REDIRECT_RULES = [
  ['/direito/', '/', 301],
  ['/direito', '/', 301],
  ['/direito/index.html', '/', 301],
  ['/en/law/', '/en/', 301],
  ['/en/law', '/en/', 301],
  ['/en/law/index.html', '/en/', 301],
];

/** Retired one-to-one comparison pages: each goes to the comparison page in its language. */
export const VS_REDIRECT_RULES = RETIRED_VS_SLUGS.flatMap((slug) => [
  [`/${slug}/`, comparePair.pt, 301],
  [`/${slug}`, comparePair.pt, 301],
  [`/en/${slug}/`, comparePair.en, 301],
  [`/en/${slug}`, comparePair.en, 301],
]);

/**
 * The free practice pages (/praticar/, /en/practice/), removed on 12 Dec 2026. Each one goes to the «Como estudar»
 * guide of its subject (its mini-test now lives in that guide), or to the guides hub when there is no guide.
 */
export const RETIRED_PRACTICE = {
  pt: {
    hub: ['/praticar/', '/estudar/'],
    pages: {
      'direito-penal-teoria-do-crime': '/estudar/direito-penal/',
      'direito-constitucional-direitos-fundamentais': '/estudar/direito-constitucional/',
      'direito-civil-teoria-geral': '/estudar/direito-civil/',
      'distribuicao-normal-exercicios-resolvidos': '/estudar/estatistica/',
      'testes-de-hipoteses-exercicios': '/estudar/estatistica/',
      'calculo-limites-e-derivadas': '/estudar/calculo/',
      'microeconomia-perguntas-de-exame': '/estudar/economia/',
      'macroeconomia-perguntas-de-exame': '/estudar/economia/',
      'contabilidade-financeira-exercicios': '/estudar/contabilidade/',
      'flashcards-anatomia': '/estudar/anatomia/',
      'flashcards-fisiologia': '/estudar/anatomia/',
      'flashcards-bioquimica': '/estudar/bioquimica/',
      'flashcards-farmacologia': '/estudar/bioquimica/',
      'psicologia-do-desenvolvimento-perguntas': '/estudar/',
      'biologia-geologia-exame-nacional': '/estudar/biologia-geologia/',
    },
  },
  en: {
    hub: ['/en/practice/', '/en/study/'],
    pages: {
      'normal-distribution-practice-problems': '/en/study/statistics/',
      'hypothesis-testing-practice-problems': '/en/study/statistics/',
      'limits-and-derivatives-practice-problems': '/en/study/calculus/',
      'microeconomics-exam-questions': '/en/study/economics/',
      'macroeconomics-exam-questions': '/en/study/economics/',
      'anatomy-flashcards': '/en/study/anatomy/',
      'physiology-flashcards': '/en/study/anatomy/',
      'biochemistry-flashcards': '/en/study/biochemistry/',
      'pharmacology-flashcards': '/en/study/biochemistry/',
      'developmental-psychology-exam-questions': '/en/study/',
    },
  },
};

/** Each retired page with and without the final slash, then anything else under the hub (index.html, old links). */
export const PRACTICE_REDIRECT_RULES = Object.values(RETIRED_PRACTICE).flatMap(({ hub: [hubPath, hubTarget], pages }) => [
  ...Object.entries(pages).flatMap(([slug, target]) => [
    [`${hubPath}${slug}/`, target, 301],
    [`${hubPath}${slug}`, target, 301],
  ]),
  [hubPath, hubTarget, 301],
  [hubPath.replace(/\/$/, ''), hubTarget, 301],
  [`${hubPath}*`, hubTarget, 301],
]);

export function renderRedirects() {
  return `# Retired pages. Prepend these rules to the site _redirects.
# Do not replace the /app rules with this file alone.
${[...NICHE_REDIRECT_RULES, ...VS_REDIRECT_RULES, ...PRACTICE_REDIRECT_RULES].map(([source, destination, code]) => `${source} ${destination} ${code}`).join('\n')}
`;
}

/**
 * site-static/_headers. assemble-pages-site.mjs merges these rules into the web app's _headers.
 * - Keeps the web app's Referrer-Policy on /app/auth/confirm* (check-site-static.mjs needs it).
 * - noindex on the web app (/app/*: login, plans and private screens, ~80 routes with no title) and
 *   on the pages.dev copies of the site (production alias, previews and per-deploy URLs).
 * - A year of immutable cache for files whose URL carries a content hash (assets.mjs, ?v=...).
 */
export const IMMUTABLE_PATHS = ['/mg.css', '/mg.js', '/mg-attr.js', '/marketing.css', '/motion.css', '/practice.css', '/practice.js', '/fonts/*'];

export function renderHeaders() {
  const immutable = IMMUTABLE_PATHS.map((path) => `${path}\n  Cache-Control: public, max-age=31536000, immutable`).join('\n\n');
  return `# Generated by marketing/build-seo-site.mjs (renderHeaders in render.mjs). Cloudflare Pages only.
# assemble-pages-site.mjs merges these rules into the web app's _headers.
# /app/auth/confirm* covers the exported route and confirm.html, including the token query.
/app/auth/confirm*
  Referrer-Policy: no-referrer

# The web app is for signed-in students: keep it out of search results.
/app/*
  X-Robots-Tag: noindex

# Copies of the site on pages.dev (production alias, branch previews, per-deploy URLs).
https://:project.pages.dev/*
  X-Robots-Tag: noindex

https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex

# Versioned URLs (?v=<content hash>, see assets.mjs): safe to cache for a year.
${immutable}
`;
}

export function renderRobots() {
  return `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`;
}
