/**
 * The single comparison page: /comparar/ and /en/compare/.
 * Competitor cells come from the verified matrix of 6 Nov 2026 (copy hub, Duarte check).
 * MicroGrind cells and prices follow product decisions of 6 Nov 2026 (Tiago):
 * every MicroGrind row is ✓, the community-library row was dropped, and a price row
 * shows each app's cheapest paid plan from public sources (they vary by country and store).
 * The old /vs-* pages redirect here (see VS_REDIRECT_RULES in render.mjs).
 * MicroGrind's prices come from plans.mjs (the 2026 catalog): the cheapest paid price per month is Plus on yearly
 * billing, and Plus on monthly billing is the price without a commitment.
 */
import { PLAN_FACTS, cheapestBilled, cheapestMonthlyCents, euros } from './plans.mjs';
import { WHOLE_SUBJECT_FAQ } from './whole-subject.mjs';

const FROM_PT = euros(cheapestMonthlyCents(), 'pt');
const FROM_EN = euros(cheapestMonthlyCents(), 'en');
// PAG-11 (D23): the amount charged goes next to the price per month.
const BILLED_PT = cheapestBilled('pt');
const BILLED_EN = cheapestBilled('en');
const PLUS_PT = euros(PLAN_FACTS.plus.prices.month, 'pt');
const PLUS_EN = euros(PLAN_FACTS.plus.prices.month, 'en');
export const COMPARE_COLUMNS = ['Quizlet', 'Knowunity', 'Gemini Notebook', 'Anki', 'Astra AI', 'MicroGrind'];

export const comparePair = { pt: '/comparar/', en: '/en/compare/' };

/** Old one-to-one comparison pages, now redirected to the comparison page. */
export const RETIRED_VS_SLUGS = ['vs-quizlet', 'vs-studingo', 'vs-knowunity', 'vs-notebooklm', 'vs-anki', 'vs-astra-ai'];

const Y = 'yes';
const N = 'no';
// Looked for on the official pages and not found (30 Dec 2026): the table shows «–» and the note under it says what it means.
const U = 'unknown';

// Columns follow COMPARE_COLUMNS. Order: Quizlet, Knowunity, Gemini Notebook, Anki, Astra AI, MicroGrind.
const ROWS = [
  {
    pt: 'Mapa da matéria: a estrutura da disciplina a partir do teu material',
    en: 'Subject Map: your subject’s structure, built from your own material',
    marks: [N, N, N, N, N, Y],
  },
  {
    pt: 'Vês os capítulos, tópicos e conceitos antes de praticar',
    en: 'See chapters, topics and concepts before you practise',
    marks: [N, N, N, N, N, Y],
  },
  {
    pt: 'Carregas PDF, sebenta, slides ou apontamentos',
    en: 'Upload PDFs, course packs, slides or notes',
    marks: [Y, Y, Y, N, Y, Y],
  },
  {
    pt: 'Tutor IA que responde sobre o teu material',
    en: 'AI tutor that answers questions about your own material',
    // Quizlet: Ask Quizlet is only for users in the United States (help.quizlet.com, «Studying with Ask Quizlet», 30/12/2026).
    marks: [N, Y, Y, N, Y, Y],
  },
  {
    pt: 'Podcasts criados a partir do teu material',
    en: 'Podcasts made from your own material',
    marks: [U, U, Y, N, Y, Y],
  },
  {
    pt: 'Flashcards e perguntas de prática',
    en: 'Flashcards and practice questions',
    marks: [Y, Y, Y, Y, Y, Y],
  },
  {
    pt: 'Repetição espaçada',
    en: 'Spaced repetition',
    // Quizlet: on its website, not in the app (help.quizlet.com, «Studying with Spaced Repetition», 29/12/2026).
    marks: [Y, U, U, Y, U, Y],
  },
  {
    pt: 'Funciona no browser, sem instalar nada no computador',
    en: 'Works in the browser, nothing to install on your computer',
    marks: [Y, Y, Y, N, Y, Y],
  },
  {
    pt: 'Mapa visual da matéria a partir das tuas fontes',
    en: 'Visual map of your material, built from your sources',
    marks: [N, N, Y, N, N, Y],
  },
  {
    pt: 'Modo teste e simulações de exame',
    en: 'Test mode and mock exams',
    marks: [Y, Y, N, N, Y, Y],
  },
];

