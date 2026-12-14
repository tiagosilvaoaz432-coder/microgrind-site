/**
 * Plans and prices for the public /planos/ and /en/pricing/ pages.
 * Every number and line mirrors the app's plans screen with the 2026 catalog (switch pricing_2026 on):
 * components/plans/PlansOffer.tsx (creditFacts(), periodFacts()), PeriodPicker.tsx and PeriodPrice.tsx, with the
 * copy of locales/<pt-PT|en>/plans.json (block catalog2026).
 * - Prices: PRICES_2026 in lib/app-limits.mjs (public.plan_prices, catalog '2026'). Plus, Pro and Ultra on four
 *   billing periods: Mensal (1 month), Trimestral (3), Semestral (6) and Anual (12). The price in front is the monthly
 *   equivalent (amount ÷ months, floored to the cent), then the amount charged and how often, then the saving against
 *   paying the monthly price for the same months (floored to a whole percent), like get_plan_catalog(). The page opens
 *   on Anual, the best value, like the app.
 * - Passe Época is no longer sold: no card, no table column, no structured data. One line in the note under the
 *   cards says that students who have one keep it.
 * - AI credits: public.plans.credit_quota (supabase/migrations, docs/creditos-ia.md). One pool for the tutor,
 *   exercises, maps, AI exams, the Agenda's AI (assistant, reading a timetable, «Porque este plano?»), hints, grading
 *   and podcasts (and battles, which the copy leaves out while the app's battles switch is off: D42, ATV-07). The pool comes back every month on Plus, Pro and Ultra, whatever the billing period; Free
 *   gets it once. Planning and re-planning the Agenda never use credits.
 * - A partner student association's code gives a new account a free month (AE_FAQ in partners.mjs); without a code,
 *   the account starts on Free. With a code, the free month has AE_TRIAL_CREDITS AI credits (2 500, PARTNER_TRIAL_CREDITS in
 *   the app) instead of Free's 1 000; the Free card and the table say both (Tiago, 12 Dec 2026).
 * - «Melhor preço · o mais barato por mês» shows on the Pro card only, on the best-value period (Tiago, 12 Dec 2026).
 *   The app's PeriodPrice shows it on every paid plan; the period picker keeps its «Melhor preço» badge on Anual.
 * - "Enough for": ≈ tutor messages in Fast mode (about 1.5 credits each, TUTOR_CREDITS_PER_FAST_MESSAGE, rounded
 *   down like the app's tutorMessagesForCredits(); NOVO-44) or ≈ map pages, like the app's
 *   mapPagesForCredits() (PAG-10): a 3 000-character page pays its index (1 credit per 1 000 characters) and its
 *   chapter (6 per 1 000); on Free the index of the first document is free up to 300 000 characters (≈100 pages), so
 *   those pages pay only the chapter, and the Free card says so.
 * - AI exam simulations: EXAM_SIMULATION_ALLOWANCE in supabase/functions/_shared/ai-exam/limits.ts.
 * - Advanced tutor mode: Pro and Ultra only (TUTOR_PREMIUM_PLAN_CODES).
 * scripts/check-app-parity.mjs compares lib/app-limits.mjs with the app before every publish, and the test in
 * seo-site.test.mjs checks this file against lib/app-limits.mjs. Change the app first, then this file.
 */
import { featureHref } from './anchors.mjs';
import { AE_FAQ } from './partners.mjs';
import {
  AE_TRIAL_CREDITS,
  FREE_FIRST_INDEX_CHARACTERS,
  MAP_CREDITS_PER_1000_CHARACTERS,
  MAP_INDEX_CREDITS_PER_1000_CHARACTERS,
  PERIOD_MONTHS,
  PRICES_2026,
  TUTOR_CREDITS_PER_FAST_MESSAGE,
} from '../lib/app-limits.mjs';

export const PLAN_FACTS = {
  free: { prices: null, credits: 1000, creditWindow: 'once', exams: 0, advanced: false },
  plus: { prices: PRICES_2026.plus, credits: 2000, creditWindow: 'month', exams: 3, advanced: false },
  pro: { prices: PRICES_2026.pro, credits: 4000, creditWindow: 'month', exams: 10, advanced: true },
  ultra: { prices: PRICES_2026.ultra, credits: 10_000, creditWindow: 'month', exams: 15, advanced: true },
};

export const PLAN_ORDER = ['free', 'plus', 'pro', 'ultra'];
export const PAID_PLANS = PLAN_ORDER.filter((code) => PLAN_FACTS[code].prices);
export const FEATURED_PLAN = 'pro';
/** The only card that says «Melhor preço · o mais barato por mês», on the best-value period. */
export const BEST_VALUE_PLAN = 'pro';
export const CHARACTERS_PER_PAGE = 3000;

