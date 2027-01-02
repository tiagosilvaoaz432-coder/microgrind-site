import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { GA4_MEASUREMENT_ID_PRODUCTION, ga4MeasurementId } from '../lib/ga4.mjs';
import { DEFINITION, HOME, MIND_MAP_FAQ, PAIRS, SLOGAN, pages } from './content.mjs';
import { WHOLE_SUBJECT_FAQ } from './whole-subject.mjs';
import { COMPARE_COLUMNS, RETIRED_VS_SLUGS, comparePages, comparePair } from './compare.mjs';
import { buildSeoSite } from './build-seo-site.mjs';
import { APP_FEATURES, NICHE_REDIRECT_RULES, RETIRED_PRACTICE, VS_REDIRECT_RULES, escapeHtml, renderRedirects, withGa4Head } from './render.mjs';
import { collidingAppFiles } from '../scripts/check-site-static.mjs';
import {
  AE_TRIAL_CREDITS,
  EXAM_SIMULATIONS,
  FREE_FIRST_INDEX_CHARACTERS,
  MAP_CREDITS_PER_1000_CHARACTERS,
  MAP_INDEX_CREDITS_PER_1000_CHARACTERS,
  PERIOD_MONTHS,
  PLAN_CREDITS,
  PODCAST_MINUTES,
  PRICES_2027,
  RANKINGS_ON,
  STREAK_DAY_MINUTES,
  TUTOR_CREDITS_PER_MESSAGE,
} from '../lib/app-limits.mjs';
import { FEATURE_ANCHORS } from './anchors.mjs';
import { FEATURE_PAIRS } from './feature-pages.mjs';
import {
  BEST_VALUE_PLAN,
  DEFAULT_PERIOD,
  PAID_PLANS,
  PERIODS,
  PLAN_COPY,
  PLAN_FACTS,
  PLAN_ORDER,
  bestValuePeriod,
  cheapestBilled,
  cheapestMonthlyCents,
  cheapestOffer,
  creditsPerMapPage,
  euros,
  freeIndexPages,
  indexCreditsPerMapPage,
  mapIndexPages,
  mapPages,
  monthlyEquivalentCents,
  periodSavingsPercent,
  planCard,
  planMapIndexPages,
  planMapPages,
  planMapPagesText,
  pricingPair,
  savingsPercent,
  tutorCreditsText,
  tutorMessages,
} from './plans.mjs';
import { REGISTER_URL } from './content.mjs';
import { AE_FAQ } from './partners.mjs';
import { studyPath } from './study-page.mjs';
import { generalGuides } from './study/general.mjs';
import { STUDY_HUB, studyGuides } from './study/index.mjs';
import { ASSET_VERSION, COOKIES } from './chrome.mjs';
import { assetUrl } from './assets.mjs';
import { bundleMgAttr } from './bundle-mg-attr.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const siteStatic = join(here, '..', 'site-static');
const out = mkdtempSync(join(tmpdir(), 'mg-seo-'));

/**
 * Offers no longer sold: the prices before 2026 and Passe Época sales copy, then the 2026 catalog (sold until
 * 17/12/2026; its quarterly period is gone). 24,99 € left the list: it is Ultra's 2027 semester price per month.
 * Checked on every page, home included.
 */
const RETIRED_OFFER = [
  '47,90',
  '€47.90',
  '95,90',
  '€95.90',
  '239,90',
  '€239.90',
  'comprar o passe',
  'buy the pass',
  'faturado anualmente',
  'billed annually',
  '47,88',
  '€47.88',
  '95,88',
  '€95.88',
  '239,88',
  '€239.88',
  '23,97',
  '€23.97',
  'Trimestral',
  'Quarterly',
];

const DEFERRED = [
  ...RETIRED_OFFER,
  'excerto exato',
  'excerto exacto',
  'exact passage',
  'exact excerpt',
  'verificada contra',
  'verificadas contra',
  'verificado contra',
  'checked against',
  'validado',
  'validated',
  'domínio conceito',
  'concept-by-concept',
  'lei temporária forte',
  'regime mais favorável a rever',
  'não inventa',
  'does not invent',
  'invent things',
  'outside info',
  'conhecimento geral',
  'general knowledge',
  'saúde',
  'health degree',
  'medical school',
];

function read(rel) {
  return readFileSync(join(out, rel), 'utf8');
}

/** The homepage <section> with this id, nested sections (the map's chapters) included. */
function homeSection(html, id) {
  const at = html.indexOf(`id="${id}"`);
  assert.ok(at > 0, `section #${id}`);
  const start = html.lastIndexOf('<section', at);
  const tags = /<section\b|<\/section>/g;
  tags.lastIndex = start;
  let depth = 0;
  for (let m = tags.exec(html); m; m = tags.exec(html)) {
    depth += m[0] === '</section>' ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index);
  }
  assert.fail(`section #${id} is not closed`);
}

function jsonLd(html) {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'missing JSON-LD');
  return JSON.parse(match[1]);
}

function stripSeoNegation(html) {
  let outHtml = '';
  const re = /<([a-zA-Z0-9]+)([^>]*)>|<\/([a-zA-Z0-9]+)>/g;
  let last = 0;
  let skipping = false;
  let skipTag = '';
  let depth = 0;
  for (const match of html.matchAll(re)) {
    if (!skipping) outHtml += html.slice(last, match.index);
    last = match.index + match[0].length;
    if (match[1]) {
      const tag = match[1].toLowerCase();
      const attrs = match[2] ?? '';
      const selfClosing = /\/\s*$/.test(attrs);
      if (skipping) {
        if (!selfClosing && tag === skipTag) depth += 1;
      } else if (!selfClosing && attrs.includes('data-seo-negation="true"')) {
        skipping = true;
        skipTag = tag;
        depth = 1;
      }
    } else if (match[3] && skipping && match[3].toLowerCase() === skipTag) {
      depth -= 1;
      if (depth === 0) skipping = false;
    }
  }
  if (!skipping) outHtml += html.slice(last);
  return outHtml;
}

function body(html) {
  const start = html.indexOf('<body');
  const end = html.indexOf('</body>');
  return html.slice(start, end);
}