// Each app's price for the same period, side by side: a yearly price per month next to a monthly one is not a fair
// comparison. Portuguese App Store on 30 Dec 2026 (Google AI Plus: gemini.google; Anki is free outside the iPhone).
const PRICES = {
  month: {
    pt: ['9,99 € (Plus)', '15,99 € (Lite)', '4,99 € (Google AI Plus)', 'Grátis · iPhone: 29,99 €, uma só vez', '24,00 € (Plus)', `${PLUS_PT} (Plus) · 1.º mês grátis, com cartão`],
    en: ['€9.99 (Plus)', '€15.99 (Lite)', '€4.99 (Google AI Plus)', 'Free · iPhone: €29.99, one-off', '€24.00 (Plus)', `${PLUS_EN} (Plus) · first month free, with a card`],
  },
  year: {
    pt: ['≈ 3,75 € (44,99 € por ano)', '≈ 4,17 € (49,99 € por ano)', '–', '–', '≈ 10,00 € (119,99 € por ano)', `${FROM_PT} (${BILLED_PT})`],
    en: ['≈ €3.75 (€44.99 a year)', '≈ €4.17 (€49.99 a year)', '–', '–', '≈ €10.00 (€119.99 a year)', `${FROM_EN} (${BILLED_EN})`],
  },
};
const PRICE_ROWS = {
  month: { pt: 'Plano pago mais barato, pago ao mês', en: 'Cheapest paid plan, billed monthly' },
  year: { pt: 'O mesmo plano pago ao ano, por mês', en: 'The same plan billed yearly, per month' },
};

function mark(value, locale) {
  const label = { yes: { pt: 'Sim', en: 'Yes' }, no: { pt: 'Não', en: 'No' }, unknown: { pt: 'Não encontrado', en: 'Not found' } }[value][locale];
  return { kind: 'mark', value, label };
}

function table(locale) {
  const pt = locale === 'pt';
  const rows = ROWS.map((row) => [row[locale], ...row.marks.map((value) => mark(value, locale))]);
  for (const period of ['month', 'year']) rows.push([PRICE_ROWS[period][locale], ...PRICES[period][locale].map((text) => ({ kind: 'price', text }))]);
  return {
    type: 'table',
    variant: 'hub',
    caption: pt ? 'Comparação de apps de estudo' : 'Study app comparison',
    headers: [pt ? 'Funcionalidade' : 'Feature', ...COMPARE_COLUMNS],
    rows,
  };
}

const SOURCES = {
  pt: [
    { text: 'Preços vistos a 30 de dezembro de 2026, na App Store portuguesa ou no site oficial: ' },
    { href: 'https://apps.apple.com/pt/app/quizlet-flashcards/id546473125', text: 'Quizlet' },
    { text: ', ' },
    { href: 'https://apps.apple.com/pt/app/knowunity/id1484296272', text: 'Knowunity' },
    { text: ', ' },
    { href: 'https://gemini.google/pt/subscriptions/?hl=pt-PT', text: 'Google AI Plus' },
    { text: ', ' },
    { href: 'https://apps.ankiweb.net/', text: 'Anki' },
    { text: ', ' },
    { href: 'https://apps.apple.com/pt/app/astra-ai-estudos-exames/id6751030141', text: 'Astra AI' },
    { text: '. A App Store não diz o período dos preços da Quizlet: tomámos 9,99 € por mês e 44,99 € por ano. Variam por país, loja e promoções: confirma no site oficial. «–» quer dizer que não encontrámos a informação nas páginas oficiais. O chat da Quizlet só está disponível nos Estados Unidos. Gemini Notebook é o antigo NotebookLM, da Google; Astra AI é a app de astra-ai.co.' },
  ],
  en: [
    { text: 'Prices seen on 30 December 2026, on the Portuguese App Store or the official site: ' },
    { href: 'https://apps.apple.com/pt/app/quizlet-flashcards/id546473125', text: 'Quizlet' },
    { text: ', ' },
    { href: 'https://apps.apple.com/pt/app/knowunity/id1484296272', text: 'Knowunity' },
    { text: ', ' },
    { href: 'https://gemini.google/pt/subscriptions/?hl=pt-PT', text: 'Google AI Plus' },
    { text: ', ' },
    { href: 'https://apps.ankiweb.net/', text: 'Anki' },
    { text: ', ' },
    { href: 'https://apps.apple.com/pt/app/astra-ai-estudos-exames/id6751030141', text: 'Astra AI' },
    { text: '. The App Store does not say which period Quizlet’s prices are for: we took €9.99 a month and €44.99 a year. They vary by country, store and promotion: check the official site. “–” means we did not find it on the official pages. Quizlet’s chat is only available in the United States. Gemini Notebook is the former NotebookLM, by Google; Astra AI is the app at astra-ai.co.' },
  ],
};