/** Billing periods, in the order of the app's period picker (PERIOD_ORDER in lib/plan-catalog.logic.ts). */
export const PERIODS = ['month', 'quarter', 'semester', 'year'];

/** The period the page opens on. The app's plans screen opens on the yearly period too. */
export const DEFAULT_PERIOD = 'year';

/** Monthly equivalent of a price: amount ÷ months, floored to the cent (monthlyEquivalentCents in get_plan_catalog). */
export function monthlyEquivalentCents(amountCents, period) {
  return Math.floor(amountCents / PERIOD_MONTHS[period]);
}

/** What the same months cost at the plan's monthly price (monthlyTotalCents in get_plan_catalog). */
export function monthlyTotalCents(prices, period) {
  return prices.month * PERIOD_MONTHS[period];
}

/** Whole percent saved against paying monthly for the same months, floored (savingsPercent in get_plan_catalog). */
export function savingsPercent(prices, period) {
  if (period === 'month') return 0;
  const total = monthlyTotalCents(prices, period);
  return Math.max(0, Math.floor(((total - prices[period]) * 100) / total));
}

/** The largest saving any plan has on this period, shown on the period picker (periodSavingsPercent in the app). */
export function periodSavingsPercent(period) {
  return Math.max(0, ...PAID_PLANS.map((code) => savingsPercent(PLAN_FACTS[code].prices, period)));
}

/**
 * The period with the lowest monthly equivalent, as a share of the monthly price averaged over the plans
 * (bestValuePeriod in the app). It carries the «Melhor preço» badge.
 */
export function bestValuePeriod() {
  let best = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const period of PERIODS) {
    const score =
      PAID_PLANS.reduce((sum, code) => {
        const prices = PLAN_FACTS[code].prices;
        return sum + monthlyEquivalentCents(prices[period], period) / prices.month;
      }, 0) / PAID_PLANS.length;
    if (score < bestScore) {
      bestScore = score;
      best = period;
    }
  }
  return best;
}

/** Credits the chapter of one map page uses (mapCredits(CHARACTERS_PER_PAGE) in the app). */
function chapterCreditsPerMapPage() {
  return Math.ceil((CHARACTERS_PER_PAGE * MAP_CREDITS_PER_1000_CHARACTERS) / 1000);
}

/** Credits one map page uses: its index and its chapter (PAG-10). */
export function creditsPerMapPage() {
  return chapterCreditsPerMapPage() + (CHARACTERS_PER_PAGE * MAP_INDEX_CREDITS_PER_1000_CHARACTERS) / 1000;
}

/** The credits of one Fast-mode tutor message as the text writes them: «1,5» in Portuguese, «1.5» in English. */
export function tutorCreditsText(locale) {
  const text = String(TUTOR_CREDITS_PER_FAST_MESSAGE);
  return locale === 'en' ? text : text.replace('.', ',');
}

/** ≈ pages of the free index of the first document on Free (freeFirstIndexPages() in the app). */
export function freeIndexPages() {
  return Math.round(FREE_FIRST_INDEX_CHARACTERS / CHARACTERS_PER_PAGE);
}

/**
 * ≈ map pages a credit pool pays for, floored like the app's mapPagesForCredits(): the pages inside a free index pay
 * only their chapter.
 */
export function mapPages(credits, freeIndexCharacters = 0) {
  if (!Number.isFinite(credits) || credits <= 0) return 0;
  const chapter = chapterCreditsPerMapPage();
  const freePages = Math.max(0, Number(freeIndexCharacters) || 0) / CHARACTERS_PER_PAGE;
  const onFreeIndex = Math.min(freePages, credits / chapter);
  const rest = credits - onFreeIndex * chapter;
  return Math.floor(onFreeIndex + rest / creditsPerMapPage() + 1e-9);
}

/** ≈ map pages of a plan's credits: on Free, the first document's index is free (PAG-10). */
export function planMapPages(code) {
  return mapPages(PLAN_FACTS[code].credits, code === 'free' ? FREE_FIRST_INDEX_CHARACTERS : 0);
}

/**
 * ≈ tutor messages in Fast mode («Rápido»): about 1.5 credits each (NOVO-44), rounded down to two significant
 * figures like the app's tutorMessagesForCredits() (2 000 credits: ≈ 1 300).
 */
export function tutorMessages(credits) {
  if (!Number.isFinite(credits) || credits <= 0) return 0;
  const raw = credits / TUTOR_CREDITS_PER_FAST_MESSAGE;
  if (raw < 100) return Math.floor(raw);
  const step = 10 ** (Math.floor(Math.log10(raw)) - 1);
  return Math.floor(raw / step) * step;
}