try {
  buildSeoSite(out);

  const colliding = await collidingAppFiles(out);
  assert.deepEqual(colliding, [], 'SEO output must not put files under app/');

  const expected = new Map([
    ['index.html', '/'],
    ['en/index.html', '/en/'],
    ['mapa-da-materia/index.html', '/mapa-da-materia/'],
    ['estudar-sebenta/index.html', '/estudar-sebenta/'],
    ['sobre/index.html', '/sobre/'],
    ['comparar/index.html', '/comparar/'],
    ['en/compare/index.html', '/en/compare/'],
    ['en/subject-map/index.html', '/en/subject-map/'],
    ['en/study-from-pdf/index.html', '/en/study-from-pdf/'],
    ['en/about/index.html', '/en/about/'],
    ['instalar/index.html', '/instalar/'],
    ['en/install/index.html', '/en/install/'],
    ...FEATURE_PAIRS.flatMap(({ pt, en }) => [pt, en].map((path) => [`${path.slice(1)}index.html`, path])),
  ]);

  const measurementId = ga4MeasurementId();
  assert.equal(GA4_MEASUREMENT_ID_PRODUCTION, 'G-MXG7DRQWRG');
  assert.equal(ga4MeasurementId({}), 'G-MXG7DRQWRG');
  assert.equal(ga4MeasurementId({ GA_MEASUREMENT_ID: '  G-PREVIEW1  ' }), 'G-PREVIEW1');
  assert.throws(() => ga4MeasurementId({ EXPO_PUBLIC_GA_MEASUREMENT_ID: 'UA-123' }), /G-XXXXXXXX/);
  const taggedTwice = withGa4Head(withGa4Head('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body></body></html>'));
  assert.equal((taggedTwice.match(/googletagmanager\.com\/gtag\/js/g) ?? []).length, 1);
  assert.ok(taggedTwice.indexOf('googletagmanager.com/gtag/js') < taggedTwice.indexOf('</head>'));

  for (const [rel, path] of expected) {
    const html = read(rel);
    const canonical = `https://microgrind.app${path === '/' ? '/' : path}`;
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const metaDescription = html.match(/<meta name="description" content="(.*?)"/)[1];
    assert.ok(title.length <= 85, `${rel} title is ${title.length} chars`);
    assert.ok(metaDescription.length <= 160, `${rel} description is ${metaDescription.length} chars`);
    const headEnd = html.indexOf('</head>');
    const loaderAt = html.indexOf(`https://www.googletagmanager.com/gtag/js?id=${measurementId}`);
    assert.ok(loaderAt > html.indexOf('<head') && loaderAt < headEnd, `${rel} loads gtag in head`);
    assert.equal((html.match(/googletagmanager\.com\/gtag\/js/g) ?? []).length, 1, `${rel} loads gtag once`);
    assert.match(html, new RegExp(`function gtag\\(\\)\\{dataLayer\\.push\\(arguments\\);\\}`));
    assert.match(html, new RegExp(`gtag\\('config', '${measurementId}'\\)`));
    assert.match(html, new RegExp(`rel="canonical" href="${canonical.replaceAll('/', '\\/')}"`));
    assert.match(html, /hreflang="pt-PT"/);
    assert.match(html, /hreflang="en"/);
    assert.match(html, /hreflang="x-default"/);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, rel);
    assert.match(html, /<main\b/);
    const graph = jsonLd(html)['@graph'];
    const types = graph.flatMap((node) => (Array.isArray(node['@type']) ? node['@type'] : [node['@type']]));
    assert.ok(types.includes('Organization'), rel);
    assert.ok(types.includes('SoftwareApplication'), rel);
    assert.ok(types.includes('MobileApplication'), rel);
    assert.ok(types.includes('FAQPage'), rel);
    assert.deepEqual(graph.filter((node) => node.sameAs).map((node) => node['@type']), ['Organization'], `${rel} only the organisation has profiles`);
    assert.deepEqual(graph.find((node) => node.sameAs).sameAs, ['https://www.instagram.com/microgrind.app/', 'https://www.tiktok.com/@microgrind.app'], `${rel} official profiles`);
    const app = graph.find((node) => (Array.isArray(node['@type']) ? node['@type'] : [node['@type']]).includes('SoftwareApplication'));
    assert.equal(app.offers['@type'], 'AggregateOffer', `${rel} app offers`);
    assert.equal(app.offers.lowPrice, '5.99', `${rel} cheapest monthly plan: the free month needs a card and is not an offer`);
    assert.equal(app.offers.highPrice, '29.99', `${rel} dearest monthly plan (Ultra, 2027 prices)`);
    assert.equal(app.offers.offerCount, 3, `${rel} Plus, Pro and Ultra: Passe Época is no longer sold`);
    assert.equal(app.offers.priceCurrency, 'EUR', rel);
    assert.doesNotMatch(JSON.stringify(app.featureList), /5 a 25|5–25|Battles entre|between students|streaks|Mini-li/, `${rel} feature list matches the app`);
    assert.ok(app.featureList.length >= 8, rel);
    assert.ok(app.featureList.some((f) => /Tutor/.test(f)), rel);
    if (path !== '/' && path !== '/en/') {
      const crumbs = graph.find((node) => node['@type'] === 'BreadcrumbList');
      assert.ok(crumbs && crumbs.itemListElement.at(-1).item === canonical, `${rel} breadcrumbs`);
    }
    assert.match(app.description, /Subject Map|mapa da matéria/);
    assert.match(app.description, /qualquer curso|any course/);
    assert.equal(app.audience, undefined, `${rel} must not set a law-only audience`);
    assert.equal(app.slogan, SLOGAN[path.startsWith('/en') ? 'en' : 'pt'], `${rel} slogan`);
    assert.match(app.description, /tutor/i, `${rel} the description of the app names the tutor`);
    assert.match(app.description, /simulações de exame|mock exams/, `${rel} the description of the app names the mock exams`);
    const visible = stripSeoNegation(body(html));
    assert.doesNotMatch(visible, /mapa mental|mind map/i, `${rel} uses the phrase outside a rejection block`);
    const footerStart = html.indexOf('<footer');
    const footerEnd = html.indexOf('</footer>');
    assert.ok(footerStart > 0 && footerEnd > footerStart, `${rel} footer`);
    const footer = html.slice(footerStart, footerEnd);
    assert.doesNotMatch(footer, /\bDireito\b/, `${rel} footer names Direito`);
    assert.doesNotMatch(footer, /\bLaw\b/, `${rel} footer names Law`);
    assert.doesNotMatch(footer, /\b(Gestão|Engenharia|Management|Engineering)\b/, `${rel} footer names a course example`);
    assert.doesNotMatch(footer, /\/vs-/, `${rel} footer links a retired vs page`);
    if (path.startsWith('/en')) {
      assert.match(footer, /From short-cycle courses to doctorates, whatever you study\./);
      assert.doesNotMatch(footer, /primary to higher|primary school/i, `${rel} footer still names primary school`);
      assert.match(footer, /aria-label="Comparisons"/);
      assert.match(footer, /href="\/en\/compare\/"/);
      assert.doesNotMatch(footer, /href="\/en\/law\/?"/);
    } else {
      assert.match(footer, /Do CTeSP ao doutoramento, em qualquer curso\./);
      assert.doesNotMatch(footer, /ensino básico|secundário/, `${rel} footer still names ensino básico or secundário`);
      assert.match(footer, /aria-label="Comparações"/);
      assert.match(footer, /href="\/comparar\/"/);
      assert.doesNotMatch(footer, /href="\/direito\/?"/);
    }
  }

  const homePt = read('index.html');
  const homeEn = read('en/index.html');
  assert.match(homePt, /lang="pt-PT"/);
  assert.match(homeEn, /lang="en"/);
  assert.ok(homePt.includes(DEFINITION.pt));
  assert.ok(homeEn.includes(DEFINITION.en));
  assert.ok(homePt.includes(MIND_MAP_FAQ.pt.q));
  assert.ok(homePt.includes(MIND_MAP_FAQ.pt.a));
  assert.ok(homeEn.includes(MIND_MAP_FAQ.en.q));
  assert.ok(homeEn.includes(MIND_MAP_FAQ.en.a));
  assert.match(homePt, /Estuda a cadeira inteira,<\/span> <span[^>]*>do primeiro dia ao dia de exame\.<\/span><\/h1>/);
  assert.match(homeEn, /Study the whole subject,<\/span> <span[^>]*>from day one to exam day\.<\/span><\/h1>/);
  assert.doesNotMatch(homePt, /A IA não inventa/);
  assert.doesNotMatch(homeEn, /Does the AI invent/);
  assert.doesNotMatch(homePt, /Estar correto não chega/);
  assert.doesNotMatch(homeEn, /Being correct is not enough/);
  assert.doesNotMatch(homePt, /E se a minha sebenta tiver erros/);
  assert.doesNotMatch(homeEn, /What if my notes have mistakes/);
  assert.match(homePt, /href="\/mapa-da-materia\/"/);
  assert.match(homePt, /href="\/sobre\/"/);
  assert.match(homeEn, /href="\/en\/subject-map\/"/);
  assert.match(homeEn, /href="\/en\/about\/"/);
  assert.doesNotMatch(homePt, /href="\/direito\/?"/);
  assert.doesNotMatch(homeEn, /href="\/en\/law\/?"/);
  assert.match(homePt, /href="\/comparar\/"/);
  assert.match(homeEn, /href="\/en\/compare\/"/);
  assert.doesNotMatch(`${homePt}${homeEn}`, /href="[^"]*\/vs-/);
  assert.match(homeEn, /<strong class="ink-mark">Subject Map<\/strong>/);
  assert.match(homePt, /Serve para qualquer curso/);
  assert.doesNotMatch(homePt, /estudantes de Direito/);
  assert.match(homePt, /mapa da matéria/);
  assert.doesNotMatch(homePt, /5 a 25 minutos|entre 5 e 25|escolhes a duração/);
  assert.match(homePt, /já trabalhaste/);
  assert.match(homePt, /Que ficheiros posso carregar\?/);
  assert.match(homePt, new RegExp(HOME.pt.description.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(homeEn, /study app/i);
  assert.match(homeEn, /Subject Map/);
  assert.match(homeEn, /Built for any course/);
  assert.doesNotMatch(homeEn, /5–25 minute|between 5 and 25|choose its duration/);
  assert.doesNotMatch(homeEn, /law students/);
  assert.match(homeEn, /The lessons take you to the end of the material/);
  assert.match(homeEn, /What can I upload\?/);
  assert.match(homeEn, new RegExp(HOME.en.description.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  // Higher education, like the app's onboarding (faculty, course, cadeiras; no ensino básico or secundário since 9 Dec 2026).
  assert.match(homePt, /Para quem está no ensino superior — CTeSP, licenciatura, mestrado ou doutoramento —, em qualquer curso\./);
  assert.match(homePt, /Para qualquer curso do ensino superior: CTeSP, licenciatura, mestrado ou doutoramento\./);
  assert.doesNotMatch(homePt, /ensino básico|básico ao superior|secundário ou superior/);
  assert.match(homePt, /Apontamentos, manual, sebenta ou slides das tuas cadeiras/);
  assert.match(homePt, /para veres como os temas se ligam/);
  assert.match(homePt, /Ao iniciares uma sessão, escolhes quantos itens queres estudar: 5, 10, 20 ou os que quiseres/);
  assert.match(homePt, /estrutura da disciplina, tópico a tópico/);
  assert.match(homePt, /muitas disciplinas/);
  for (const html of [homePt, homeEn]) {
    assert.match(html, /<link rel="stylesheet" href="\/mg\.css\?v=[^"]+">/);
    assert.match(html, /<script src="\/mg\.js\?v=[^"]+" defer><\/script>/);
    assert.doesNotMatch(html, /\/_astro\//, 'homepage must not depend on the old Astro build');
  }
  assert.doesNotMatch(homePt, /na universidade/);
  assert.doesNotMatch(homePt, /apontamentos da cadeira/);
  assert.doesNotMatch(homePt, /estrutura da cadeira/);
  assert.doesNotMatch(homePt, /Escolhes 5, 10, 15 ou 25 minutos/);
  assert.doesNotMatch(homePt, /A partir dele escolhes/);
  assert.match(homeEn, /For students in higher education, from short-cycle courses to doctorates, whatever you study\./);
  assert.match(homeEn, /For any course in higher education, from bachelor’s to doctorate\./);
  assert.doesNotMatch(homeEn, /primary school|primary, secondary/);
  assert.match(homeEn, /Upload your material/);
  assert.match(homeEn, /See your Subject Map/);
  assert.match(homeEn, /Study right up to the exam/);
  assert.match(homeEn, /When you start a session, you choose how many items to study: 5, 10, 20 or your own number/);
  assert.match(homeEn, /several subjects to study/);
  assert.doesNotMatch(homeEn, /For university students/);
  assert.doesNotMatch(homeEn, /any degree/i);
  assert.doesNotMatch(homeEn, /You choose 5, 10, 15 or 25 minutes/);

  // Simplified homepage (12 Dec 2026): «Como funciona» is three lines in the map section, with no demo of its own.
  for (const [html, howId] of [[homePt, 'como-funciona'], [homeEn, 'how-it-works']]) {
    const steps = html.match(new RegExp(`<ol class="mg-howline" id="${howId}"[\\s\\S]*?</ol>`));
    assert.ok(steps, `${howId} steps`);
    assert.equal((steps[0].match(/<h3>/g) ?? []).length, 3, `${howId} has three steps`);
    assert.ok(homeSection(html, html === homePt ? 'mapa' : 'subject-map').includes(steps[0]), 'the steps sit in the map section');
    assert.doesNotMatch(html, /data-step-demo|data-session|role="radiogroup"|data-scene|data-marquee|class="mg-principle|class="who"|data-battle/, 'removed demos stay out');
    assert.match(html, /data-dv-clock data-total="10">0\/10</);
    // Formats the app accepts: no PowerPoint, so slides are named as PDF.
    assert.doesNotMatch(html, /<li[^>]*>Slides<\/li>/);
    // «Também na app»: one grid of six cards, one sentence each (the faculty cards included; rankings only with RANKINGS_ON).
    assert.match(html, /class="mg-extras"/);
    assert.equal((html.match(/class="mx-card /g) ?? []).length, 6);
    const extras = homeSection(html, html === homePt ? 'mais-funcionalidades' : 'more-features');
    assert.equal((extras.match(/class="mx-card /g) ?? []).length, 6);
    for (const p of extras.match(/<p class="pg-note">[^<]*<\/p>/g)) assert.equal((p.match(/\. |\.<\/p>/g) ?? []).length, 1, `one sentence: ${p}`);
  }
  assert.match(homePt, /Slides em PDF/);
  assert.match(homeEn, /Slides as PDF/);
  for (const [html, id, h3s] of [
    [homePt, 'mais-funcionalidades', ['Materiais da tua faculdade', RANKINGS_ON ? 'Rankings do curso e da faculdade' : 'Pontos fracos', 'Respostas escritas', 'Corrigir em papel', 'Notas', 'Só as lições que queres']],
    [homeEn, 'more-features', ['Your faculty’s materials', RANKINGS_ON ? 'Course and faculty rankings' : 'Weak points', 'Written answers', 'Mark my paper', 'Notes', 'Only the lessons you want']],
  ]) {
    assert.deepEqual([...homeSection(html, id).matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]), h3s.map(escapeHtml), `${id} cards`);
  }
  // The Agenda replaced the test plan for new students, and the study language was only chosen there.
  assert.doesNotMatch(homePt, /Plano de teste|plano de teste|Idioma de estudo/);
  assert.doesNotMatch(homeEn, /Test plan|test plan|Study language/);
  // Seven blocks in story order, without section numbers: the map (with how it works), the study modes, the Agenda,
  // also in the app, progress, who it is for with the call to action, then the FAQ.
  for (const [html, ids] of [
    [homePt, ['mapa', 'como-funciona', 'funcionalidades', 'agenda', 'mais-funcionalidades', 'progresso', 'para-quem', 'faq']],
    [homeEn, ['subject-map', 'how-it-works', 'features', 'agenda', 'more-features', 'progress', 'who-it-is-for', 'faq']],
  ]) {
    assert.doesNotMatch(html, /mg-kicker-n/, 'no section numbers');
    const order = ids.map((id) => html.indexOf(`id="${id}"`));
    assert.ok(order.every((at) => at > 0), 'every block is on the page');
    assert.deepEqual([...order].sort((a, b) => a - b), order, 'blocks in story order');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    assert.equal((main.match(/<section class="mg-(hero|section|cta)\b/g) ?? []).length, 8, 'hero, six blocks and the call to action');
  }

  // Subject Map: since MicroGrind PR #322 every ready lesson and checkpoint opens in any order. The next one is only
  // a suggestion. A chapter not generated yet waits for the student to ask for one lesson or for all of it.
  for (const [html, open, outlined, generate] of [
    [homePt, 'Disponível · podes fazê-la já, pela ordem que quiseres.', 'Por gerar · pedes uma lição ou o capítulo inteiro, e vês antes os créditos.', 'Gerar capítulo inteiro'],
    [homeEn, 'Available · take it now, in any order.', 'Not generated yet · ask for one lesson or the whole chapter, and see the credits first.', 'Generate whole chapter'],
  ]) {
    assert.doesNotMatch(html, /termina a lição anterior|lições deste capítulo primeiro|finish the lesson before this one|every lesson in this chapter first/i);
    const explorer = homeSection(html, html === homePt ? 'mapa' : 'subject-map');
    const states = [...explorer.matchAll(/data-state="([a-z]+)"/g)].map((m) => m[1]);
    assert.ok(states.includes('open') && states.includes('current') && states.includes('done') && states.includes('locked'), 'map demo states');
    assert.equal(states.filter((st) => st === 'current').length, 3, 'one suggested lesson per demo subject');
    assert.ok(explorer.includes(`data-status="${escapeHtml(open)}"`), open);
    assert.ok(explorer.includes(`data-status="${escapeHtml(outlined)}"`), outlined);
    assert.equal((explorer.match(new RegExp(`<span class="lp-pill lp-gen">${escapeHtml(generate)}</span>`, 'g')) ?? []).length, 3, generate);
    assert.ok(explorer.includes('class="lp-chapter is-outlined"'), 'a chapter waits to be generated');
    // A locked node is only ever in a chapter that is not generated yet.
    for (const chapter of explorer.split('<section class="lp-chapter').slice(1)) {
      if (chapter.startsWith(' is-outlined')) assert.doesNotMatch(chapter, /class="lp-node is-(open|current|done)/);
      else assert.doesNotMatch(chapter, /class="lp-node is-locked/);
    }
    assert.doesNotMatch(html.slice(html.indexOf('data-hero-device'), html.indexOf('</section>', html.indexOf('data-hero-device'))), /lp-node is-locked/);
  }

  // Study modes: six tabs, the chapter podcast second, each with its own link.
  for (const [html, locale, labels] of [
    [homePt, 'pt', ['Lições', 'Podcast', 'Flashcards', 'Quizzes', 'Simulação de exame', 'Tutor IA']],
    [homeEn, 'en', ['Lessons', 'Podcast', 'Flashcards', 'Quizzes', 'Mock exams', 'AI Tutor']],
  ]) {
    const studio = homeSection(html, locale === 'pt' ? 'funcionalidades' : 'features');
    assert.deepEqual([...studio.matchAll(/<span class="st-tab-text"><b>([^<]+)<\/b>/g)].map((m) => m[1]), labels);
    assert.match(studio, /<span class="st-anchor" id="podcast"><\/span>/);
    assert.match(studio, /data-anchor="podcast"/);
    const podcast = studio.slice(studio.indexOf('data-podcast'), studio.indexOf('</ol>', studio.indexOf('data-podcast')));
    assert.equal((podcast.match(/class="st-pod-line /g) ?? []).length, 5, 'podcast transcript');
    assert.match(podcast, /data-pod-play/);
    assert.match(podcast, /data-pod-speed aria-label="(Velocidade|Speed) 1×"/);
    assert.match(studio, locale === 'pt' ? /Criado uma vez por capítulo, a partir das tuas lições/ : /Made once per chapter, from your lessons/);
    assert.match(studio, locale === 'pt' ? /<p class="st-paper">[\s\S]*?Descarrega o PDF, resolve à mão e fotografa as folhas/ : /<p class="st-paper">[\s\S]*?Download the PDF, answer by hand and photograph your sheets/);
  }
  assert.match(homePt, /Do teu material saem lições, podcasts, flashcards, quizzes e simulações de exame\./);
  assert.match(homeEn, /Your material becomes lessons, podcasts, flashcards, quizzes and mock exams\./);

  // Agenda: the study calendar, a tab of the app since 9 Dec 2026.
  for (const [html, h2, today] of [
    [
      homePt,
      'O estudo encaixa no teu horário.',
      ['Hoje', '1 de 3 sessões feitas · 50 min planeados', 'Reorganizámos 1 sessão perdida.', 'Começar', 'Reorganizada'],
    ],
    [
      homeEn,
      'Study that fits your timetable.',
      ['Today', '1 of 3 sessions done · 50 min planned', 'We rescheduled 1 missed session.', 'Start', 'Rescheduled'],
    ],
  ]) {
    const agenda = homeSection(html, 'agenda');
    assert.ok(agenda.includes(`>${escapeHtml(h2)}</h2>`), h2);
    assert.doesNotMatch(agenda, /ag-points/, 'the Agenda is one sentence and the example');
    assert.equal((agenda.match(/<p class="mg-lede"/g) ?? []).length, 1);
    for (const text of today) assert.ok(agenda.includes(escapeHtml(text)), text);
    assert.match(agenda, /<figure class="ag-today mg-glass"[^>]*aria-label="[^"]+"/);
    assert.ok(agenda.includes(html === homePt ? 'Demo ilustrativa' : 'Illustrative demo'), 'the Agenda example is labelled as a demo');
    assert.doesNotMatch(agenda, /<button/, 'the Agenda example has no buttons that do nothing');
    assert.equal((agenda.match(/class="ag-row /g) ?? []).length, 5);
  }
  assert.match(homePt, /a Agenda reparte a matéria pelos dias que faltam, à volta das tuas aulas, e reorganiza-se quando falhas uma sessão\./);
  assert.match(homeEn, /the Agenda spreads the material over the days left, around your classes, and re-plans when you miss a session\./);

  // FAQ: the code a new account is asked for, and the Agenda instead of the test plan.
  for (const [html, faq] of [[homePt, AE_FAQ.pt], [homeEn, AE_FAQ.en]]) {
    const items = jsonLd(html)['@graph'].find((node) => node['@type'] === 'FAQPage').mainEntity;
    const ae = items.find((item) => item.name === faq.q);
    assert.ok(ae, 'AE question in the FAQ');
    assert.equal(ae.acceptedAnswer.text, faq.a);
    assert.equal(items.length, 5, 'home FAQ items');
    assert.ok(html.includes(`<summary>${escapeHtml(faq.q)}</summary>`), 'AE question on the page');
  }
  assert.match(AE_FAQ.pt.a, /mês grátis com 2\u202f500 créditos de IA/);
  // Influencers have codes too, so nothing on the page is only for who has a student association.
  for (const html of [homePt, homeEn]) assert.doesNotMatch(html, /código da tua (?:AE|associação)|student association’s code/);
  assert.match(AE_FAQ.pt.a, /associação de estudantes ou por um criador de conteúdos/);
  assert.match(AE_FAQ.en.a, /student association or by a content creator/);
  assert.match(AE_FAQ.pt.a, /«Não tenho código» e o mês grátis é igual, com 1\u202f000 créditos de IA\.$/);
  assert.match(AE_FAQ.en.a, /free month with 2,500 AI credits/);
  // The free month asks for a card: the site says so everywhere it offers it, and when and how the student pays or cancels.
  assert.match(AE_FAQ.pt.a, /registas um cartão\. Nesse dia não pagas nada: a primeira cobrança é no fim dos 30 dias/);
  assert.match(AE_FAQ.pt.a, /se cancelares antes, em Planos da app, não pagas nada, mas ficas logo sem os créditos\./);
  assert.doesNotMatch(AE_FAQ.pt.a, /sem cartão|uma vez/);
  assert.match(AE_FAQ.en.a, /add a card\. You pay nothing that day: the first charge is at the end of the 30 days/);
  assert.match(AE_FAQ.en.a, /if you cancel before then, on Plans in the app, you pay nothing, but you can no longer use the credits\./);
  assert.doesNotMatch(AE_FAQ.en.a, /no card|once/);
  assert.match(AE_FAQ.en.a, /the free month is the same, with 1,000 AI credits\.$/);
  assert.match(homePt, /a Agenda encaixa o estudo de todas no teu horário e reparte a matéria pelos dias que faltam até cada teste\./);
  assert.match(homeEn, /the Agenda fits them all around your timetable and spreads the material over the days left before each test\./);

  // Progress: a day counts for the streak with 5 minutes of study, like the server since 5 Dec 2026.
  assert.equal(STREAK_DAY_MINUTES, 5);
  assert.ok(homePt.includes(`A sequência conta os dias seguidos com pelo menos ${STREAK_DAY_MINUTES} minutos de estudo.`));
  assert.ok(homeEn.includes(`Your streak counts days in a row with at least ${STREAK_DAY_MINUTES} minutes of study.`));
  // Chapter podcast lengths, from lib/app-limits.mjs (PODCAST_LENGTHS in the app, check-app-parity.mjs).
  assert.ok(homePt.includes(`Curto · cerca de ${PODCAST_MINUTES.short} minutos`));
  assert.ok(homeEn.includes(`Short · about ${PODCAST_MINUTES.short} minutes`));
  assert.ok(read('mapa-da-materia/index.html').includes(`um podcast curto, de cerca de ${PODCAST_MINUTES.short} minutos, ou completo, de cerca de ${PODCAST_MINUTES.long}`));
  assert.ok(read('en/subject-map/index.html').includes(`short (about ${PODCAST_MINUTES.short} minutes) or full (about ${PODCAST_MINUTES.long})`));
  // Names as the app shows them in Portuguese.
  assert.match(homePt, />Sequência</);
  // ATV-07 (app audit; D42, D52): the app's battles switch is off, so the product copy promises no
  // battles: not the home pages, not the plans pages, not the feature list every page carries in its
  // structured data. When the owner turns battles on, the app's welcome promises them first (D52).
  for (const rel of ['index.html', 'en/index.html', 'planos/index.html', 'en/pricing/index.html']) {
    assert.doesNotMatch(read(rel), /batalh|battle/i, `${rel} promises no battles while the app's switch is off`);
  }
  for (const [locale, features] of Object.entries(APP_FEATURES)) {
    assert.doesNotMatch(features.join('\n'), /batalh|battle/i, `${locale} feature list: no battles while the switch is off`);
  }
  assert.match(homePt, />Focado</);
  assert.doesNotMatch(homePt, /Battles|[a-z ]battle[ !.]|>Streak<|Locked In|Mini-lição/);
  // Price: Free to start, paid from Plus on yearly billing.
  assert.doesNotMatch(`${homePt}${homeEn}`, /Tudo por 4 €|4 € por mês|All for €4|€4 a month/);
  assert.match(homePt, /Os planos pagos começam em 4,59\u00a0€\/mês/);
  assert.match(homeEn, /Paid plans start at €4\.59\/month/);

  assert.equal(existsSync(join(out, 'direito', 'index.html')), false);
  assert.equal(existsSync(join(out, 'en', 'law', 'index.html')), false);

  const subject = read('en/subject-map/index.html');
  assert.match(subject, /Subject Map vs mind map/);
  assert.match(subject, /syllabus/);
  assert.match(subject, /<table>/);
  assert.match(subject, /What is a mind map\?/);

  // The page the ads open: the first button of the hero opens the app, and what the free month asks is said under it.
  for (const [rel, primary, asks] of [
    ['mapa-da-materia/index.html', 'Começar com a minha sebenta', /Crias conta sem cartão\. Para usar a IA, começas o mês grátis, com 1\u202f000 créditos: escolhes um plano, registas um cartão/],
    ['en/subject-map/index.html', 'Start with my notes', /Create an account without a card\. To use the AI, start the free month, with 1,000 credits: you choose a plan, add a card/],
  ]) {
    const hero = read(rel).match(/<header class="ph[\s\S]*?<\/header>/)[0];
    const firstAction = hero.match(/<div class="hero-actions"[^>]*><(?:a|button)[\s\S]*?<\/(?:a|button)>/)[0];
    assert.match(firstAction, /<a class="btn" href="https:\/\/microgrind\.app\/app\/"/, rel);
    assert.ok(firstAction.includes(primary), rel);
    assert.doesNotMatch(hero, /js-install/, rel);
    assert.match(hero, asks, rel);
  }
  assert.match(read('sobre/index.html').match(/<header class="ph[\s\S]*?<\/header>/)[0], /js-install/, 'the other pages keep their button');

  // Home: the first button comes right after the heading, before the text (the cookie banner covered it under the text).
  for (const html of [homePt, homeEn]) {
    const copy = html.slice(html.indexOf('<div class="mg-hero-copy">'), html.indexOf('<div class="mg-hero-visual"'));
    assert.match(copy, /<\/h1>\s*<div class="hero-actions"[^>]*>\s*<a class="btn btn-lg btn-shine" href="https:\/\/microgrind\.app\/app\/"/);
    assert.ok(copy.indexOf('class="hero-actions"') < copy.indexOf('class="lede"'));
  }

  const mapa = read('mapa-da-materia/index.html');
  assert.match(mapa, /O mapa da matéria não é um mapa mental/);
  assert.match(mapa, /<table>/);
  assert.match(mapa, /Serve para qualquer curso/);
  assert.match(mapa, /Mapa da matéria — estrutura da disciplina \| MicroGrind/);
  assert.match(mapa, /Quando inicias uma sessão de estudo, escolhes quantos itens queres estudar/);
  assert.match(mapa, /numa cadeira de Microeconomia, a matéria pode organizar-se em procura e oferta, teoria do consumidor e estruturas de mercado\. A estrutura parte do material que carregas, seja qual for o curso ou a cadeira\./);
  assert.match(mapa, /Estudas o mapa lição a lição, pela ordem que quiseres, com um checkpoint em cada capítulo/);
  assert.match(mapa, /<h2[^>]*>Um podcast para cada capítulo<\/h2>/);
  assert.match(mapa, /duas vozes explicam a matéria em conversa/);
  assert.match(mapa, /geras uma lição de cada vez ou um capítulo inteiro/);
  assert.doesNotMatch(mapa, /5 a 25|5–25|escolhes a duração/);
  assert.doesNotMatch(mapa, /Direito Penal|irretroatividade|estrutura da cadeira|A partir dele escolhes/);
  assert.doesNotMatch(mapa, /estudantes de Direito/);
  assert.doesNotMatch(mapa, /passagens do documento/);
  assert.doesNotMatch(mapa, /ligada às passagens/);
  const mapaLd = jsonLd(mapa);
  const mapaPage = mapaLd['@graph'].find((node) => node['@type'] === 'WebPage');
  assert.equal(mapaPage.name, 'Mapa da matéria — estrutura da disciplina | MicroGrind');
  const mapaFaq = mapaLd['@graph'].find((node) => node['@type'] === 'FAQPage');
  const mapaMind = mapaFaq.mainEntity.find((item) => item.name === MIND_MAP_FAQ.pt.q);
  assert.equal(mapaMind.acceptedAnswer.text, MIND_MAP_FAQ.pt.a);

  const sebenta = read('estudar-sebenta/index.html');
  assert.match(sebenta, /em qualquer curso/);
  assert.match(sebenta, /Treinas com perguntas e flashcards: escolhes quantos itens queres estudar/);
  assert.match(sebenta, /Tiras dúvidas com o tutor IA, que responde a partir do teu documento/);
  assert.doesNotMatch(sebenta, /5 a 25|escolhes a duração/);
  assert.match(sebenta, /Estudas a matéria organizada no mapa, lição a lição/);
  assert.doesNotMatch(sebenta, /href="\/direito\/?"/);
  assert.doesNotMatch(sebenta, /Se estudas Direito, começa/);
  assert.doesNotMatch(sebenta, /passagens do teu ficheiro/);

  const pdf = read('en/study-from-pdf/index.html');
  assert.match(pdf, /doesn&#39;t just turn a PDF into flashcards|doesn't just turn a PDF into flashcards/);
  assert.match(pdf, /for any course/);
  assert.match(pdf, /Practise with questions and flashcards: choose how many items to study/);
  assert.match(pdf, /Ask the AI tutor, which answers from your document/);
  assert.doesNotMatch(pdf, /5–25|between 5 and 25|choose a duration/);
  assert.match(pdf, /See your Subject Map/);
  assert.doesNotMatch(pdf, /href="\/en\/law\/?"/);
  assert.doesNotMatch(pdf, /passages of your file/);
  assert.doesNotMatch(pdf, /For law, start/);
  assert.doesNotMatch(pdf, /outside info/i);

  const sobre = read('sobre/index.html');
  const about = read('en/about/index.html');
  assert.doesNotMatch(sobre, /mapa mental|mind map/i);
  assert.doesNotMatch(about, /mind map|mapa mental/i);
  assert.match(sobre, /Para quem está no ensino superior — CTeSP, licenciatura, mestrado ou doutoramento —, em qualquer curso\./);
  assert.doesNotMatch(sobre, /ensino básico|secundário ou superior/);
  assert.match(sobre, /Com a Agenda, as sessões encaixam no teu horário, à volta das aulas e dos testes\./);
  assert.match(sobre, /Estudas a matéria organizada no mapa, lição a lição ou em sessões em que escolhes quantos itens queres estudar/);
  assert.doesNotMatch(sobre, /5 a 25|escolhes a duração/);
  assert.doesNotMatch(sobre, /Para universitários/);
  assert.doesNotMatch(sobre, /foco de lançamento/);
  assert.match(about, /For students in higher education, from short-cycle courses to doctorates, whatever you study\./);
  assert.doesNotMatch(about, /primary, secondary|primary school/);
  assert.match(about, /With the Agenda, sessions fit around your timetable, your classes and your tests\./);
  assert.match(about, /Study the material organised in your Subject Map, lesson by lesson or in sessions where you choose how many items to study/);
  assert.doesNotMatch(about, /5–25|between 5 and 25|choose a duration/);
  assert.match(about, /Built for any course/);
  assert.doesNotMatch(about, /For university students/);
  assert.doesNotMatch(about, /Launch focus is university law/);
  assert.doesNotMatch(about, /law students/);
  assert.match(sobre, /mailto:ola@microgrind.app/);
  assert.match(about, /mailto:ola@microgrind.app/);

  const subjectPage = read('en/subject-map/index.html');
  assert.match(subjectPage, /For any course/);
  assert.match(subjectPage, /a microeconomics course might be organised into supply and demand, consumer theory and market structures\. The structure comes from the material you upload, whatever your course or subject\./);
  assert.match(subjectPage, /When you start a study session, you choose how many items to study/);
  assert.match(subjectPage, /generate one lesson at a time or a whole chapter/);
  assert.match(subjectPage, /lesson by lesson, in any order, with a checkpoint for each chapter/);
  assert.match(subjectPage, /<h2[^>]*>A podcast for every chapter<\/h2>/);
  assert.doesNotMatch(subjectPage, /5–25|between 5 and 25|choose (its|a) duration/);
  assert.doesNotMatch(subjectPage, /Criminal Law|non-retroactivity|href="\/en\/law\/?"/);
  assert.doesNotMatch(subjectPage, /Law students can start/);
  assert.doesNotMatch(subjectPage, /source-linked/);
  assert.doesNotMatch(subjectPage, /linked back to its passages/);
  const subjectFaq = jsonLd(subjectPage)['@graph'].find((node) => node['@type'] === 'FAQPage');
  const subjectMind = subjectFaq.mainEntity.find((item) => item.name === MIND_MAP_FAQ.en.q);
  assert.equal(subjectMind.acceptedAnswer.text, MIND_MAP_FAQ.en.a);

  for (const page of pages) {
    const html = read(page.path === '/' ? 'index.html' : `${page.path.replace(/^\//, '').replace(/\/$/, '')}/index.html`);
    const haystack = html.toLowerCase();
    for (const phrase of DEFERRED) {
      assert.equal(haystack.includes(phrase), false, `${page.path} contains deferred claim: ${phrase}`);
    }
    assert.equal((html.match(/"sameAs":\[/g) ?? []).length, 1, `${page.path} names the official profiles once`);
  }

  for (const phrase of ['excerto exato', 'exact passage', 'lei temporária forte', 'domínio conceito']) {
    assert.equal(homePt.toLowerCase().includes(phrase), false, phrase);
    assert.equal(homeEn.toLowerCase().includes(phrase), false, phrase);
  }

  // One comparison page (/comparar/, /en/compare/); the one-to-one vs pages are gone.
  assert.deepEqual(comparePair, { pt: '/comparar/', en: '/en/compare/' });
  assert.equal(comparePages.length, 2);
  assert.ok(PAIRS.some((pair) => pair.pt === comparePair.pt && pair.en === comparePair.en));
  assert.equal(PAIRS.some((pair) => /\/vs-/.test(pair.pt + pair.en)), false);
  assert.equal(pages.some((page) => /\/vs-/.test(page.path)), false);
  for (const slug of RETIRED_VS_SLUGS) {
    assert.equal(existsSync(join(out, slug, 'index.html')), false, slug);
    assert.equal(existsSync(join(out, 'en', slug, 'index.html')), false, slug);
  }
  function decode(value) {
    return value.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');
  }
  for (const page of comparePages) {
    const rel = `${page.path.replace(/^\//, '').replace(/\/$/, '')}/index.html`;
    const html = read(rel);
    assert.match(html, new RegExp(`<title>${escapeHtml(page.title).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</title>`));
    const table = html.match(/<div class="compare compare-adv compare-hub"[\s\S]*?<\/table><\/div>/)[0];
    const headerText = [...table.matchAll(/<th scope="col"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
    assert.deepEqual(headerText, [page.locale === 'pt' ? 'Funcionalidade' : 'Feature', ...COMPARE_COLUMNS]);
    assert.equal(COMPARE_COLUMNS.at(-1), 'MicroGrind');
    const rows = table.match(/<tbody>[\s\S]*<\/tbody>/)[0].match(/<tr>[\s\S]*?<\/tr>/g);
    assert.equal(rows.length, 12, page.path);
    assert.doesNotMatch(table, /comunitária|community library/i, 'community-library row was dropped');
    for (const row of rows.slice(0, -2)) {
      const marks = [...row.matchAll(/class="adv adv-(yes|no|unknown)"/g)].map((m) => m[1]);
      assert.equal(marks.length, COMPARE_COLUMNS.length, page.path);
      assert.equal(marks.at(-1), 'yes', `${page.path}: MicroGrind is ✓ on every feature row`);
    }
    // Fair comparison: one row with every app paid by the month, another with every app paid by the year. Our yearly price
    // per month never sits next to somebody else's monthly price.
    const [monthly, yearly] = rows.slice(-2).map((row) => [...row.matchAll(/<span class="adv-price">([\s\S]*?)<\/span>/g)].map((m) => decode(m[1])));
    for (const prices of [monthly, yearly]) assert.equal(prices.length, COMPARE_COLUMNS.length, page.path);
    assert.equal(monthly.at(-1), page.locale === 'pt' ? '5,99\u00a0€ (Plus) · 1.º mês grátis, com cartão' : '€5.99 (Plus) · first month free, with a card');
    for (const price of monthly) assert.doesNotMatch(price, /por ano|a year|yearly/, `${page.path}: a yearly price in the monthly row`);
    // PAG-11 (D23): the amount charged next to the price per month, for every app with a yearly plan.
    assert.equal(yearly.at(-1), page.locale === 'pt' ? '4,59\u00a0€ (55,08\u00a0€ cobrados por ano)' : '€4.59 (€55.08 billed yearly)');
    for (const price of yearly) assert.match(price, /^–$|por ano\)$|a year\)$|billed yearly\)$/, `${page.path}: ${price}`);
    assert.match(table, page.locale === 'pt' ? /Tutor IA que responde sobre o teu material/ : /AI tutor that answers questions about your own material/);
    assert.match(html, page.locale === 'pt' ? /«–» quer dizer que não encontrámos/ : /“–” means we did not find it/);
    assert.doesNotMatch(html, /4 € por mês|€4 a month|5 a 25|5–25/);
    assert.match(html, page.locale === 'pt' ? /Começas com um mês grátis, com um cartão registado\./ : /You start with a free month, with a card on file\./);
    // The cheapest price per month is Plus yearly; without a commitment, Plus monthly (2027 prices).
    assert.ok(
      html.includes(
        page.locale === 'pt'
          ? 'começam em 4,59\u00a0€/mês (Plus, no anual: 55,08\u00a0€ cobrados por ano) ou 5,99\u00a0€ no mensal'
          : 'start at €4.59/month (Plus: €55.08 billed yearly) or €5.99 billed monthly'
      ),
      `${page.path} names the 2027 Plus prices`
    );
    assert.match(html, /https:\/\/apps\.apple\.com\/pt\/app\/quizlet-flashcards\/id546473125/);
    assert.doesNotMatch(html, /Studingo|N\/D|N\/A/);
    assert.equal((html.match(/<summary>/g) ?? []).length, 7, page.path);
  }

  // The message is studying the whole subject, not quick sessions (Tiago, 30 Dec 2026): no page keeps the old slogan, the
  // pages people and AI assistants read first name the tutor in their own text, and each tool has its page.
  for (const page of [...pages, { path: '/' }, { path: '/en/' }]) {
    const html = read(`${page.path.slice(1)}index.html`);
    assert.doesNotMatch(html, /Progresso real|Real progress|da sebenta ao exame|from your notes to the exam|sessões curtas|short sessions|maratonas|entre aulas|between classes/i, `${page.path} keeps the old message`);
    const logo = jsonLd(html)['@graph'].find((node) => node['@type'] === 'Organization').logo;
    assert.equal(logo, 'https://microgrind.app/apple-touch-icon.png', `${page.path}: the logo is the mark, with no slogan written on it`);
  }
  // The question the assistants got wrong opens the FAQ of the pages they read first, on the page and in its data.
  for (const [rel, faq] of [['index.html', WHOLE_SUBJECT_FAQ.pt], ['comparar/index.html', WHOLE_SUBJECT_FAQ.pt], ['en/index.html', WHOLE_SUBJECT_FAQ.en], ['en/compare/index.html', WHOLE_SUBJECT_FAQ.en]]) {
    const first = jsonLd(read(rel))['@graph'].find((node) => node['@type'] === 'FAQPage').mainEntity[0];
    assert.deepEqual([first.name, first.acceptedAnswer.text], [faq.q, faq.a], `${rel} opens with the whole subject`);
  }
  for (const rel of ['index.html', 'en/index.html', 'sobre/index.html', 'en/about/index.html', 'comparar/index.html', 'en/compare/index.html', 'estudar-sebenta/index.html', 'en/study-from-pdf/index.html']) {
    const html = read(rel);
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    assert.match(main, /tutor/i, `${rel} names the tutor outside the menu and the footer`);
  }
  assert.equal(FEATURE_PAIRS.length, 3);
  for (const pair of FEATURE_PAIRS) {
    assert.ok(PAIRS.includes(pair), `${pair.pt} is in the sitemap`);
    for (const path of [pair.pt, pair.en]) {
      const home = path.startsWith('/en/') ? homeEn : homePt;
      assert.ok(home.slice(home.indexOf('<footer')).includes(`href="${path}"`), `the footer links ${path}`);
    }
  }
  // What the feature pages may promise, as the app is today: AI mock exams only on paid plans, no teaching-style choice
  // (Socratic), no oral exams, no import of cards.
  const examPage = read('simulacao-de-exame/index.html');
  assert.ok(examPage.includes(`Plus (${EXAM_SIMULATIONS.plus} por mês), Pro (${EXAM_SIMULATIONS.pro}) e Ultra (${EXAM_SIMULATIONS.ultra})`));
  assert.match(examPage, /As simulações com IA, que corrigem respostas escritas, fazem parte do Plus, do Pro e do Ultra\./);
  assert.match(read('en/mock-exams/index.html'), /AI mock exams, which mark written answers, are part of Plus, Pro and Ultra\./);
  for (const path of FEATURE_PAIRS.flatMap(({ pt, en }) => [pt, en])) {
    const html = read(`${path.slice(1)}index.html`);
    const related = html.slice(html.indexOf('class="pg-related"'), html.indexOf('</main>'));
    assert.equal(FEATURE_PAIRS.filter((pair) => related.includes(`href="${pair.pt}"`) || related.includes(`href="${pair.en}"`)).length, 2, `${path} links the other two tools`);
    assert.doesNotMatch(html, /socr[aá]tic|exames? ora(l|is)|oral exam|simulado|Conhecimento externo|External knowledge/i, `${path} promises something the app does not do`);
  }

  const sitemap = read('sitemap.xml');
  for (const pair of PAIRS) {
    assert.ok(sitemap.includes(`<loc>https://microgrind.app${pair.pt === '/' ? '/' : pair.pt}</loc>`), pair.pt);
    assert.ok(sitemap.includes(`<loc>https://microgrind.app${pair.en}</loc>`), pair.en);
    assert.ok(sitemap.includes('hreflang="pt-PT"'));
    assert.ok(sitemap.includes('hreflang="en"'));
    assert.ok(sitemap.includes('hreflang="x-default"'));
  }
  const robots = read('robots.txt');
  assert.match(robots, /Sitemap: https:\/\/microgrind\.app\/sitemap\.xml/);
  assert.match(robots, /Allow: \//);
  assert.doesNotMatch(sitemap, /\/direito\/|\/en\/law\//);
  assert.doesNotMatch(sitemap, /\/vs-/);

  const redirects = read('_redirects');
  assert.equal(redirects, renderRedirects());
  for (const [source, destination, code] of NICHE_REDIRECT_RULES) {
    assert.match(redirects, new RegExp(`^${source.replaceAll('/', '\\/')} ${destination.replaceAll('/', '\\/')} ${code}$`, 'm'));
  }
  assert.doesNotMatch(redirects, /^\/mapa-da-materia/m);
  for (const [source, destination, code] of VS_REDIRECT_RULES) {
    assert.match(redirects, new RegExp(`^${source.replaceAll('/', '\\/')} ${destination.replaceAll('/', '\\/')} ${code}$`, 'm'));
  }
  function redirectTo(pathname) {
    for (const line of redirects.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [source, destination, code] = trimmed.split(/\s+/);
      if (source === pathname) return { destination, code };
    }
    return null;
  }
  assert.deepEqual(redirectTo('/direito'), { destination: '/', code: '301' });
  assert.deepEqual(redirectTo('/direito/'), { destination: '/', code: '301' });
  assert.deepEqual(redirectTo('/en/law'), { destination: '/en/', code: '301' });
  assert.deepEqual(redirectTo('/en/law/'), { destination: '/en/', code: '301' });
  assert.equal(redirectTo('/mapa-da-materia'), null);
  assert.equal(redirectTo('/mapa-da-materia/'), null);
  assert.equal(redirectTo('/comparar'), null);
  assert.equal(redirectTo('/comparar/'), null);
  assert.equal(redirectTo('/en/compare'), null);
  assert.equal(redirectTo('/en/compare/'), null);
  assert.deepEqual(redirectTo('/vs-quizlet/'), { destination: '/comparar/', code: '301' });
  assert.deepEqual(redirectTo('/en/vs-astra-ai'), { destination: '/en/compare/', code: '301' });
  assert.equal([...redirects.matchAll(/^\/comparar|^\/en\/compare/gm)].length, 0, 'the comparison page itself is never redirected');

  // Rule checks read the CSS sources; the published files are minified (assets.mjs).
  const css = readFileSync(join(here, 'site.css'), 'utf8');
  assert.match(css, /\.compare-adv td\.adv/);
  assert.match(css, /\.compare-hub\{overflow-x:auto/);
  assert.match(css, /\.compare-hub table\{width:100%;min-width:52rem;table-layout:fixed\}/);
  assert.match(css, /\.adv-yes \.adv-glyph\{color:#042f2e;background:#5eead4\}/);
  assert.match(css, /\.adv-no \.adv-glyph\{color:#4c0519;background:#fecdd3\}/);
  const motion = readFileSync(join(here, 'motion.css'), 'utf8');
  assert.match(motion, /prefers-reduced-motion/);
  assert.doesNotMatch(motion, /session-times|data-min|\.step-demo|\.mini-map/);
  assert.match(motion, /\.who-level/);
  assert.match(motion, /#f3d25a/);
  assert.match(motion, /translateY\(8px\)/);
  assert.match(motion, /translateY\(-2px\)/);
  const runtime = read('mg.js');
  assert.match(runtime, /prefers-reduced-motion: reduce/);
  assert.match(runtime, /\[data-podcast\]/, 'the podcast demo is wired');
  assert.match(runtime, /if \(reduced\(\)\) \{ finish\(\); return; \}/, 'demos settle with reduced motion');
  assert.match(runtime, /onMotionChange\(armReveals\)/, 'reveals must settle when reduced motion turns on');
  assert.doesNotMatch(runtime, /data-step-demo|data-session|data-scene|data-marquee|data-battle|data-practice-promo/, 'no code for the removed demos');
  const designCss = readFileSync(join(here, 'mg.css'), 'utf8');
  assert.match(designCss, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(designCss, /\[hidden\] \{ display: none !important; \}/);
  for (const font of ['bricolage.woff2', 'geist.woff2', 'geist-mono.woff2']) {
    assert.ok(existsSync(join(out, 'fonts', font)), font);
  }

  // The study-level panel lives on /sobre/ and /en/about/ (the homepage says who it is for next to the final button).
  function whoLevels(html) {
    const start = html.indexOf('<div class="who-areas" data-who-levels>');
    const end = html.indexOf('</div>', start);
    assert.ok(start > 0 && end > start, 'who levels panel');
    return html.slice(start, end);
  }
  const whoPt = whoLevels(sobre);
  const whoEn = whoLevels(about);
  assert.match(sobre, /Para quem está no ensino superior — CTeSP, licenciatura, mestrado ou doutoramento —, em qualquer curso\. O mapa da matéria parte dos teus apontamentos, do manual, da sebenta ou dos slides\./);
  // The four cycles of the app's onboarding (studies.cycles), in its order.
  assert.deepEqual([...whoPt.matchAll(/<span class="who-level-label">([^<]+)<\/span>/g)].map((m) => m[1]), ['CTeSP', 'Licenciatura', 'Mestrado', 'Doutoramento']);
  assert.doesNotMatch(whoPt, /Ensino básico|Secundário/);
  assert.match(whoPt, /aria-label="Ciclos de estudos"/);
  assert.match(whoPt, /Qualquer curso ou disciplina — do teu material\./);
  assert.match(whoPt, /data-who-rotator/);
  assert.match(whoPt, /aria-live="polite"/);
  // Hard university subjects, so the level is clear at a glance (Tiago, 12 Dec 2026).
  assert.deepEqual([...whoPt.matchAll(/<span data-who-word(?: class="is-on")?>([^<]+)<\/span>/g)].map((m) => m[1]), ['Microeconomia', 'Direito Penal', 'Engenharia Aeroespacial', 'Mecânica Quântica']);
  assert.match(whoPt, /class="is-on">Microeconomia</);
  assert.doesNotMatch(whoPt, /<a\b|who-examples|Exemplos|>Direito<|>Gestão<|>Engenharia</);
  assert.match(about, /For students in higher education, from short-cycle courses to doctorates, whatever you study\. Your Subject Map is built from your own notes, textbook or slides\./);
  assert.deepEqual([...whoEn.matchAll(/<span class="who-level-label">([^<]+)<\/span>/g)].map((m) => m[1]), ['Short-cycle (CTeSP)', 'Bachelor’s', 'Master’s', 'Doctorate']);
  assert.doesNotMatch(whoEn, />Primary<|>Secondary</);
  assert.match(whoEn, /Any course or subject — from your own material\./);
  assert.deepEqual([...whoEn.matchAll(/<span data-who-word(?: class="is-on")?>([^<]+)<\/span>/g)].map((m) => m[1]), ['Microeconomics', 'Criminal Law', 'Aerospace Engineering', 'Quantum Mechanics']);
  assert.match(whoEn, /class="is-on">Microeconomics</);
  assert.match(whoEn, /aria-live="polite"/);
  assert.doesNotMatch(whoEn, /<a\b|who-examples|Examples|>Law<|>Management<|>Engineering</);
  assert.doesNotMatch(homePt, /data-who-rotator/, 'the homepage has no study-level panel');

  // Redesigned homepage: story sections, interactive demos, honest labelling.
  for (const [html, tag, sample] of [
    [homePt, 'Demo ilustrativa', 'Demo · dados fictícios'],
    [homeEn, 'Illustrative demo', 'Demo · sample data'],
  ]) {
    for (const hook of ['data-hero-device', 'data-mapx', 'data-studio', 'data-score', 'data-streak', 'data-tutor', 'data-exam', 'data-cards', 'data-quiz', 'data-podcast']) {
      assert.match(html, new RegExp(hook), hook);
    }
    assert.ok(html.includes(tag), tag);
    assert.ok(html.includes(sample), sample);
    assert.doesNotMatch(html, /AggregateRating|ratingValue|testimonial|\d[\d.,]* (estudantes|students|utilizadores|users)\b/i);
    const withoutInstall = html.replace(/<dialog class="ig-dialog"[\s\S]*?<\/dialog>/, '');
    assert.equal((withoutInstall.match(/role="tablist"/g) ?? []).length, 2);
    assert.match(html, /href="https:\/\/microgrind\.app\/app\/"/);
    assert.match(html, /class="btn btn-lg btn-ghost js-install"/);
    assert.match(html, /id="install-dialog"/);
  }
  assert.match(homePt, /Tutor IA/);
  assert.match(homeEn, /AI Tutor/);
  // Demo subjects are hard university cadeiras, not school subjects (Tiago, 12 Dec 2026).
  for (const [html, tabs, demos, school] of [
    [
      homePt,
      ['Microeconomia', 'Direito Penal', 'Engenharia Aeroespacial'],
      ['Micro_cap4.pdf', 'Engenharia Aeroespacial · Aerodinâmica', 'Microeconomia · Elasticidade', 'O que é o dolo eventual?', 'Em que ponto um monopolista maximiza o lucro?', 'Simulação · Direito Penal', 'Explica a transferência de Hohmann'],
      /Biologia|Física|História|osmose|célula|Revolução Francesa/,
    ],
    [
      homeEn,
      ['Microeconomics', 'Criminal Law', 'Aerospace Engineering'],
      ['Micro_ch4.pdf', 'Aerospace Engineering · Aerodynamics', 'Microeconomics · Elasticity', 'What is dolus eventualis?', 'Where does a monopolist maximise profit?', 'Mock exam · Criminal Law', 'Explain a Hohmann transfer'],
      /Biology|Physics|osmosis|\bcells?\b|French Revolution/,
    ],
  ]) {
    assert.deepEqual([...html.matchAll(/id="mx-tab-[a-z]+"[^>]*>([^<]+)<\/button>/g)].map((m) => m[1]), tabs);
    for (const demo of demos) assert.ok(html.includes(escapeHtml(demo)), demo);
    assert.doesNotMatch(html, school);
  }
  // The quiz's right answer is the MR = MC option.
  for (const html of [homePt, homeEn]) {
    const quiz = html.match(/<div class="st-quiz" data-quiz data-correct="(\d)"[\s\S]*?<\/ol>/);
    const options = [...quiz[0].matchAll(/<\/span>([^<]+)<\/button>/g)].map((m) => m[1]);
    assert.match(options[Number(quiz[1])], /receita marginal iguala o custo marginal|marginal revenue equals marginal cost/);
  }
  // Page visuals: university subjects, and every lesson of an open chapter is available (no padlock), like the app.
  for (const [rel, title] of [
    ['mapa-da-materia/index.html', 'Microeconomia'],
    ['estudar-sebenta/index.html', 'Direito Penal'],
    ['sobre/index.html', 'Engenharia Aeroespacial'],
    ['en/subject-map/index.html', 'Microeconomics'],
    ['en/study-from-pdf/index.html', 'Criminal Law'],
    ['en/about/index.html', 'Aerospace Engineering'],
  ]) {
    const html = read(rel);
    const visual = html.slice(html.indexOf('<div class="ph-app"'), html.indexOf('<p class="ph-demo">'));
    assert.match(visual, new RegExp(`<p class="dv-title">${title}</p>`), rel);
    assert.doesNotMatch(visual, /is-locked/, rel);
  }
  assert.match(homePt, /Os tópicos seguem a ordem dos teus resumos\./);
  assert.match(homeEn, /Topics follow the order of your own summaries\./);
  assert.match(sobre, /, 4500\)/, 'the study-level words rotate on /sobre/');
  assert.match(sobre, /data-who-levels/);
  assert.match(sobre, />Doutoramento</);
  assert.match(sobre, /Qualquer curso ou disciplina — do teu material\./);
  assert.match(sobre, /href="\/motion\.css\?v=[0-9a-f]{10}"/);
  assert.match(sobre, /addEventListener\('change', onMotion\)/);
  assert.doesNotMatch(sobre, /who-examples|>Direito<|>Gestão<|>Engenharia</);
  assert.match(about, /data-who-levels/);
  assert.match(about, />Doctorate</);
  assert.match(about, />Bachelor’s</);
  assert.match(about, /Any course or subject — from your own material\./);
  assert.match(about, /href="\/motion\.css\?v=[0-9a-f]{10}"/);
  assert.doesNotMatch(about, /who-examples|>Law<|>Management<|>Engineering</);

  // Install guide: its own page, and the same guide in the dialog on every page.
  for (const [rel, steps] of [
    ['instalar/index.html', ['Toca em Partilhar', 'Adicionar ao ecrã principal', 'Toca no menu ⋮', 'Toca em Instalar app']],
    ['en/install/index.html', ['Tap Share', 'Add to Home Screen', 'Tap the ⋮ menu', 'Tap Install app']],
  ]) {
    const html = read(rel);
    assert.match(html, /<div class="ig ig--page" data-ig id="guia">/, rel);
    for (const step of steps) assert.ok(html.includes(step), `${rel} ${step}`);
    for (const tab of ['ios', 'android', 'desktop']) assert.match(html, new RegExp(`data-ig-tab="${tab}"`), `${rel} ${tab}`);
    assert.doesNotMatch(html, /<nav class="pg-toc"/, rel);
  }
  for (const rel of ['index.html', 'en/index.html', 'sobre/index.html', 'en/compare/index.html', 'instalar/index.html']) {
    const html = read(rel);
    assert.equal((html.match(/<dialog class="ig-dialog" id="install-dialog"/g) ?? []).length, 1, rel);
    assert.match(html, /<div class="ig ig--dialog" data-ig id="mgi">/, rel);
    assert.doesNotMatch(html, /install-overlay/, rel);
    // No "Abrir na web": the install guide's "Continuar instalação" opens the web app instead.
    assert.doesNotMatch(html, /Abrir na web|Open on the web|Abrir a app web|Open the web app/, rel);
    const dialogHtml = html.slice(html.indexOf('<dialog class="ig-dialog"'), html.indexOf('</dialog>'));
    assert.equal((dialogHtml.match(/<a class="btn ig-go-btn" href="https:\/\/microgrind\.app\/app\/" data-ig-go>/g) ?? []).length, 6, rel);
    assert.match(dialogHtml, /Continuar instalação|Continue installation/, rel);
    assert.match(html, /js-install/, rel);
  }
  assert.match(homePt, /href="\/instalar\/"/);
  assert.match(homeEn, /href="\/en\/install\/"/);
  assert.match(runtime, /installDialog\.showModal\(\)/);

  // Content-page template: hero, related cards, closing band; privacy pages use it too.
  for (const rel of ['mapa-da-materia/index.html', 'sobre/index.html', 'en/compare/index.html']) {
    const html = read(rel);
    assert.match(html, /<header class="ph[^"]*ph-kind-/, rel);
    assert.match(html, /class="pg-related"/, rel);
    assert.match(html, /class="mg-cta is-compact"/, rel);
    assert.match(html, /data-toc/, rel);
  }
  for (const [rel, lang, sentences] of [
    [
      'privacidade/index.html',
      'pt-PT',
      // Auditoria da app LEG-03 (decisão D36): «Estatística» and «Publicidade» are separate choices.
      [
        'O aviso de cookies tem «Aceitar» e «Recusar». «Aceitar» ativa as duas escolhas, «Estatística» e «Publicidade»; «Recusar» não ativa nenhuma. Também podes permitir só uma delas, em «Cookies», no rodapé do site.',
        'Os cookies _ga e _ga_* só são criados depois de escolheres «Estatística».',
        '<strong>Necessários.</strong> Guardamos no teu browser as tuas escolhas sobre cookies (mg-consent e mg-consent-ads) e se fechaste o aviso para instalar a app. Contamos visitas por dia e por origem (por exemplo chatgpt), sem cookies, sem identificadores e sem o endereço IP; para não contar a mesma página duas vezes, o separador guarda a hora a que ela abriu. Nada disto te identifica e não precisa de consentimento.',
        'Com a mesma escolha, guardamos no separador a origem da visita',
        '<strong>Publicidade (pixel da OpenAI).</strong> O pixel dos anúncios no ChatGPT só é carregado depois de escolheres «Publicidade».',
        // The pixel hashes what is typed in a form, so it runs on this site only, which asks for no personal data.
        'Funciona só neste site. A app web, onde crias a conta e entras nela, não o carrega, por isso ele não recebe o teu email, o teu nome nem o identificador da tua conta.',
        'Cria dois cookies: __oppref,',
        'Se retirares «Publicidade», apagamos os cookies do pixel.',
        'ou em Definições → Preferências de cookies, na app web.',
        'que podes dar só para um deles',
        // LEG-02: the controller by name; the tax number and the address are one click away, in the app's Terms.
        'O responsável pelo tratamento dos dados deste site é Tiago Berthault Silva, que presta o serviço MicroGrind.',
        'O NIF e a morada estão nos <a href="/app/legal/terms">Termos da app</a>.',
        '<time datetime="2026-12-31">31 de dezembro de 2026</time>',
      ],
    ],
    [
      'en/privacy/index.html',
      'en',
      [
        'The cookie notice has “Accept” and “Decline”. “Accept” turns on both choices, “Statistics” and “Advertising”; “Decline” turns on neither. You can also allow only one of them, under “Cookies” in the site footer.',
        'The _ga and _ga_* cookies are only set after you choose “Statistics”.',
        '<strong>Necessary.</strong> We store your cookie choices (mg-consent and mg-consent-ads) and whether you closed the install prompt in your browser. We count visits per day and per source (for example chatgpt), with no cookies, no identifiers and no IP address; so the same page is not counted twice, the tab keeps the time it opened. None of this identifies you and it needs no consent.',
        'With the same choice, the tab keeps where the visit came from',
        '<strong>Advertising (OpenAI pixel).</strong> The ChatGPT ads pixel is only loaded after you choose “Advertising”.',
        'It runs only on this site. The web app, where you create your account and sign in, does not load it, so it does not receive your email, your name or your account identifier.',
        'It sets two cookies: __oppref,',
        'If you withdraw “Advertising”, we delete the pixel’s cookies.',
        'or in Settings → Cookie preferences in the web app.',
        'which you can give for only one of them',
        'The controller for the data processed on this website is Tiago Berthault Silva, who provides the MicroGrind service.',
        'The tax number and the address are in the <a href="/app/legal/terms">app’s Terms</a>.',
        '<time datetime="2026-12-31">31 December 2026</time>',
      ],
    ],
  ]) {
    const html = read(rel);
    assert.match(html, new RegExp(`<html lang="${lang}"`), rel);
    for (const sentence of sentences) assert.ok(html.includes(sentence), `${rel}: ${sentence.slice(0, 60)}`);
    assert.doesNotMatch(html, /Não te identificam e não precisam de consentimento|They do not identify you and need no consent/, `${rel} old necessary-cookies text`);
    // The old single consent: the pixel "with the same consent" as GA4, and "Publicidade: Não usamos".
    assert.doesNotMatch(html, /Com o mesmo consentimento, carregamos também o pixel|With the same consent, we also load/, `${rel} old single consent`);
    assert.doesNotMatch(html, /Não usamos\.|We do not use any\./, `${rel} old «no advertising» line`);
    assert.match(html, /mailto:ola@microgrind\.app/, rel);
    assert.match(html, /https:\/\/www\.cnpd\.pt\//, rel);
    assert.match(html, /Google Analytics 4/, rel);
    assert.equal(html.includes('/_astro/'), false, rel);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, rel);
    assert.match(html, /<footer class="site-footer mg-footer">/, rel);
  }

  // Analytics and the ads pixel only after their own consent (auditoria da app LEG-03, decisão D36): no Google or
  // OpenAI script tag in the HTML, a banner with two unticked boxes, and a footer button.
  for (const html of [homePt, homeEn, read('sobre/index.html'), read('privacidade/index.html')]) {
    assert.doesNotMatch(html, /<script[^>]+googletagmanager/);
    assert.doesNotMatch(html, /<script[^>]+bzrcdn\.openai\.com/);
    assert.match(html, /gtag\('consent', 'default', \{[^}]*analytics_storage: 'denied'/);
    assert.match(html, /localStorage\.getItem\('mg-consent'\) === 'granted'[^\n]*window\.mgLoadAnalytics\(\)/);
    assert.match(html, /localStorage\.getItem\('mg-consent-ads'\) === 'granted'[^\n]*window\.mgLoadAds\(\)/);
    // «Estatística» loads Google only; the pixel has its own loader.
    const head = html.slice(html.indexOf('window.mgLoadAnalytics = function'), html.indexOf('</script>', html.indexOf('window.mgLoadAnalytics = function')));
    const analyticsLoader = head.slice(0, head.indexOf('window.mgLoadAds = function'));
    assert.ok(analyticsLoader.includes('googletagmanager.com/gtag/js'), 'the analytics loader adds gtag.js');
    assert.equal(analyticsLoader.includes('oaiq'), false, 'the analytics loader never loads the ads pixel');
    assert.ok(head.slice(head.indexOf('window.mgLoadAds = function')).includes('bzrcdn.openai.com/sdk/oaiq.min.js'), 'the ads loader adds the pixel');
    assert.match(html, /data-cookies[^>]*hidden/);
    assert.match(html, /data-cookie-choice="granted"/);
    assert.match(html, /data-cookie-choice="denied"/);
    // A first visit sees only Recusar and Aceitar; the boxes and Guardar come from «Cookies» in the footer.
    assert.match(html, /data-cookie-choice="save" data-cookie-preferences hidden>/);
    assert.match(html, /<div class="mg-cookies-choices" data-cookie-preferences hidden>/);
    assert.equal((html.match(/data-cookie-choice="[a-z]+">/g) ?? []).length, 2, 'only two buttons on a first visit');
    assert.match(html, /<input type="checkbox" data-cookie-category="analytics">/, 'the «Estatística» box starts unticked');
    assert.match(html, /<input type="checkbox" data-cookie-category="ads">/, 'the «Publicidade» box starts unticked');
    assert.doesNotMatch(html, /data-cookie-category="[^"]*" checked/, 'nothing is ticked for the visitor');
    assert.match(html, /data-cookie-open/);
  }
  // The ads pixel hashes the email, phone or name of any form on the page («automatic advanced matching»): no page of
  // this site may ask for them while the pixel is here.
  for (const file of readdirSync(out, { recursive: true }).filter((name) => String(name).endsWith('.html'))) {
    assert.doesNotMatch(read(String(file).split('\\').join('/')), /<input[^>]+(type="(email|tel|password)"|autocomplete=)|<textarea/, `${file} asks for personal data next to the ads pixel`);
  }
  assert.match(runtime, /mgLoadAnalytics/);
  assert.match(runtime, /mgLoadAds/);
  assert.match(runtime, /'mg-consent-ads'/);
  assert.match(runtime, /path\.indexOf\('\/app\/legal\/'\) === 0\) return;/, 'opening the Terms is not counted as an ad result');
  assert.match(runtime, /if \(!ads\) clearCookies\(ADS_COOKIES\)/, 'refusing «Publicidade» deletes the pixel cookies');

  // Cookie banner: GA4 («Estatística») and the ChatGPT ads pixel («Publicidade»), each only when chosen.
  assert.equal(COOKIES.pt.text, 'Usamos cookies para estatísticas (Google) e para medir os nossos anúncios no ChatGPT. Só se aceitares.');
  assert.equal(COOKIES.en.text, 'We use cookies for statistics (Google) and to measure our ads in ChatGPT. Only if you accept.');
  for (const [html, locale] of [[homePt, 'pt'], [homeEn, 'en'], [read('mapa-da-materia/index.html'), 'pt'], [read('en/subject-map/index.html'), 'en']]) {
    assert.ok(html.includes(`<p>${COOKIES[locale].text} <a href=`), `${locale} cookie banner text`);
    for (const field of ['analytics', 'ads', 'accept', 'save', 'decline']) {
      assert.ok(html.includes(`>${COOKIES[locale][field]}<`), `${locale} cookie banner ${field}`);
    }
    assert.doesNotMatch(html, /pixel de anúncios da OpenAI|OpenAI’s ad pixel/, 'old banner text');
    assert.doesNotMatch(html, /Só os ativamos se aceitares|They are only turned on if you accept/, 'old single-consent banner text');
  }

  // mg-attr.js (attribution + cookieless counter): on every page, right after mg.js, no secrets anywhere.
  // Content-hash versions (assets.mjs): each file's ?v= changes whenever the file does.
  const mgJsTag = `<script src="${assetUrl('mg.js')}" defer></script>`;
  const attrTag = `<script type="module" src="${assetUrl('mg-attr.js')}"></script>`;
  assert.match(ASSET_VERSION, /^[0-9a-f]{10}$/);
  const builtFiles = [];
  (function list(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) list(path);
      else builtFiles.push(relative(out, path).split(sep).join('/'));
    }
  })(out);
  const builtPages = builtFiles.filter((rel) => rel.endsWith('.html'));
  assert.ok(builtPages.length >= 36, `found ${builtPages.length} pages`);
  for (const rel of builtPages) {
    const html = read(rel);
    assert.equal(html.split(attrTag).length - 1, 1, `${rel} loads mg-attr.js once`);
    assert.ok(html.includes(`${mgJsTag}\n${attrTag}`), `${rel} loads mg-attr.js right after mg.js`);
    assert.ok(html.indexOf(attrTag) < html.indexOf('</head>'), `${rel} mg-attr.js in <head>`);
    assert.equal(html.includes('__MG_HIT__'), false, `${rel}: the counter config is only added at publish time`);
  }
  const attrBundle = read('mg-attr.js');
  assert.equal(attrBundle, bundleMgAttr());
  assert.match(attrBundle, /record_web_hit/);
  assert.match(attrBundle, /__MG_HIT__/);
  assert.match(attrBundle, /data-ig-copy/);
  assert.equal(attrBundle.includes('eyJ'), false, 'mg-attr.js must not embed a JWT');
  assert.equal(attrBundle.includes('supabase.co'), false, 'mg-attr.js must not embed a project URL');
  assert.doesNotMatch(attrBundle, /\/\*|^\s*\/\//m, 'mg-attr.js has no comments');
  // site-static/ is in git: no Supabase URL, anon key (a JWT) or counter config may ever land there.
  (function scan(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) scan(path);
      else if (!/\.(woff2|png|ico|jpg|webp)$/.test(entry.name)) {
        const text = readFileSync(path, 'utf8');
        const rel = relative(siteStatic, path);
        assert.equal(text.includes('eyJ'), false, `site-static/${rel} contains a JWT-like string`);
        assert.equal(/supabase\.co\b/.test(text), false, `site-static/${rel} contains a Supabase URL`);
        assert.equal(text.includes('__MG_HIT__='), false, `site-static/${rel} contains the counter config`);
      }
    }
  })(siteStatic);
  // Every generated file is committed as built (covers mg-attr.js and the asset versions on every page).
  for (const rel of builtFiles) {
    // Text is compared with LF line endings, so a Windows checkout checks the same bytes as Linux (NOVO-09).
    const binary = /\.(woff2|png|ico|jpg|webp)$/.test(rel);
    const committedBytes = readFileSync(join(siteStatic, rel));
    const freshBytes = readFileSync(join(out, rel));
    const same = binary
      ? committedBytes.equals(freshBytes)
      : committedBytes.toString('utf8').replace(/\r\n/g, '\n') === freshBytes.toString('utf8').replace(/\r\n/g, '\n');
    assert.ok(same, `${rel} is stale; run npm run build`);
  }

  const committedRels = [...expected.keys(), 'privacidade/index.html', 'en/privacy/index.html', 'sitemap.xml', 'robots.txt', 'marketing.css', 'motion.css', 'practice.css', 'practice.js', 'mg-attr.js', '_redirects', '_headers', '404.html'];
  for (const rel of committedRels) {
    const fresh = read(rel);
    const committed = readFileSync(join(siteStatic, rel), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(committed, fresh.replace(/\r\n/g, '\n'), `${rel} is stale; run node marketing/build-seo-site.mjs`);
  }

  function walk(dir, acc = []) {
    for (const name of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, name.name);
      if (name.isDirectory()) walk(path, acc);
      else acc.push(relative(out, path).split(sep).join('/'));
    }
    return acc;
  }
  assert.equal(walk(out).some((path) => path.startsWith('app/') || path.startsWith('app' + '/')), false);
  assert.equal(walk(out).some((path) => path.startsWith('direito/') || path.startsWith('en/law/')), false);
  assert.equal(existsSync(join(siteStatic, 'direito', 'index.html')), false);
  assert.equal(existsSync(join(siteStatic, 'en', 'law', 'index.html')), false);

  // Pricing pages: the 2027 catalog the app sells (public.plan_prices, catalog 2027, switch pricing_2027), on three
  // billing periods (no Trimestral), opening on Anual. Amount charged in cents with VAT, the monthly equivalent shown
  // in front (amount ÷ months, floored to the cent) and the saving against paying monthly for the same months (floored).
  const CATALOG_2027 = {
    plus: { month: 599, semester: 2994, year: 5508 },
    pro: { month: 1199, semester: 5994, year: 11028 },
    ultra: { month: 2999, semester: 14994, year: 27588 },
  };
  const PER_MONTH_2027 = {
    plus: { month: 599, semester: 499, year: 459 },
    pro: { month: 1199, semester: 999, year: 919 },
    ultra: { month: 2999, semester: 2499, year: 2299 },
  };
  const SAVING_2027 = { month: 0, semester: 16, year: 23 };
  assert.deepEqual(PRICES_2027, CATALOG_2027, 'lib/app-limits.mjs holds the 2027 price table');
  assert.deepEqual(PERIOD_MONTHS, { month: 1, quarter: 3, semester: 6, year: 12 });
  assert.deepEqual(PERIODS, ['month', 'semester', 'year'], 'Mensal, Semestral and Anual, in that order (no Trimestral)');
  assert.deepEqual(PLAN_ORDER, ['free', 'plus', 'pro', 'ultra'], 'Passe Época is no longer sold');
  assert.deepEqual(Object.keys(PLAN_FACTS), PLAN_ORDER);
  assert.deepEqual(Object.keys(PLAN_CREDITS), PLAN_ORDER, 'lib/app-limits.mjs lists the plans the site shows');
  for (const [code, plan] of Object.entries(PLAN_FACTS)) {
    assert.equal(plan.credits, PLAN_CREDITS[code], `${code} AI credits match the app`);
    assert.equal(plan.exams, EXAM_SIMULATIONS[code], `${code} exam simulations match the app`);
    assert.deepEqual(plan.prices, CATALOG_2027[code] ?? null, `${code} prices are the 2027 catalog`);
  }
  for (const [code, prices] of Object.entries(CATALOG_2027)) {
    for (const period of PERIODS) {
      assert.equal(monthlyEquivalentCents(prices[period], period), PER_MONTH_2027[code][period], `${code} ${period}: price per month`);
      assert.equal(savingsPercent(prices, period), SAVING_2027[period], `${code} ${period}: saving against monthly`);
    }
  }
  assert.deepEqual(PERIODS.map((period) => periodSavingsPercent(period)), [0, 16, 23], 'saving shown on each period');
  assert.equal(bestValuePeriod(), 'year', 'Anual is the best value');
  assert.equal(DEFAULT_PERIOD, 'year', 'the page opens on Anual, like the app');
  // PAG-10 (auditoria da app, fase 4) with the prices of 2 Jan 2027: a page pays the chapters and the list of lessons
  // (1.2) and its lessons (75); on Free the first document's list is free up to ≈100 pages, so those pages pay only
  // their lessons (the app's mapPagesForCredits).
  assert.equal(MAP_INDEX_CREDITS_PER_1000_CHARACTERS, 0.4);
  assert.equal(MAP_CREDITS_PER_1000_CHARACTERS, 25);
  assert.equal(indexCreditsPerMapPage(), 1.2, 'a 3 000-character page without lessons');
  assert.equal(creditsPerMapPage(), 76.2, 'a 3 000-character page with every lesson made');
  assert.equal(freeIndexPages(), 100, 'the free index of the first document is ≈100 pages');
  // NOVO-44 (auditoria da app, fase 4): a tutor message uses about 4.5 credits (the app's
  // TUTOR_TYPICAL_CREDITS_PER_MESSAGE and its Terms, «cerca de 4,5 créditos»), not one credit.
  assert.equal(TUTOR_CREDITS_PER_MESSAGE, 4.5);
  assert.deepEqual(
    Object.fromEntries(PLAN_ORDER.map((code) => [code, tutorMessages(PLAN_FACTS[code].credits)])),
    { free: 220, plus: 440, pro: 880, ultra: 2200 },
    'tutor messages per plan, rounded down like the app (tutorMessagesForCredits)'
  );
  assert.deepEqual([0, -5, 99, 450].map(tutorMessages), [0, 0, 22, 100]);
  assert.deepEqual([tutorCreditsText('pt'), tutorCreditsText('en')], ['4,5', '4.5']);
  assert.deepEqual(
    Object.fromEntries(Object.keys(PLAN_FACTS).map((code) => [code, planMapPages(code)])),
    { free: 13, plus: 26, pro: 52, ultra: 131 },
    'pages with every lesson made per plan, floored like the app'
  );
  assert.deepEqual(
    Object.fromEntries(Object.keys(PLAN_FACTS).map((code) => [code, planMapIndexPages(code)])),
    { free: 933, plus: 1666, pro: 3333, ultra: 8333 },
    'pages without lessons per plan (Free: the 100 free ones and 833 paid)'
  );
  assert.equal(mapPages(AE_TRIAL_CREDITS, FREE_FIRST_INDEX_CHARACTERS), 33, 'the free month with a code, with every lesson made');
  assert.equal(mapIndexPages(AE_TRIAL_CREDITS, FREE_FIRST_INDEX_CHARACTERS), 2183, 'the free month with a code, without lessons');
  assert.deepEqual([0, 76, 76.2, 7500].map((credits) => mapPages(credits)), [0, 0, 1, 98]);
  assert.equal(mapPages(7575, FREE_FIRST_INDEX_CHARACTERS), 100, '100 pages on the free list at 75, and no whole page more');
  assert.deepEqual([Number.NaN, -5, 0, 1, 1.2].map((credits) => mapIndexPages(credits)), [0, 0, 0, 0, 1]);
  assert.equal(mapIndexPages(0, FREE_FIRST_INDEX_CHARACTERS), 0);
  // PAG-11 (D23): the amount charged next to the cheapest price per month.
  assert.deepEqual(cheapestOffer(), { code: 'plus', period: 'year', monthlyCents: 459, chargedCents: 5508 });
  assert.equal(cheapestBilled('pt'), '55,08\u00a0€ cobrados por ano');
  assert.equal(cheapestBilled('en'), '€55.08 billed yearly');
  assert.equal(cheapestMonthlyCents(), 459, 'cheapest paid price: Plus yearly, €4.59 a month');
  assert.equal(euros(cheapestMonthlyCents(), 'pt'), '4,59\u00a0€');

  // Card copy: the app's own words (locales/<pt-PT|en>/plans.json, block catalog2026), period by period.
  const plusPt = planCard('plus', 'pt');
  assert.deepEqual(plusPt.periods.year.facts, [
    'Mapa da matéria, lições, flashcards, quizzes, modo exame e Agenda',
    '2\u202f000 créditos de IA por mês, para o tutor, exercícios, mapas e exames',
    {
      text: 'Os 2\u202f000 créditos dão para uma destas opções:',
      items: [
        ['≈ 440 mensagens', ' do tutor'],
        ['≈ 1\u202f666 páginas', ' de mapa sem as lições (só os capítulos e a lista das lições)'],
        ['≈ 26 páginas', ' de mapa com todas as lições feitas'],
      ],
    },
    '3 simulações de exame com IA por mês',
    'Renova automaticamente todos os anos, por 55,08\u00a0€, até cancelares. Se cancelares, o acesso mantém-se até ao fim do ano pago.',
    'Os créditos de IA renovam todos os meses, não só no fim do período',
  ]);
  assert.deepEqual(plusPt.periods.month.facts.slice(4), [
    'Renova automaticamente todos os meses, por 5,99\u00a0€, até cancelares. Se cancelares, o acesso mantém-se até ao fim do mês pago.',
  ]);
  assert.deepEqual(plusPt.periods.semester.facts.slice(4), [
    'Renova automaticamente a cada 6 meses, por 29,94\u00a0€, até cancelares. Se cancelares, o acesso mantém-se até ao fim do período pago.',
    'Os créditos de IA renovam todos os meses, não só no fim do período',
  ]);
  assert.equal(plusPt.periods.quarter, undefined, 'the 2027 catalog has no Trimestral');
  assert.deepEqual(
    PERIODS.map((period) => {
      const offer = plusPt.periods[period];
      return [offer.equivalent, offer.billed, offer.save, offer.best];
    }),
    [
      ['5,99\u00a0€', 'Cobrado 5,99\u00a0€ todos os meses', null, false],
      ['4,99\u00a0€', 'Cobrado 29,94\u00a0€ a cada 6 meses', 'Poupas 16% face ao mensal (35,94\u00a0€ → 29,94\u00a0€)', false],
      ['4,59\u00a0€', 'Cobrado 55,08\u00a0€ uma vez por ano', 'Poupas 23% face ao mensal (71,88\u00a0€ → 55,08\u00a0€)', false],
    ]
  );
  // «Melhor preço · o mais barato por mês» only on Pro, on Anual (Tiago, 12 Dec 2026).
  assert.equal(BEST_VALUE_PLAN, 'pro');
  for (const locale of ['pt', 'en']) {
    for (const code of PAID_PLANS) {
      assert.deepEqual(
        PERIODS.map((period) => planCard(code, locale).periods[period].best),
        PERIODS.map((period) => code === 'pro' && period === 'year'),
        `${locale} ${code}: best value only on Pro, yearly`
      );
    }
  }
  const ultraEn = planCard('ultra', 'en');
  assert.deepEqual(
    PERIODS.map((period) => {
      const offer = ultraEn.periods[period];
      return [offer.equivalent, offer.billed, offer.save];
    }),
    [
      ['€29.99', 'Billed €29.99 every month', null],
      ['€24.99', 'Billed €149.94 every 6 months', 'You save 16% compared with monthly (€179.94 → €149.94)'],
      ['€22.99', 'Billed €275.88 once a year', 'You save 23% compared with monthly (€359.88 → €275.88)'],
    ]
  );
  assert.deepEqual(ultraEn.periods.semester.facts.slice(-2), [
    'Renews automatically every 6 months, for €149.94, until you cancel. If you cancel, you keep access until the end of the period you paid for.',
    'AI credits renew every month, not only at the end of the period',
  ]);
  // The tutor has one mode on every plan (19 Dec 2026): no card or table sells another.
  for (const locale of ['pt', 'en']) {
    for (const code of PLAN_ORDER) assert.doesNotMatch(JSON.stringify(planCard(code, locale)), /avançado|advanced|modo Rápido|Fast mode/i, `${locale} ${code}: one tutor mode`);
  }
  // The free month of every new account: 1 000 credits, or 2 500 with a student association's code, always with a card.
  assert.equal(AE_TRIAL_CREDITS, 2500);
  assert.deepEqual(planCard('free', 'en').facts, [
    'Subject Map, lessons, flashcards, quizzes, exam mode and the Agenda',
    '1,000 AI credits in the free month (you add a card), for the tutor, exercises, maps and exams',
    'With a code: 2,500 AI credits. With or without a code, you only pay after the month, unless you cancel before',
    {
      text: 'The 1,000 credits are enough for one of these:',
      items: [
        ['≈ 220 messages', ' to the tutor'],
        ['≈ 933 pages', ' of map without the lessons (only the chapters and the list of lessons)'],
        ['≈ 13 pages', ' of map with every lesson made'],
      ],
    },
    'In your first document, the chapters and the list of lessons use no credits (up to ≈ 100 pages): the credits go to the lessons',
    'No AI exam simulations',
  ]);
  assert.ok(
    planCard('free', 'pt').facts.includes('No teu primeiro documento, os capítulos e a lista das lições não gastam créditos (até ≈ 100 páginas): os créditos ficam para as lições'),
    'the Free card names the free index of the first document'
  );
  assert.ok(!JSON.stringify(planCard('plus', 'pt').facts).includes('primeiro documento'), 'only Free has the free index');
  assert.deepEqual(planCard('free', 'pt').facts.slice(1, 3), [
    '1\u202f000 créditos de IA no mês grátis (registas um cartão), para o tutor, exercícios, mapas e exames',
    'Com um código: 2\u202f500 créditos de IA. Com ou sem código, só pagas depois do mês, se não cancelares antes',
  ]);
  for (const code of PAID_PLANS) assert.equal(planCard(code, 'pt').facts.some((fact) => /Com um código/.test(fact)), false, code);
  assert.equal(planCard('free', 'pt').periods, null, 'Free has no billing period');
  assert.ok(PAIRS.some((pair) => pair.pt === pricingPair.pt && pair.en === pricingPair.en));

  const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const textOf = (fragment) => decode(fragment.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  for (const [rel, locale] of [
    ['planos/index.html', 'pt'],
    ['en/pricing/index.html', 'en'],
  ]) {
    const html = read(rel);
    // NOVO-44: the credits FAQ gives the measured cost of a tutor message.
    const pageText = textOf(html);
    assert.ok(
      pageText.includes(
        locale === 'pt'
          ? 'uma mensagem do tutor gasta cerca de 4,5 créditos'
          : 'a tutor message uses about 4.5 credits'
      ),
      `${rel} says about 4.5 credits per tutor message`
    );
    assert.ok(
      pageText.includes(
        locale === 'pt'
          ? 'uma página gasta cerca de 1,2 créditos sem as lições (só os capítulos e a lista das lições, no mínimo 12 por ficheiro) e cerca de 76 com todas as lições feitas. Cada lição gasta no máximo 55'
          : 'a page uses about 1.2 credits without the lessons (only the chapters and the list of lessons, at least 12 per file) and about 76 with every lesson made. Each lesson uses at most 55'
      ),
      `${rel} says what a map page and a lesson cost`
    );
    assert.ok(!/gasta 1 crédito|uses 1 credit\b|1,5 créditos|1\.5 credits|modo Rápido|Fast mode|modo avançado|advanced tutor/i.test(pageText), `${rel} no longer counts one credit per message nor names the old tutor modes`);
    const t = PLAN_COPY[locale];
    const money = (cents) => euros(cents, locale);
    const start = html.indexOf('<div class="pl" data-plans');
    const plans = html.slice(start, html.indexOf('<h2>', start));
    // Four cards: Free, Plus, Pro and Ultra. Passe Época is not on sale.
    const cards = Object.fromEntries(plans.split('<li class="pl-card').slice(1).map((chunk) => [chunk.match(/id="plano-(\w+)"/)[1], chunk]));
    assert.deepEqual(Object.keys(cards), PLAN_ORDER, rel);
    // Period picker: a labelled radio group from Mensal to Anual, opening on Anual (the best value).
    assert.ok(plans.startsWith('<div class="pl" data-plans data-period="year">'), `${rel} opens on Anual`);
    assert.ok(plans.includes(`<div class="pl-periods" role="radiogroup" aria-label="${t.periodLabel}">`), `${rel} labelled radio group`);
    const radios = [
      ...plans.matchAll(/<button type="button" role="radio"( class="is-best")? aria-checked="(true|false)" tabindex="(-?\d)" aria-label="([^"]+)" data-period-choice="(\w+)">([\s\S]*?)<\/button>/g),
    ];
    assert.deepEqual(radios.map((m) => m[5]), PERIODS, `${rel} three periods, in order`);
    assert.deepEqual(radios.map((m) => m[2]), ['false', 'false', 'true'], `${rel} Anual is chosen`);
    assert.deepEqual(radios.map((m) => m[3]), ['-1', '-1', '0'], `${rel} one tab stop`);
    assert.deepEqual(radios.map((m) => Boolean(m[1])), [false, false, true], `${rel} Anual is the best value`);
    assert.deepEqual(
      radios.map((m) => m[4]),
      locale === 'pt'
        ? ['Mensal', 'Semestral. Poupas 16% face ao mensal', 'Anual. Poupas 23% face ao mensal. Melhor preço']
        : ['Monthly', '6 months. You save 16% compared with monthly', 'Yearly. You save 23% compared with monthly. Best value'],
      `${rel} spoken period names`
    );
    assert.deepEqual(
      radios.map((m) => textOf(m[6])),
      locale === 'pt'
        ? ['Mensal Preço base', 'Semestral −16%', 'Anual −23% Melhor preço']
        : ['Monthly Base price', '6 months −16%', 'Yearly −23% Best value'],
      `${rel} period chips`
    );
    assert.ok(plans.includes(`<p class="pl-intro">${escapeHtml(t.periodIntro)}</p>`), `${rel} explains the periods`);
    assert.ok(plans.includes(`<noscript><p class="pl-intro">${escapeHtml(t.noScript)}</p></noscript>`), `${rel} without JavaScript, points to the table`);
    // Every paid card has every period: price per month in front, amount charged and how often, saving, renewal terms.
    for (const code of ['plus', 'pro', 'ultra']) {
      const card = cards[code];
      for (const period of PERIODS) {
        const offer = card.match(new RegExp(`<div class="pl-offer" data-period="${period}">([\\s\\S]*?)</div>`));
        assert.ok(offer, `${rel} ${code} ${period} price block`);
        const amount = money(CATALOG_2027[code][period]);
        const perMonth = money(PER_MONTH_2027[code][period]);
        const expectedText = [`${perMonth} ${t.perMonth}`, t.billed[period](amount)];
        if (period !== 'month') expectedText.push(t.save(SAVING_2027[period], money(CATALOG_2027[code].month * PERIOD_MONTHS[period]), amount));
        if (period === 'year' && code === 'pro') expectedText.push(t.bestValueLong);
        assert.equal(textOf(offer[1].replace(/<span class="visually-hidden">[\s\S]*?<\/span>/, '')), textOf(expectedText.join(' ')), `${rel} ${code} ${period}`);
        assert.ok(offer[1].includes(`<span class="visually-hidden">${escapeHtml(t.equivalentA11y(perMonth))}</span>`), `${rel} ${code} ${period} spoken price`);
        assert.match(
          card,
          new RegExp(`<li data-period="${period}"><svg[^>]*>[\\s\\S]*?</svg><span>${escapeRe(escapeHtml(t.renews[period](amount)))}</span></li>`),
          `${rel} ${code} ${period} renewal and cancellation terms`
        );
      }
      assert.match(
        card,
        new RegExp(`<li data-period="semester year"><svg[^>]*>[\\s\\S]*?</svg><span>${escapeRe(escapeHtml(t.creditsMonthly))}</span></li>`),
        `${rel} ${code}: credits renew monthly on the longer periods`
      );
      assert.ok(
        card.includes(`href="https://microgrind.app/app/plans?plan=${code}&amp;period=year" data-plan-cta="${code}">${escapeHtml(t.cta.paid(t.names[code]))}</a>`),
        `${rel} ${code} CTA carries the plan and the default period (ATV-02)`
      );
    }
    assert.match(cards.free, /<div class="pl-offer"><p class="pl-price"><span class="pl-amount"><b>(0\u00a0€|€0)<\/b><\/span><\/p>/, `${rel} Free costs nothing`);
    assert.equal((plans.match(/class="pl-best"/g) ?? []).length, 1, `${rel}: one «Melhor preço» line`);
    assert.ok(cards.pro.includes('<p class="pl-best">'), `${rel}: the «Melhor preço» line is on Pro`);
    assert.ok(cards.free.includes(escapeHtml(t.aeTrial(locale === 'pt' ? '2\u202f500' : '2,500'))), `${rel}: Free shows the AE code's 2 500 credits`);
    assert.equal(cards.free.includes('data-period'), false, `${rel} Free has no billing period`);
    assert.ok(cards.free.includes(`href="https://microgrind.app/app/">${escapeHtml(t.cta.free)}</a>`), `${rel} Free CTA`);
    // Plan table: one row per period with the amount charged and the price per month of each plan.
    const table = html.match(/<div class="compare compare-adv">[\s\S]*?<\/table><\/div>/)[0];
    assert.deepEqual(
      [...table.matchAll(/<th scope="col"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1]),
      [locale === 'pt' ? 'Plano' : 'Plan', ...PLAN_ORDER.map((code) => t.names[code])],
      `${rel} table columns`
    );
    const rows = [...table.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)].map((m) => [
      textOf(m[1]),
      ...[...m[2].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((cell) => textOf(cell[1])),
    ]);
    assert.deepEqual(
      rows.slice(0, 3),
      (locale === 'pt'
        ? [
            ['Mensal', '0 €', '5,99 €/mês', '11,99 €/mês', '29,99 €/mês'],
            ['Semestral (poupas 16%)', '—', '29,94 € a cada 6 meses (4,99 €/mês)', '59,94 € a cada 6 meses (9,99 €/mês)', '149,94 € a cada 6 meses (24,99 €/mês)'],
            ['Anual (poupas 23%)', '—', '55,08 € por ano (4,59 €/mês)', '110,28 € por ano (9,19 €/mês)', '275,88 € por ano (22,99 €/mês)'],
          ]
        : [
            ['Monthly', '€0', '€5.99/month', '€11.99/month', '€29.99/month'],
            ['6 months (save 16%)', '—', '€29.94 every 6 months (€4.99/month)', '€59.94 every 6 months (€9.99/month)', '€149.94 every 6 months (€24.99/month)'],
            ['Yearly (save 23%)', '—', '€55.08 a year (€4.59/month)', '€110.28 a year (€9.19/month)', '€275.88 a year (€22.99/month)'],
          ]
      ).map((row) => row.map(textOf)),
      `${rel} period price rows`
    );
    assert.deepEqual(
      rows.find((row) => row[0] === (locale === 'pt' ? 'Créditos de IA' : 'AI credits')),
      locale === 'pt'
        ? ['Créditos de IA', '1 000 no mês grátis, ou 2 500 com um código (registas um cartão)', '2 000 por mês', '4 000 por mês', '10 000 por mês']
        : ['AI credits', '1,000 in the free month, or 2,500 with a code (you add a card)', '2,000 a month', '4,000 a month', '10,000 a month'],
      `${rel} AI credits row`
    );
    // What the credits are enough for: the two numbers of map pages in two rows, one under the other.
    const enough = rows.findIndex((row) => /^(Dão para|Enough for)/.test(row[0]));
    assert.deepEqual(
      rows.slice(enough, enough + 3),
      locale === 'pt'
        ? [
            ['Dão para mensagens do tutor', '≈ 220', '≈ 440 por mês', '≈ 880 por mês', '≈ 2 200 por mês'],
            ['ou páginas de mapa sem as lições (só os capítulos e a lista das lições)', '≈ 933', '≈ 1 666 por mês', '≈ 3 333 por mês', '≈ 8 333 por mês'],
            ['ou páginas de mapa com todas as lições feitas', '≈ 13', '≈ 26 por mês', '≈ 52 por mês', '≈ 131 por mês'],
          ]
        : [
            ['Enough for tutor messages', '≈ 220', '≈ 440 a month', '≈ 880 a month', '≈ 2,200 a month'],
            ['or map pages without the lessons (only the chapters and the list of lessons)', '≈ 933', '≈ 1,666 a month', '≈ 3,333 a month', '≈ 8,333 a month'],
            ['or map pages with every lesson made', '≈ 13', '≈ 26 a month', '≈ 52 a month', '≈ 131 a month'],
          ],
      `${rel} what the credits are enough for`
    );
    // On each card both numbers are marked up alike, one line each.
    for (const code of PLAN_ORDER) {
      const lines = [...cards[code].match(/<ul class="pl-choices">([\s\S]*?)<\/ul>/)[1].matchAll(/<li><b>([^<]+)<\/b>([^<]+)<\/li>/g)].map((m) => textOf(m[1] + m[2]));
      assert.equal(lines.length, 3, `${rel} ${code} choices`);
      assert.match(lines[1], locale === 'pt' ? /páginas de mapa sem as lições \(só os capítulos e a lista das lições\)$/ : /pages of map without the lessons \(only the chapters and the list of lessons\)$/);
      assert.match(lines[2], locale === 'pt' ? /páginas de mapa com todas as lições feitas$/ : /pages of map with every lesson made$/);
      assert.ok(pageText.includes(textOf(planMapPagesText(code, locale, { short: true }))), `${rel} ${code}: both numbers in the questions`);
    }
    // Meta description, FAQ and structured data state the 2027 prices; Passe Época is not offered anywhere.
    const description = decode(html.match(/<meta name="description" content="(.*?)"/)[1]);
    assert.ok(description.length <= 160, `${rel} description has ${description.length} characters`);
    assert.equal(
      textOf(description),
      locale === 'pt'
        ? 'Planos da MicroGrind: mês grátis, Plus (5,99 €/mês), Pro (11,99 €/mês) e Ultra (29,99 €/mês). No anual poupas 23%: desde 4,59 €/mês.'
        : 'MicroGrind plans: free month, Plus (€5.99/month), Pro (€11.99/month) and Ultra (€29.99/month). Save 23% on yearly billing: from €4.59/month.',
      `${rel} description`
    );
    const graph = jsonLd(html)['@graph'];
    const app = graph.find((node) => [node['@type']].flat().includes('SoftwareApplication'));
    assert.deepEqual([app.offers.lowPrice, app.offers.highPrice, app.offers.offerCount], ['5.99', '29.99', 3], `${rel} offers`);
    const howMuch = graph.find((node) => node['@type'] === 'FAQPage').mainEntity[0].acceptedAnswer.text;
    for (const cents of [599, 1199, 2999, 459, 5508, 919, 11028, 2299, 27588]) assert.ok(howMuch.includes(money(cents)), `${rel} FAQ states ${money(cents)}`);
    for (const percent of [16, 23]) assert.ok(howMuch.includes(`${percent}%`), `${rel} FAQ states the ${percent}% saving`);
    assert.doesNotMatch(howMuch, /trimestral|quarterly/i, `${rel} FAQ: the 2027 catalog has no Trimestral`);
    assert.doesNotMatch(JSON.stringify(graph), /Passe|[ÉéEe]poca|season|8 semanas|8 weeks/, `${rel}: structured data does not offer Passe Época`);
    assert.equal((html.match(/Passe Época/g) ?? []).length, 1, `${rel} names Passe Época once`);
    assert.ok(plans.includes(`<p class="pl-note">${escapeHtml(t.seasonEnded)}</p>`), `${rel}: one line for students who already have Passe Época`);
    // 4,99 € was an older price; in the 2027 catalog it is Plus's semester price per month, so this check looks for
    // the pass itself (its card, its key and its 8 weeks).
    assert.doesNotMatch(html, /plano-season|epoca_8w|8 semanas|8 weeks/, `${rel} no Passe Época card`);
    assert.ok(html.includes('href="https://microgrind.app/app/plans?plan='), `${rel} links to the app plans screen with the plan`);
    assert.doesNotMatch(html, /caracteres|characters|tokens/i, `${rel} no longer sells the retired character and token limits`);
    assert.match(html, locale === 'en' ? /AI credits/ : /créditos de IA/, `${rel} sells AI credits`);
  }
  // Every page: no old price and no Passe Época sales copy; only the pricing pages name Passe Época (one line).
  for (const rel of builtPages) {
    const html = read(rel);
    for (const phrase of RETIRED_OFFER) assert.equal(html.toLowerCase().includes(phrase), false, `${rel} still states the retired offer: ${phrase}`);
    const named = (html.match(/Passe Época/g) ?? []).length;
    assert.equal(named, rel === 'planos/index.html' || rel === 'en/pricing/index.html' ? 1 : 0, `${rel} names Passe Época ${named} times`);
  }
  // Only the chosen period shows (CSS), Anual without JS (picker hidden), 2 × 2 on phones; mg.js drives the radio group.
  for (const period of PERIODS) {
    assert.ok(designCss.includes(`.pl[data-period="${period}"] [data-period]:not([data-period~="${period}"])`), `mg.css shows only the chosen period (${period})`);
  }
  assert.ok(designCss.includes('html:not(.js) .pl-periods { display: none; }'), 'without JavaScript the period picker is hidden');
  assert.ok(designCss.includes(`.pl-periods { display: grid; grid-template-columns: repeat(${PERIODS.length}, minmax(0, 1fr));`), 'one row with every period');
  assert.doesNotMatch(designCss, /\.pl-periods \{ grid-template-columns: repeat\(2/, 'the three periods stay in one row on phones');
  assert.doesNotMatch(designCss, /data-period="quarter"/, 'no rule for the Trimestral the 2027 catalog does not sell');
  assert.ok(runtime.includes("var choices = $$('[data-period-choice]', plans);"), 'mg.js drives the period picker');
  for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']) assert.ok(runtime.includes(`e.key === '${key}'`), `period picker handles ${key}`);
  assert.doesNotMatch(runtime, /data-interval/, 'the old monthly/yearly switch is gone');

  // Homepage: each study mode has its own anchor, and each studio tab names it. The map and the Agenda are sections.
  for (const [locale, rel] of [['pt', 'index.html'], ['en', 'en/index.html']]) {
    const html = readFileSync(join(out, rel), 'utf8');
    for (const [key, id] of Object.entries(FEATURE_ANCHORS[locale])) {
      assert.equal((html.match(new RegExp(`id="${id}"`, 'g')) ?? []).length, 1, `${rel} has one #${id}`);
      if (key === 'map' || key === 'agenda') assert.match(html, new RegExp(`<section class="mg-section [^"]*" id="${id}"`), `${rel} #${id} is a section`);
      else assert.ok(html.includes(`data-anchor="${id}"`), `${rel} tab opens #${id}`);
    }
  }

  // The free practice pages (/praticar/, /en/practice/) were removed on 12 Dec 2026: none is built, listed or linked,
  // and every old URL redirects (301) to the «Como estudar» guide of its subject, or to the guides hub.
  for (const dir of [out, siteStatic]) {
    assert.equal(existsSync(join(dir, 'praticar')), false, `${dir} has no /praticar/`);
    assert.equal(existsSync(join(dir, 'en', 'practice')), false, `${dir} has no /en/practice/`);
  }
  assert.doesNotMatch(read('sitemap.xml'), /\/praticar\/|\/en\/practice\//, 'the sitemap lists no practice page');
  for (const rel of walk(out).filter((r) => r.endsWith('.html'))) {
    assert.doesNotMatch(read(rel), /href="(https:\/\/microgrind\.app)?\/(praticar|en\/practice)\b/, `${rel} links a retired practice page`);
    assert.doesNotMatch(read(rel), /data-practice-promo|class="pp-dialog"/, `${rel} still has the practice pop-up`);
  }
  assert.equal(Object.keys(RETIRED_PRACTICE.pt.pages).length, 15, 'every Portuguese practice page redirects');
  assert.equal(Object.keys(RETIRED_PRACTICE.en.pages).length, 10, 'every English practice page redirects');
  for (const { hub: [hubPath, hubTarget], pages: retired } of Object.values(RETIRED_PRACTICE)) {
    assert.deepEqual(redirectTo(hubPath), { destination: hubTarget, code: '301' }, hubPath);
    assert.deepEqual(redirectTo(hubPath.slice(0, -1)), { destination: hubTarget, code: '301' }, hubPath);
    assert.deepEqual(redirectTo(`${hubPath}*`), { destination: hubTarget, code: '301' }, `${hubPath}*`);
    assert.ok(existsSync(join(out, `${hubTarget.slice(1)}index.html`)), `${hubTarget} exists`);
    for (const [slug, target] of Object.entries(retired)) {
      assert.deepEqual(redirectTo(`${hubPath}${slug}/`), { destination: target, code: '301' }, `${hubPath}${slug}/`);
      assert.deepEqual(redirectTo(`${hubPath}${slug}`), { destination: target, code: '301' }, `${hubPath}${slug}`);
      assert.ok(existsSync(join(out, `${target.slice(1)}index.html`)), `${hubPath}${slug}/ redirects to ${target}, which exists`);
    }
  }
  // The specific rules come before the catch-all of each hub, so each page goes to its own guide.
  assert.ok(redirects.indexOf('/praticar/flashcards-anatomia/ ') < redirects.indexOf('/praticar/* '), 'specific rules first');
  assert.ok(redirects.indexOf('/en/practice/anatomy-flashcards/ ') < redirects.indexOf('/en/practice/* '), 'specific rules first');
  for (const rel of ['practice.css', 'practice.js']) {
    assert.equal(readFileSync(join(siteStatic, rel), 'utf8'), read(rel), `${rel} is stale; run npm run build`);
  }

  // Header: Funcionalidades/Features dropdown with every study mode, and no practice link any more.
  for (const [rel, locale] of [['index.html', 'pt'], ['sobre/index.html', 'pt'], ['estudar/index.html', 'pt'], ['en/index.html', 'en']]) {
    const html = read(rel);
    const header = html.slice(html.indexOf('<header class="site-header'), html.indexOf('</header>'));
    const drop = header.match(/<div class="mg-drop" data-drop>([\s\S]*?)<\/div><\/div>/);
    assert.ok(drop, `${rel} has the features dropdown`);
    assert.match(drop[0], /aria-expanded="false"/);
    assert.match(drop[0], /data-drop-menu hidden/);
    const modes = Object.values(FEATURE_ANCHORS[locale]);
    for (const id of modes) assert.ok(drop[0].includes(`#${id}"`), `${rel} dropdown links #${id}`);
    for (const id of modes) assert.ok(header.includes(`class="mg-sheet-sub"`) && header.includes(`#${id}" class="mg-sheet-sub"`), `${rel} mobile menu links #${id}`);
    assert.doesNotMatch(header, />Praticar<|>Practice<|\/praticar\/|\/en\/practice\//, `${rel} header has no practice link`);
  }
  for (const rel of ['mg.css', 'mg.js']) assert.equal(readFileSync(join(siteStatic, rel), 'utf8'), read(rel), `${rel} is stale; run npm run build`);

  // "Como estudar X" guides (/estudar/): one page per subject, indexable, with a working mini-test.
  assert.ok(studyGuides.length >= 14, 'at least 14 study guides');
  const studyHub = read('estudar/index.html');
  const studySitemap = read('sitemap.xml');
  assert.ok(studySitemap.includes(`<loc>https://microgrind.app${STUDY_HUB.path}</loc>`), 'study hub in sitemap');
  assert.match(read('index.html'), /href="\/estudar\/"/, 'footer links the study hub');
  assert.equal((studyHub.match(/<h1[\s>]/g) ?? []).length, 1);
  const seenTitles = new Set();
  for (const guide of studyGuides) {
    const path = studyPath(guide);
    const rel = `${path.slice(1)}index.html`;
    const html = read(rel);
    assert.ok(studyHub.includes(`href="${path}"`), `hub links ${path}`);
    assert.ok(studySitemap.includes(`<loc>https://microgrind.app${path}</loc>`), `${path} in sitemap`);
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="(.*?)"/)[1];
    assert.ok(title.length <= 85, `${rel} title is ${title.length} chars`);
    assert.ok(description.length <= 160, `${rel} description is ${description.length} chars`);
    assert.match(title, /^Como estudar /, `${rel} title starts with the search phrase`);
    assert.ok(!seenTitles.has(title), `${rel} title is unique`);
    seenTitles.add(title);
    assert.ok(html.includes(`<link rel="canonical" href="https://microgrind.app${path}">`), `${rel} canonical`);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${rel} one h1`);
    assert.match(html, /<h1>Como estudar /, `${rel} h1`);
    const graph = jsonLd(html)['@graph'];
    assert.ok(graph.some((n) => [n['@type']].flat().includes('Article')), `${rel} Article`);
    assert.ok(graph.some((n) => n['@type'] === 'FAQPage'), `${rel} FAQPage`);
    assert.equal(graph.find((n) => n['@type'] === 'BreadcrumbList').itemListElement.length, 3, `${rel} breadcrumbs`);
    assert.equal(guide.plan.length, 4, `${rel} four-week plan`);
    assert.ok(guide.topics.length >= 5 && guide.mistakes.length >= 4 && guide.faqs.length >= 3, `${rel} has enough content`);
    assert.match(html, /data-practice="(quiz|flashcards)"/, `${rel} embeds a mini-test`);
    assert.equal((html.match(/data-item /g) ?? []).length, guide.test.items.length, `${rel} renders every test item`);
    if (guide.test.mode === 'quiz') assert.equal((html.match(/data-correct/g) ?? []).length, guide.test.items.length, `${rel} one right option per question`);
    assert.match(html, /src="\/practice\.js\?v=/, `${rel} loads practice.js`);
    assert.ok(html.includes(`utm_campaign=${guide.slug}`), `${rel} CTA with campaign`);
    for (const slug of guide.related) assert.ok(html.includes(`href="/estudar/${slug}/"`), `${rel} links /estudar/${slug}/`);
    // The mini-test lives in the guide (its questions moved in from the retired practice page, options in the same order).
    assert.ok(guide.test.items.length >= 5, `${rel} mini-test has ${guide.test.items.length} items`);
    assert.doesNotMatch(html, /Fazer o teste completo|Praticar grátis|sg-practice-h/, `${rel} still points at the practice pages`);
    const haystack = html.toLowerCase();
    for (const phrase of DEFERRED) assert.equal(haystack.includes(phrase), false, `${rel} contains deferred claim: ${phrase}`);
    assert.doesNotMatch(stripSeoNegation(body(html)), /mapa mental|mind map/i, `${rel} mind-map phrase`);
    assert.equal(readFileSync(join(siteStatic, rel), 'utf8'), html, `${rel} is stale; run npm run build`);
  }
  // General guides (study/general.mjs): the questions students ask before picking a subject. Portuguese only.
  assert.deepEqual(generalGuides.map((g) => g.slug), ['exames-da-faculdade', 'sebenta-de-200-paginas', 'apps-para-estudar']);
  for (const guide of generalGuides) {
    const path = studyPath(guide);
    const rel = `${path.slice(1)}index.html`;
    const html = read(rel);
    assert.ok(!studyGuides.some((g) => g.slug === guide.slug), `${rel} does not replace a subject guide`);
    assert.ok(studyHub.includes(`href="${path}"`), `hub links ${path}`);
    assert.ok(studySitemap.includes(`<loc>https://microgrind.app${path}</loc>`), `${path} in sitemap`);
    assert.ok(html.match(/<title>(.*?)<\/title>/)[1].length <= 60, `${rel} title length`);
    assert.ok(guide.description.length <= 160, `${rel} description is ${guide.description.length} chars`);
    assert.ok(html.includes(`<link rel="canonical" href="https://microgrind.app${path}">`), `${rel} canonical`);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${rel} one h1`);
    // The short answer is the first thing after the heading, before any other section.
    assert.ok(html.indexOf('class="gg-answer') > 0 && html.indexOf('class="gg-answer') < html.indexOf('gg-section'), `${rel} opens with the short answer`);
    const ids = guide.sections.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length, `${rel} section ids are unique`);
    const graph = jsonLd(html)['@graph'];
    assert.ok(graph.some((n) => [n['@type']].flat().includes('Article')), `${rel} Article`);
    assert.equal(graph.find((n) => n['@type'] === 'FAQPage').mainEntity.length, guide.faqs.length, `${rel} FAQPage`);
    assert.equal(graph.find((n) => n['@type'] === 'BreadcrumbList').itemListElement.length, 3, `${rel} breadcrumbs`);
    assert.ok(html.includes(`utm_campaign=${guide.slug}`), `${rel} CTA with campaign`);
    for (const slug of guide.related) assert.ok(html.includes(`href="/estudar/${slug}/"`), `${rel} links /estudar/${slug}/`);
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    assert.doesNotMatch(main, /\]\(|undefined|NaN/, `${rel} has a link or a number that did not render`);
    for (const [, href] of main.matchAll(/href="(\/[^"#?]*)"/g)) if (!href.startsWith('/app/')) read(href === '/' ? 'index.html' : `${href.slice(1)}index.html`);
    const haystack = html.toLowerCase();
    for (const phrase of DEFERRED) assert.equal(haystack.includes(phrase), false, `${rel} contains deferred claim: ${phrase}`);
    assert.doesNotMatch(stripSeoNegation(body(html)), /mapa mental|mind map/i, `${rel} mind-map phrase`);
    assert.equal(readFileSync(join(siteStatic, rel), 'utf8'), html, `${rel} is stale; run npm run build`);
  }
  // What a 200-page sebenta costs follows the plans, and the page says who writes the list of apps.
  const longSebenta = read('estudar/sebenta-de-200-paginas/index.html');
  assert.equal(Math.round((200 * creditsPerMapPage()) / 100) * 100, 15_200, 'credits for 200 pages changed: check the copy');
  assert.match(longSebenta, /só os capítulos e a lista das lições\), o mapa de 200 páginas usa cerca de 240 créditos de IA\. Com todas as lições feitas, usa cerca de 15 200, mais do que os 10 000 de um mês do Ultra/);
  for (const code of ['free', 'plus']) assert.ok(longSebenta.includes(planMapPagesText(code, 'pt')), `the guide gives both numbers of ${code}`);

  // 2 Jan 2027 (Tiago): the pages of map with lessons never appear without the pages without them, and the first is never
  // called just «páginas de mapa». Nothing is left of the first chapter made by itself, nor of «Ajustar mapa».
  for (const rel of builtFiles.filter((file) => file.endsWith('.html'))) {
    const text = decode(read(rel).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
    const without = (text.match(/páginas (?:de mapa )?sem as lições|pages (?:of map )?without the lessons/g) ?? []).length;
    const withAll = (text.match(/páginas (?:de mapa )?com todas as lições feitas|pages (?:of map )?with every lesson made/g) ?? []).length;
    assert.equal(without, withAll, `${rel}: both numbers of map pages, always together`);
    if (without) assert.match(text, /sem as lições \(só os capítulos e a lista das lições|without the lessons \(only the chapters and the list of lessons/, `${rel}: says what a map without lessons has`);
    assert.doesNotMatch(text, /≈ [\d\s,.]+ (?:páginas de mapa(?! sem| com todas)|map pages|pages of map(?! without| with every))/, `${rel}: pages of map without saying if they have lessons`);
    assert.doesNotMatch(text, /Ajustar mapa|Adjust map|(?:gera|tens) logo (?:a estrutura completa e )?o primeiro capítulo|first chapter straight away/i, `${rel}: a feature that is gone`);
  }
  assert.equal(PLAN_FACTS.free.credits, 1000);
  assert.match(read('estudar/apps-para-estudar/index.html'), /Este guia é da MicroGrind, uma das apps da lista/);
  assert.equal(readFileSync(join(siteStatic, 'estudar/index.html'), 'utf8'), studyHub, 'estudar/index.html is stale');

  console.log('marketing/seo-site.test.mjs passed');
} finally {
  rmSync(out, { recursive: true, force: true });
}