const COPY = {
  pt: {
    path: '/comparar/',
    title: 'Comparar apps de estudo: Quizlet, Anki e mais | MicroGrind',
    description:
      'MicroGrind, Quizlet, Knowunity, Gemini Notebook, Anki e Astra AI lado a lado: o que cada app faz e quanto custa o plano pago mais barato.',
    kicker: 'Comparar',
    h1: 'Comparar apps de estudo',
    lede: `Seis apps de estudo lado a lado: o que cada uma faz e quanto custa o plano pago mais barato. A MicroGrind junta num só sítio o mapa da matéria, as lições, o tutor IA, os flashcards, os podcasts e as simulações de exame, a partir do teu material. Começa com um mês grátis, com um cartão registado; os planos pagos começam em ${FROM_PT}/mês (${BILLED_PT}).`,
    tableTitle: 'Tabela de comparação',
    whyTitle: 'Porque escolher a MicroGrind',
    why: [
      [{ strong: true, text: 'A cadeira inteira.' }, { text: ' Vês a disciplina toda, capítulo a capítulo, antes de estudar a primeira página.' }],
      [{ strong: true, text: 'Um tutor que conhece a tua matéria.' }, { text: ' A qualquer hora, explica-te o que não percebeste a partir dos teus ficheiros e mostra o ficheiro e a página.' }],
      [{ strong: true, text: 'Treino a sério para o exame.' }, { text: ' Escreves respostas e a IA avalia-as, fazes simulações com o tempo contado e voltas aos teus pontos fracos.' }],
      [{ strong: true, text: 'Tudo no mesmo sítio.' }, { text: ' Lições, flashcards com repetição espaçada, quizzes, podcasts e simulações de exame, a partir do teu material.' }],
      [{ strong: true, text: 'Um mês grátis para começar.' }, { text: ` Registas um cartão e só pagas depois, se não cancelares antes. Planos pagos desde ${FROM_PT}/mês (${BILLED_PT}), na web e no telemóvel.` }],
    ],
    faqTitle: 'Perguntas frequentes',
    faq: [
      WHOLE_SUBJECT_FAQ.pt,
      { q: 'Quanto custa a MicroGrind?', a: `Começas com um mês grátis, com um cartão registado. Os planos pagos começam em ${FROM_PT}/mês (Plus, no anual: ${BILLED_PT}) ou ${PLUS_PT} no mensal. Abre a app em microgrind.app, na web ou no telemóvel.` },
      {
        q: 'Qual é a diferença entre a MicroGrind e a Astra AI?',
        a: `As duas têm tutor IA, flashcards, podcasts e simulações de exame a partir do teu material. A MicroGrind é feita para o ensino superior: organiza a cadeira inteira no mapa da matéria, em capítulos e lições. O tutor explica-te cada tópico a partir dos teus ficheiros e mostra o ficheiro e a página, para confirmares. A IA avalia as respostas que escreves e, nos planos pagos, corrige os casos práticos das simulações. Os flashcards têm revisão espaçada. A Astra AI também é para o 3.º ciclo e o secundário, está na App Store e na Google Play e anuncia treino de exames orais. Pagas ao mês, a MicroGrind custa desde ${PLUS_PT} e a Astra AI 24,00 € (App Store portuguesa, 30 de dezembro de 2026).`,
      },
      {
        q: 'Os preços das outras apps são exatos?',
        a: 'São o plano pago mais barato que encontrámos na App Store portuguesa ou no site oficial a 30 de dezembro de 2026. Mudam com o país, a loja e as promoções, por isso confirma sempre no site oficial de cada app.',
      },
      {
        q: 'O mapa da matéria é um mapa mental?',
        a: 'Não. Um mapa mental é um diagrama livre. O mapa da matéria organiza a tua disciplina em capítulos, tópicos, conceitos e relações a partir do material que carregas, e é a base das lições, dos flashcards e das perguntas.',
      },
      {
        q: 'Posso usar a MicroGrind com outra app?',
        a: 'Sim. Podes estudar a estrutura da disciplina na MicroGrind e continuar a usar outra app para o que precisares.',
      },
      { q: 'Que ficheiros posso carregar?', a: 'PDF, Word, texto e fotografias dos teus apontamentos. O mapa da matéria constrói-se a partir do ficheiro que carregas.' },
    ],
    cta: [{ text: 'Começa em ' }, { href: 'https://microgrind.app/app/', text: 'microgrind.app' }, { text: ' ou lê o que é o ' }, { href: 'https://microgrind.app/mapa-da-materia/', text: 'mapa da matéria' }, { text: '.' }],
  },
  en: {
    path: '/en/compare/',
    title: 'Compare study apps: Quizlet, Anki and more | MicroGrind',
    description:
      'MicroGrind, Quizlet, Knowunity, Gemini Notebook, Anki and Astra AI side by side: what each app does and what its cheapest paid plan costs.',
    kicker: 'Compare',
    h1: 'Compare study apps',
    lede: `Six study apps side by side: what each one does and what its cheapest paid plan costs. MicroGrind brings together a Subject Map, lessons, an AI tutor, flashcards, podcasts and mock exams, all from your own material. Start with a free month, with a card on file; paid plans start at ${FROM_EN}/month (${BILLED_EN}).`,
    tableTitle: 'Comparison table',
    whyTitle: 'Why MicroGrind',
    why: [
      [{ strong: true, text: 'The whole subject.' }, { text: ' See all of it, chapter by chapter, before you study the first page.' }],
      [{ strong: true, text: 'A tutor that knows your material.' }, { text: ' At any hour, it explains what you did not understand from your own files and shows the file and page.' }],
      [{ strong: true, text: 'Real exam practice.' }, { text: ' Write answers and the AI assesses them, sit mock exams against the clock and go back to your weak points.' }],
      [{ strong: true, text: 'All in one place.' }, { text: ' Lessons, flashcards with spaced repetition, quizzes, podcasts and mock exams, built from your own material.' }],
      [{ strong: true, text: 'A free month to start.' }, { text: ` You add a card and only pay afterwards, unless you cancel before. Paid plans from ${FROM_EN}/month (${BILLED_EN}), on the web and on your phone.` }],
    ],
    faqTitle: 'Common questions',
    faq: [
      WHOLE_SUBJECT_FAQ.en,
      { q: 'How much does MicroGrind cost?', a: `You start with a free month, with a card on file. Paid plans start at ${FROM_EN}/month (Plus: ${BILLED_EN}) or ${PLUS_EN} billed monthly. Open the app at microgrind.app, on the web or on your phone.` },
      {
        q: 'What is the difference between MicroGrind and Astra AI?',
        a: `Both have an AI tutor, flashcards, podcasts and mock exams from your own material. MicroGrind is made for higher education: it organises the whole subject into a Subject Map, in chapters and lessons. Its tutor explains each topic from your files and shows the file and page, so you can check. The AI assesses the answers you write and, on paid plans, marks the practical cases in mock exams. Its flashcards use spaced repetition. Astra AI is also for lower and upper secondary school, is on the App Store and Google Play and advertises oral exam practice. Billed monthly, MicroGrind starts at ${PLUS_EN} and Astra AI costs €24.00 (Portuguese App Store, 30 December 2026).`,
      },
      {
        q: 'Are the other apps’ prices exact?',
        a: 'They are the cheapest paid plan we found on the Portuguese App Store or the official site on 30 December 2026. They change by country, store and promotion, so always check each app’s official site.',
      },
      {
        q: 'Is the Subject Map a mind map?',
        a: 'No. A mind map is a free-form diagram. The Subject Map organises your subject into chapters, topics, concepts and how they connect, from the material you upload, and your lessons, flashcards and questions come from it.',
      },
      {
        q: 'Can I use MicroGrind alongside another app?',
        a: 'Yes. You can study your subject’s structure in MicroGrind and keep using another app for whatever else you need.',
      },
      { q: 'What can I upload?', a: 'PDFs, Word files, text and photos of your notes. The Subject Map is built from the file you upload.' },
    ],
    cta: [{ text: 'Start at ' }, { href: 'https://microgrind.app/app/', text: 'microgrind.app' }, { text: ' or read what the ' }, { href: 'https://microgrind.app/en/subject-map/', text: 'Subject Map' }, { text: ' is.' }],
  },
};

function page(locale) {
  const c = COPY[locale];
  return {
    id: `compare-${locale}`,
    locale,
    path: c.path,
    ptPath: comparePair.pt,
    enPath: comparePair.en,
    wide: true,
    title: c.title,
    description: c.description,
    kicker: c.kicker,
    h1: c.h1,
    lede: c.lede,
    blocks: [
      { type: 'h2', text: c.tableTitle },
      table(locale),
      { type: 'p', className: 'compare-note', parts: SOURCES[locale] },
      { type: 'h2', text: c.whyTitle },
      { type: 'list', ordered: false, items: c.why },
      { type: 'faq', title: c.faqTitle, items: c.faq },
      { type: 'cta', parts: c.cta },
    ],
  };
}

export const comparePages = [page('pt'), page('en')];

export const compareLinks = {
  pt: [{ heading: true, label: 'Comparações' }, { href: comparePair.pt, label: 'Comparar apps de estudo' }],
  en: [{ heading: true, label: 'Comparisons' }, { href: comparePair.en, label: 'Compare study apps' }],
};