/** Cheapest paid price per month: the lowest monthly equivalent on sale (Plus on the yearly period). */
export function cheapestMonthlyCents() {
  return cheapestOffer().monthlyCents;
}

/** The offer behind the cheapest price per month: its plan, period and the amount charged each time. */
export function cheapestOffer() {
  let best = null;
  for (const code of PAID_PLANS) {
    for (const period of PERIODS) {
      const monthlyCents = monthlyEquivalentCents(PLAN_FACTS[code].prices[period], period);
      if (!best || monthlyCents < best.monthlyCents) {
        best = { code, period, monthlyCents, chargedCents: PLAN_FACTS[code].prices[period] };
      }
    }
  }
  return best;
}

/**
 * PAG-11 (auditoria da app, fase 4, decisão D23): the amount actually charged, next to every «from X/month»,
 * as prominent as it: «47,88 € cobrados por ano» / «€47.88 billed yearly».
 */
export function cheapestBilled(locale) {
  const offer = cheapestOffer();
  const amount = euros(offer.chargedCents, locale);
  const words =
    locale === 'en'
      ? { month: 'billed monthly', quarter: 'billed every 3 months', semester: 'billed every 6 months', year: 'billed yearly' }
      : { month: 'cobrados por mês', quarter: 'cobrados a cada 3 meses', semester: 'cobrados a cada 6 meses', year: 'cobrados por ano' };
  return `${amount} ${words[offer.period]}`;
}

export function euros(cents, locale) {
  const value = (cents / 100).toFixed(2);
  return locale === 'en' ? `€${value}` : `${value.replace('.', ',')}\u00a0€`;
}

export function count(value, locale) {
  const digits = String(Math.trunc(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  return locale === 'en' ? digits.replaceAll('\u202f', ',') : digits;
}

/* Lines marked "app" are the app's own copy (locales/<pt-PT|en>/plans.json, block catalog2026), word for word. */
const PT = {
  names: { free: 'Grátis', plus: 'Plus', pro: 'Pro', ultra: 'Ultra' },
  taglines: {
    free: 'Para experimentar com uma disciplina.',
    plus: 'Para estudar todas as semanas.',
    pro: 'Para várias disciplinas e o tutor avançado.',
    ultra: 'Para quem usa muito o tutor e os mapas.',
  },
  featured: 'Mais escolhido',
  periodLabel: 'Período de faturação',
  periods: { month: 'Mensal', quarter: 'Trimestral', semester: 'Semestral', year: 'Anual' }, // app
  periodSave: (p) => `−${p}%`, // app
  periodSaveA11y: (p) => `Poupas ${p}% face ao mensal`, // app
  noSaving: 'Preço base', // app
  bestValue: 'Melhor preço', // app
  bestValueLong: 'Melhor preço · o mais barato por mês', // app
  periodIntro: 'Quanto mais longo o período, menos pagas por mês. Os créditos de IA renovam todos os meses, em qualquer período.', // app
  perMonth: '/mês',
  equivalentA11y: (v) => `Equivalente a ${v} por mês`, // app
  billed: {
    month: (v) => `Cobrado ${v} todos os meses`,
    quarter: (v) => `Cobrado ${v} a cada 3 meses`,
    semester: (v) => `Cobrado ${v} a cada 6 meses`,
    year: (v) => `Cobrado ${v} uma vez por ano`,
  }, // app
  save: (p, instead, price) => `Poupas ${p}% face ao mensal (${instead} → ${price})`, // app
  renews: {
    month: (v) => `Renova automaticamente todos os meses, por ${v}, até cancelares. Se cancelares, o acesso mantém-se até ao fim do mês pago.`,
    quarter: (v) => `Renova automaticamente a cada 3 meses, por ${v}, até cancelares. Se cancelares, o acesso mantém-se até ao fim do período pago.`,
    semester: (v) => `Renova automaticamente a cada 6 meses, por ${v}, até cancelares. Se cancelares, o acesso mantém-se até ao fim do período pago.`,
    year: (v) => `Renova automaticamente todos os anos, por ${v}, até cancelares. Se cancelares, o acesso mantém-se até ao fim do ano pago.`,
  }, // app
  creditsMonthly: 'Os créditos de IA renovam todos os meses, não só no fim do período', // app
  free: '0\u00a0€',
  freeNote: 'Sem pagamento',
  credits: (c, w) =>
    w === 'once'
      ? `${c} créditos de IA (uma vez), para o tutor, exercícios, mapas e exames`
      : `${c} créditos de IA por mês, para o tutor, exercícios, mapas e exames`,
  aeTrial: (c) => `Com o código da tua associação de estudantes: um mês grátis com ${c} créditos de IA`,
  tableFreeCredits: (c, ae) => `${c} (uma vez), ou ${ae} no mês grátis com o código da tua AE`,
  equivalent: (m, p) => `Dá para ≈ ${m} mensagens do tutor no modo Rápido ou ≈ ${p} páginas de mapa`,
  freeIndex: (n) => `O índice completo do teu primeiro documento não gasta créditos (até ≈ ${n} páginas): os créditos ficam para os capítulos`, // app
  exams: (n) => (n === 0 ? 'Sem simulações de exame com IA' : `${n} ${n === 1 ? 'simulação' : 'simulações'} de exame com IA por mês`),
  advanced: 'Modo avançado do tutor',
  base: 'Mapa da matéria, lições, flashcards, quizzes, modo exame e Agenda',
  cta: { free: 'Começar grátis', paid: (n) => `Escolher o ${n}` },
  noScript: 'Mostramos os preços do período anual. Os dos outros períodos estão na tabela «O que inclui cada plano», mais abaixo.',
  note: 'O preço por mês em destaque é o valor cobrado a dividir pelos meses do período, só para comparar. Os preços incluem IVA.',
  seasonEnded: 'O Passe Época deixou de estar à venda. Quem já o tem mantém-no até ao fim.',
  tableSave: (p) => `poupas ${p}%`,
  tablePrice: {
    month: (amount) => `${amount}/mês`,
    quarter: (amount, monthly) => `${amount} a cada 3 meses (${monthly}/mês)`,
    semester: (amount, monthly) => `${amount} a cada 6 meses (${monthly}/mês)`,
    year: (amount, monthly) => `${amount} por ano (${monthly}/mês)`,
  },
};

const EN = {
  names: { free: 'Free', plus: 'Plus', pro: 'Pro', ultra: 'Ultra' },
  taglines: {
    free: 'To try it with one subject.',
    plus: 'To study every week.',
    pro: 'For several subjects and the advanced tutor.',
    ultra: 'For heavy use of the tutor and maps.',
  },
  featured: 'Most popular',
  periodLabel: 'Billing period',
  periods: { month: 'Monthly', quarter: 'Quarterly', semester: '6 months', year: 'Yearly' }, // app
  periodSave: (p) => `−${p}%`, // app
  periodSaveA11y: (p) => `You save ${p}% compared with monthly`, // app
  noSaving: 'Base price', // app
  bestValue: 'Best value', // app
  bestValueLong: 'Best value · lowest price per month', // app
  periodIntro: 'The longer the period, the less you pay per month. AI credits renew every month, on every period.', // app
  perMonth: '/month',
  equivalentA11y: (v) => `Equivalent to ${v} a month`, // app
  billed: {
    month: (v) => `Billed ${v} every month`,
    quarter: (v) => `Billed ${v} every 3 months`,
    semester: (v) => `Billed ${v} every 6 months`,
    year: (v) => `Billed ${v} once a year`,
  }, // app
  save: (p, instead, price) => `You save ${p}% compared with monthly (${instead} → ${price})`, // app
  renews: {
    month: (v) => `Renews automatically every month, for ${v}, until you cancel. If you cancel, you keep access until the end of the month you paid for.`,
    quarter: (v) => `Renews automatically every 3 months, for ${v}, until you cancel. If you cancel, you keep access until the end of the period you paid for.`,
    semester: (v) => `Renews automatically every 6 months, for ${v}, until you cancel. If you cancel, you keep access until the end of the period you paid for.`,
    year: (v) => `Renews automatically every year, for ${v}, until you cancel. If you cancel, you keep access until the end of the year you paid for.`,
  }, // app
  creditsMonthly: 'AI credits renew every month, not only at the end of the period', // app
  free: '€0',
  freeNote: 'No payment',
  credits: (c, w) =>
    w === 'once'
      ? `${c} AI credits (once), for the tutor, exercises, maps and exams`
      : `${c} AI credits a month, for the tutor, exercises, maps and exams`,
  aeTrial: (c) => `With your student association’s code: a free month with ${c} AI credits`,
  tableFreeCredits: (c, ae) => `${c} (once), or ${ae} in the free month with your student association’s code`,
  equivalent: (m, p) => `Enough for ≈ ${m} tutor messages in Fast mode or ≈ ${p} map pages`,
  freeIndex: (n) => `The full index of your first document uses no credits (up to ≈ ${n} pages): the credits go to the chapters`, // app
  exams: (n) => (n === 0 ? 'No AI exam simulations' : `${n} AI exam ${n === 1 ? 'simulation' : 'simulations'} per month`),
  advanced: 'Advanced tutor mode',
  base: 'Subject Map, lessons, flashcards, quizzes, exam mode and the Agenda',
  cta: { free: 'Start for free', paid: (n) => `Choose ${n}` },
  noScript: 'Showing yearly prices. The prices for the other periods are in the “What each plan includes” table further down.',
  note: 'The price per month shown is the amount billed divided by the months in the period, for comparison only. Prices include VAT.',
  seasonEnded: 'Passe Época is no longer sold. If you already have one, you keep it until it ends.',
  tableSave: (p) => `save ${p}%`,
  tablePrice: {
    month: (amount) => `${amount}/month`,
    quarter: (amount, monthly) => `${amount} every 3 months (${monthly}/month)`,
    semester: (amount, monthly) => `${amount} every 6 months (${monthly}/month)`,
    year: (amount, monthly) => `${amount} a year (${monthly}/month)`,
  },
};

export const PLAN_COPY = { pt: PT, en: EN };

/**
 * One card's text, in the order the app's plans screen lists the facts. `facts` holds what every period shares;
 * `periods` (paid plans only) holds, per billing period, the price block and the full list of facts shown when
 * that period is chosen: the shared facts, how it renews and is cancelled, and that credits still renew monthly.
 */
export function planCard(code, locale) {
  const t = PLAN_COPY[locale];
  const p = PLAN_FACTS[code];
  const facts = [
    t.base,
    t.credits(count(p.credits, locale), p.creditWindow),
    // Free: or 2 500 credits in the free month a student association's code gives.
    ...(p.prices ? [] : [t.aeTrial(count(AE_TRIAL_CREDITS, locale))]),
    t.equivalent(count(tutorMessages(p.credits), locale), count(planMapPages(code), locale)),
    t.exams(p.exams),
  ];
  // PAG-10: on Free the first document's index uses no credits, like the app's card.
  // After the AE free-month line (4: base, credits, AE month, equivalent).
  if (code === 'free') facts.splice(4, 0, t.freeIndex(freeIndexPages()));
  if (p.advanced) facts.push(t.advanced);
  const periods = p.prices ? Object.fromEntries(PERIODS.map((period) => [period, periodOffer(code, period, locale, facts)])) : null;
  return { code, name: t.names[code], tagline: t.taglines[code], facts, periods, plan: p };
}

/** A paid plan on one billing period: what PeriodPrice and periodFacts() show in the app. */
function periodOffer(code, period, locale, sharedFacts) {
  const t = PLAN_COPY[locale];
  const prices = PLAN_FACTS[code].prices;
  const charged = euros(prices[period], locale);
  const percent = savingsPercent(prices, period);
  const renews = t.renews[period](charged);
  return {
    period,
    best: code === BEST_VALUE_PLAN && period === bestValuePeriod(),
    equivalent: euros(monthlyEquivalentCents(prices[period], period), locale),
    charged,
    billed: t.billed[period](charged),
    save: percent > 0 ? t.save(percent, euros(monthlyTotalCents(prices, period), locale), charged) : null,
    renews,
    facts: [...sharedFacts, renews, ...(period === 'month' ? [] : [t.creditsMonthly])],
  };
}

/* ---------- Pricing pages (/planos/ and /en/pricing/) ---------- */

const APP = 'https://microgrind.app/app/';

const monthlyPrice = (code, locale) => euros(PLAN_FACTS[code].prices.month, locale);
const periodPrice = (code, period, locale) => euros(PLAN_FACTS[code].prices[period], locale);
const periodEquivalent = (code, period, locale) => euros(monthlyEquivalentCents(PLAN_FACTS[code].prices[period], period), locale);

function periodRowLabel(locale, period) {
  const t = PLAN_COPY[locale];
  const save = periodSavingsPercent(period);
  return save > 0 ? `${t.periods[period]} (${t.tableSave(save)})` : t.periods[period];
}

function priceRow(locale, period) {
  const t = PLAN_COPY[locale];
  return PLAN_ORDER.map((code) => {
    if (!PLAN_FACTS[code].prices) return period === 'month' ? t.free : '—';
    return t.tablePrice[period](periodPrice(code, period, locale), periodEquivalent(code, period, locale));
  });
}

function creditsRow(locale) {
  return PLAN_ORDER.map((code) => {
    const p = PLAN_FACTS[code];
    const c = count(p.credits, locale);
    if (p.creditWindow === 'once') return PLAN_COPY[locale].tableFreeCredits(c, count(AE_TRIAL_CREDITS, locale));
    return locale === 'en' ? `${c} a month` : `${c} por mês`;
  });
}

function equivalentRow(locale) {
  return PLAN_ORDER.map((code) => {
    const p = PLAN_FACTS[code];
    const m = count(tutorMessages(p.credits), locale);
    const pg = count(planMapPages(code), locale);
    return locale === 'en'
      ? `≈ ${m} tutor messages in Fast mode or ≈ ${pg} map pages`
      : `≈ ${m} mensagens do tutor no modo Rápido ou ≈ ${pg} páginas de mapa`;
  });
}

function examRow(locale) {
  return PLAN_ORDER.map((code) => (locale === 'en' ? `${PLAN_FACTS[code].exams} per month` : `${PLAN_FACTS[code].exams} por mês`));
}

function marks(locale, test) {
  const yes = locale === 'en' ? 'Included' : 'Incluído';
  const no = locale === 'en' ? 'Not included' : 'Não incluído';
  return PLAN_ORDER.map((code) => {
    const on = test(code, PLAN_FACTS[code]);
    return { kind: 'mark', value: on ? 'yes' : 'no', label: on ? yes : no };
  });
}

function link(locale, key, text) {
  return [{ href: featureHref(locale, key), text }];
}

function planTable(locale) {
  const names = PLAN_ORDER.map((code) => PLAN_COPY[locale].names[code]);
  const pt = locale === 'pt';
  return {
    type: 'table',
    variant: 'advantage',
    caption: pt ? 'O que inclui cada plano da MicroGrind' : 'What each MicroGrind plan includes',
    headers: [pt ? 'Plano' : 'Plan', ...names],
    rows: [
      ...PERIODS.map((period) => [periodRowLabel(locale, period), ...priceRow(locale, period)]),
      [link(locale, 'map', pt ? 'Mapa da matéria' : 'Subject Map'), ...marks(locale, () => true)],
      [link(locale, 'lessons', pt ? 'Lições' : 'Lessons'), ...marks(locale, () => true)],
      [link(locale, 'flashcards', 'Flashcards'), ...marks(locale, () => true)],
      [link(locale, 'quiz', 'Quizzes'), ...marks(locale, () => true)],
      [pt ? 'Créditos de IA' : 'AI credits', ...creditsRow(locale)],
      [pt ? 'Dá para (um ou outro)' : 'Enough for (one or the other)', ...equivalentRow(locale)],
      [link(locale, 'tutor', pt ? 'Tutor IA' : 'AI Tutor'), ...marks(locale, () => true)],
      [pt ? 'Modo avançado do tutor' : 'Advanced tutor mode', ...marks(locale, (_, p) => p.advanced)],
      [link(locale, 'exam', pt ? 'Simulações de exame com IA' : 'AI exam simulations'), ...examRow(locale)],
    ],
  };
}

export const pricingPair = { pt: '/planos/', en: '/en/pricing/' };

const save = (period) => periodSavingsPercent(period);

export const pricingPages = [
  {
    id: 'planos',
    kind: 'pricing',
    wide: true,
    locale: 'pt',
    path: pricingPair.pt,
    ptPath: pricingPair.pt,
    enPath: pricingPair.en,
    title: 'Planos e preços | MicroGrind',
    description: `Planos da MicroGrind: Grátis, Plus (${monthlyPrice('plus', 'pt')}/mês), Pro (${monthlyPrice('pro', 'pt')}/mês) e Ultra (${monthlyPrice('ultra', 'pt')}/mês). No anual poupas ${save('year')}%: desde ${euros(cheapestMonthlyCents(), 'pt')}/mês.`,
    kicker: 'Planos e preços',
    h1: 'Planos e preços',
    lede:
      'Começa grátis. Quando precisares de mais créditos de IA ou de simulações de exame com IA, escolhes um plano. Os preços e os limites são os mesmos que vês no ecrã Planos da app.',
    blocks: [
      { type: 'plans' },
      { type: 'h2', text: 'O que inclui cada plano' },
      planTable('pt'),
      {
        type: 'p',
        text: 'O mapa da matéria, as lições, os flashcards, os quizzes, o tutor, o modo exame com as questões do teu mapa e a Agenda estão em todos os planos. O que muda são os créditos de IA, um só saldo para o tutor, os exercícios, os mapas, os podcasts, os exames com IA e o assistente da Agenda, e as simulações de exame com IA.',
      },
      { type: 'h2', text: 'Funcionalidades' },
      {
        type: 'list',
        ordered: false,
        items: [
          [{ href: featureHref('pt', 'map'), text: 'Mapa da matéria' }, { text: ': a tua disciplina em capítulos e lições, a partir do teu material.' }],
          [{ href: featureHref('pt', 'lessons'), text: 'Lições' }, { text: ': lições curtas, pela ordem que quiseres, com um checkpoint em cada capítulo.' }],
          [{ href: featureHref('pt', 'podcast'), text: 'Podcast' }, { text: ': cada capítulo explicado a duas vozes, com transcrição.' }],
          [{ href: featureHref('pt', 'flashcards'), text: 'Flashcards' }, { text: ': cartões gerados a partir dos teus tópicos.' }],
          [{ href: featureHref('pt', 'quiz'), text: 'Quizzes' }, { text: ': perguntas sobre o teu documento, com explicação.' }],
          [{ href: featureHref('pt', 'exam'), text: 'Simulação de exame' }, { text: ': com tempo, como no dia do teste, na app ou em papel.' }],
          [{ href: featureHref('pt', 'tutor'), text: 'Tutor IA' }, { text: ': pergunta o que não percebeste, sobre a tua matéria.' }],
          [{ href: featureHref('pt', 'agenda'), text: 'Agenda' }, { text: ': sessões curtas encaixadas no teu horário, à volta dos testes.' }],
        ],
      },
      {
        type: 'faq',
        title: 'Perguntas sobre planos',
        items: [
          {
            q: 'Quanto custa a MicroGrind?',
            a: `Há um plano Grátis. O Plus custa ${monthlyPrice('plus', 'pt')} por mês, o Pro ${monthlyPrice('pro', 'pt')} por mês e o Ultra ${monthlyPrice('ultra', 'pt')} por mês. Nos períodos mais longos pagas menos por mês: face ao mensal, poupas ${save('quarter')}% no trimestral, ${save('semester')}% no semestral e ${save('year')}% no anual. No anual, o Plus fica a ${periodEquivalent('plus', 'year', 'pt')} por mês (${periodPrice('plus', 'year', 'pt')} por ano), o Pro a ${periodEquivalent('pro', 'year', 'pt')} por mês (${periodPrice('pro', 'year', 'pt')} por ano) e o Ultra a ${periodEquivalent('ultra', 'year', 'pt')} por mês (${periodPrice('ultra', 'year', 'pt')} por ano).`,
          },
          {
            q: 'Como funcionam o mensal, o trimestral, o semestral e o anual?',
            a: 'Escolhes pagar todos os meses, a cada 3 meses, a cada 6 meses ou uma vez por ano. O preço por mês em destaque é o valor cobrado a dividir pelos meses do período, só para comparar: pagas o valor do período de uma vez e a subscrição renova automaticamente no fim de cada período, até cancelares. Em qualquer período, os créditos de IA renovam todos os meses, e não só no fim do período.',
          },
          {
            q: 'O que são os créditos de IA?',
            a: `Um só saldo para o tutor, os exercícios, os mapas, os podcasts, os exames com IA e o assistente da Agenda. Cada pedido gasta o que custa: em média, uma mensagem do tutor no modo Rápido gasta cerca de ${tutorCreditsText('pt')} créditos e uma página de mapa cerca de ${creditsPerMapPage()} (o índice e o capítulo). No Grátis, o índice do teu primeiro documento não gasta créditos, até ≈ ${freeIndexPages()} páginas. Antes de gerares um mapa, um capítulo ou um podcast, a app mostra quantos créditos vai usar. Encaixar e reorganizar as sessões da Agenda não gasta créditos.`,
          },
          {
            q: 'Os créditos que não uso passam para o mês seguinte?',
            a: 'Não. No Plus, no Pro e no Ultra, o saldo volta ao total todos os meses, em qualquer período: mensal, trimestral, semestral ou anual. No Grátis, os créditos são para usar uma vez. Os do mês grátis com o código da tua associação de estudantes expiram no fim desse mês.',
          },
          {
            q: 'Posso cancelar?',
            a: 'Sim. O Plus, o Pro e o Ultra renovam automaticamente até cancelares. Se cancelares, o acesso mantém-se até ao fim do período pago. Gere a subscrição no ecrã Planos da app.',
          },
          {
            q: 'Onde compro um plano?',
            a: 'No ecrã Planos da MicroGrind, aberta no navegador em microgrind.app/app. O pagamento é feito pelo Stripe e o recibo segue para o email da tua conta.',
          },
          AE_FAQ.pt,
        ],
      },
      { type: 'cta', href: APP, label: 'Começar grátis em microgrind.app' },
    ],
  },
  {
    id: 'pricing',
    kind: 'pricing',
    wide: true,
    locale: 'en',
    path: pricingPair.en,
    ptPath: pricingPair.pt,
    enPath: pricingPair.en,
    title: 'Plans and pricing | MicroGrind',
    description: `MicroGrind plans: Free, Plus (${monthlyPrice('plus', 'en')}/month), Pro (${monthlyPrice('pro', 'en')}/month) and Ultra (${monthlyPrice('ultra', 'en')}/month). Save ${save('year')}% on yearly billing: from ${euros(cheapestMonthlyCents(), 'en')}/month.`,
    kicker: 'Plans and pricing',
    h1: 'Plans and pricing',
    lede:
      'Start for free. When you need more AI credits or AI exam simulations, pick a plan. Prices and limits are the same ones you see on the Plans screen in the app.',
    blocks: [
      { type: 'plans' },
      { type: 'h2', text: 'What each plan includes' },
      planTable('en'),
      {
        type: 'p',
        text: 'The Subject Map, lessons, flashcards, quizzes, the tutor, exam mode with the questions in your map and the Agenda are on every plan. What changes are the AI credits, one balance for the tutor, exercises, maps, podcasts, AI exams and the Agenda assistant, and the AI exam simulations.',
      },
      { type: 'h2', text: 'Features' },
      {
        type: 'list',
        ordered: false,
        items: [
          [{ href: featureHref('en', 'map'), text: 'Subject Map' }, { text: ': your subject in chapters and lessons, from your own material.' }],
          [{ href: featureHref('en', 'lessons'), text: 'Lessons' }, { text: ': short lessons, in any order, with a checkpoint for each chapter.' }],
          [{ href: featureHref('en', 'podcast'), text: 'Podcast' }, { text: ': each chapter talked through by two voices, with a transcript.' }],
          [{ href: featureHref('en', 'flashcards'), text: 'Flashcards' }, { text: ': cards built from your topics.' }],
          [{ href: featureHref('en', 'quiz'), text: 'Quizzes' }, { text: ': questions about your document, with explanations.' }],
          [{ href: featureHref('en', 'exam'), text: 'Mock exams' }, { text: ': against the clock, like on test day, in the app or on paper.' }],
          [{ href: featureHref('en', 'tutor'), text: 'AI Tutor' }, { text: ': ask about whatever didn’t click, on your material.' }],
          [{ href: featureHref('en', 'agenda'), text: 'Agenda' }, { text: ': short sessions fitted into your timetable, around your tests.' }],
        ],
      },
      {
        type: 'faq',
        title: 'Questions about plans',
        items: [
          {
            q: 'How much does MicroGrind cost?',
            a: `There is a Free plan. Plus is ${monthlyPrice('plus', 'en')} a month, Pro ${monthlyPrice('pro', 'en')} a month and Ultra ${monthlyPrice('ultra', 'en')} a month. Longer periods cost less per month: compared with monthly, you save ${save('quarter')}% on quarterly, ${save('semester')}% on 6-month and ${save('year')}% on yearly billing. On yearly billing, Plus works out at ${periodEquivalent('plus', 'year', 'en')} a month (${periodPrice('plus', 'year', 'en')} a year), Pro at ${periodEquivalent('pro', 'year', 'en')} a month (${periodPrice('pro', 'year', 'en')} a year) and Ultra at ${periodEquivalent('ultra', 'year', 'en')} a month (${periodPrice('ultra', 'year', 'en')} a year).`,
          },
          {
            q: 'How do monthly, quarterly, 6-month and yearly billing work?',
            a: 'You choose to pay every month, every 3 months, every 6 months or once a year. The price per month shown is the amount billed divided by the months in the period, for comparison only: you pay the period’s amount in one go, and your subscription renews automatically at the end of each period until you cancel. On every period, AI credits renew every month, not only at the end of the period.',
          },
          {
            q: 'What are AI credits?',
            a: `One balance for the tutor, exercises, maps, podcasts, AI exams and the Agenda assistant. Each request uses what it costs: on average, a tutor message in Fast mode uses about ${tutorCreditsText('en')} credits and a map page about ${creditsPerMapPage()} (its index and its chapter). On Free, the index of your first document uses no credits, up to about ${freeIndexPages()} pages. Before you generate a map, a chapter or a podcast, the app shows how many credits it will use. Fitting and re-planning your Agenda sessions uses no credits.`,
          },
          {
            q: 'Do unused credits carry over to the next month?',
            a: 'No. On Plus, Pro and Ultra, the balance goes back to the full amount every month, on every period: monthly, quarterly, every 6 months or yearly. On Free, the credits are for one-time use. Those from the free month with your student association’s code expire when that month ends.',
          },
          {
            q: 'Can I cancel?',
            a: 'Yes. Plus, Pro and Ultra renew automatically until you cancel. If you cancel, you keep access until the end of the period you paid for. Manage your subscription on the Plans screen in the app.',
          },
          {
            q: 'Where do I buy a plan?',
            a: 'On the Plans screen in MicroGrind, opened in your browser at microgrind.app/app. Payment is handled by Stripe and the receipt goes to your account email.',
          },
          AE_FAQ.en,
        ],
      },
      { type: 'cta', href: APP, label: 'Start for free at microgrind.app' },
    ],
  },
];
