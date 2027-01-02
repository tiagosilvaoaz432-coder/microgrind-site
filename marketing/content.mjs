/**
 * Safe SEO copy (Bea, 5 Nov 2026, Tiago ~21:55 Europe/Lisbon), updated 21 Nov and 11 Dec 2026 to match the app.
 * Any course in higher education: CTeSP, licenciatura, mestrado, doutoramento (11 Dec 2026, Tiago). The app's
 * onboarding asks only about faculties, courses and cadeiras since 9 Dec 2026, so the site no longer says
 * «do ensino básico ao superior». The study guides for secondary school stay as they are; the free practice pages
 * (/praticar/, /en/practice/) were removed on 12 Dec 2026 and redirect to the guides.
 * Map lessons open in any order (MicroGrind PR #322). The Agenda replaced the test plan for new students.
 * Sessions: the student picks how many items to study (5, 10, 20 or a custom number), as in the app's
 * session setup. There is no minute picker, so the copy never says "you choose 5–25 minutes".
 * Niche pages /direito and /en/law are retired (redirect, do not link).
 * Lines marked [após OK Duarte] are not included: no exact-excerpt,
 * validation, "não inventa", or concept-mastery claims.
 * The comparison page (one table with every app) lives in compare.mjs, and the pages of the AI tutor, the mock exams
 * and the flashcards in feature-pages.mjs.
 * 30 Dec 2026 (Tiago): the message is studying the whole subject, and no longer «Sessões curtas. Progresso real.», which
 * made people and AI assistants take the app for quick revision only. 31 Dec 2026 (Tiago): the slogan is «Do primeiro dia,
 * ao dia de exame.» («Da sebenta ao exame.» lasted a day), and no page says «sessões curtas» any more, the Agenda included.
 * On its own the slogan has its comma; inside a sentence it goes without it («… do primeiro dia ao dia de exame»).
 */
import { PLAN_CREDITS, PODCAST_MINUTES } from '../lib/app-limits.mjs';
import { compareLinks, comparePages, comparePair } from './compare.mjs';
import { FEATURE_PAIRS, featurePages } from './feature-pages.mjs';
import { cheapestMonthlyCents, euros, planMapPagesText, pricingPages, pricingPair } from './plans.mjs';

export const ORIGIN = 'https://microgrind.app';
export const WEB_APP = 'https://microgrind.app/app/';
/** Sign-up screen of the web app (app/(auth)/register.tsx, served under /app/). */
export const REGISTER_URL = 'https://microgrind.app/app/register';
export const CONTACT_EMAIL = 'ola@microgrind.app';

export const PAIRS = [
  { pt: '/', en: '/en/' },
  { pt: '/privacidade/', en: '/en/privacy/' },
  { pt: '/eliminar-conta/', en: '/en/delete-account/' },
  { pt: '/mapa-da-materia/', en: '/en/subject-map/' },
  { pt: '/estudar-sebenta/', en: '/en/study-from-pdf/' },
  ...FEATURE_PAIRS,
  { pt: '/sobre/', en: '/en/about/' },
  { pt: '/instalar/', en: '/en/install/' },
  pricingPair,
  comparePair,
];

/** One line under the brand: footer, closing band and structured data. The app's sign-in screen has the same one. */
export const SLOGAN = {
  pt: 'Do primeiro dia, ao dia de exame.',
  en: 'From day one to exam day.',
};

export const DEFINITION = {
  pt: 'A MicroGrind é uma app de estudo com IA. Carregas a sebenta, o manual ou os slides e ela organiza a cadeira inteira no mapa da matéria, em capítulos e lições. Tiras dúvidas a qualquer hora com o tutor IA, revês com flashcards e podcasts, treinas com quizzes e testas-te com simulações de exame. Serve para qualquer curso do ensino superior.',
  en: 'MicroGrind is an AI study app. Upload your notes, textbook or slides and it organises the whole subject into a Subject Map, in chapters and lessons. Ask the AI tutor at any hour, review with flashcards and podcasts, practise with quizzes and test yourself with mock exams. Built for any course in higher education.',
};

export const MIND_MAP_FAQ = {
  pt: {
    q: 'É um mapa mental?',
    a: 'Não. Um mapa mental é um diagrama visual livre. O mapa da matéria organiza a tua disciplina em tópicos, conceitos, definições e relações, a partir do teu material. A MicroGrind usa essa estrutura para preparar as lições, os flashcards e as perguntas.',
  },
  en: {
    q: 'Is it a mind map?',
    a: 'No. A mind map is a free-form visual diagram. A Subject Map organises your subject into topics, concepts, definitions and how they connect, using your own material. MicroGrind uses that structure to prepare your lessons, flashcards and questions.',
  },
};

export const FILES_FAQ = {
  pt: {
    q: 'Que ficheiros posso carregar?',
    a: 'PDF, Word, texto e fotografias dos teus apontamentos. O mapa da matéria constrói-se a partir do ficheiro que carregas.',
  },
  en: {
    q: 'What can I upload?',
    a: 'PDFs, Word files, text and photos of your notes. The Subject Map is built from the file you upload.',
  },
};

export const WEB_FAQ = {
  pt: {
    q: 'Funciona na web e no telemóvel?',
    a: 'Sim. Abre na web ou instala a app no telemóvel.',
    parts: [
      { text: 'Sim. Abre na web ou ' },
      { text: 'instala a app no telemóvel', href: '/instalar/' },
      { text: '.' },
    ],
  },
  en: {
    q: 'Does it work on the web and on my phone?',
    a: 'Yes. Open it on the web, or install it on your phone.',
    parts: [
      { text: 'Yes. Open it on the web, or ' },
      { text: 'install it on your phone', href: '/en/install/' },
      { text: '.' },
    ],
  },
};

const PT_TABLE = {
  caption: 'Diferença entre um mapa mental e o mapa da matéria',
  headers: ['Aspeto', 'Mapa mental', 'Mapa da matéria (MicroGrind)'],
  rows: [
    ['Origem', 'Ideias livres', 'O teu documento (sebenta, manual, slides)'],
    ['Forma', 'Diagrama visual', 'Estrutura: tópicos → conceitos → definições → relações'],
    ['Para quê', 'Brainstorm, resumo visual', 'Gerar lições, flashcards e perguntas'],
  ],
};

const EN_TABLE = {
  caption: 'Difference between a mind map and a Subject Map',
  headers: ['Aspect', 'Mind map', 'Subject Map (MicroGrind)'],
  rows: [
    ['Source', 'Free ideas', 'Your document (notes, textbook, slides)'],
    ['Shape', 'Visual diagram', 'Structure: topics → concepts → definitions → relations'],
    ['Purpose', 'Brainstorming, visual summary', 'Building lessons, flashcards and questions'],
  ],
};

function faq(locale, title) {
  return {
    type: 'faq',
    title,
    items: [MIND_MAP_FAQ[locale], FILES_FAQ[locale], WEB_FAQ[locale]],
  };
}

const INSTALL_FAQ = {
  pt: [
    {
      q: 'Tenho de ir à App Store ou à Play Store?',
      a: 'Não. A MicroGrind é uma app web: instalas a partir do browser, em menos de um minuto, e entras com a mesma conta.',
    },
    {
      q: 'Não me aparece «Adicionar ao ecrã principal». E agora?',
      a: 'No iPhone, confirma que estás no Safari e não dentro de outra app, como o Instagram, o TikTok ou o WhatsApp. Se o botão Partilhar não estiver visível, toca primeiro em ⋯. No Android, usa o Google Chrome.',
    },
    {
      q: 'A app instalada é diferente da versão web?',
      a: 'É a mesma MicroGrind, com a mesma conta e o mesmo progresso. Abre pelo ícone, em ecrã inteiro, sem a barra do browser.',
    },
    {
      q: 'Recebo notificações com a app instalada?',
      a: 'Sim. Liga as notificações nas Definições da app para receberes o lembrete de estudo, mesmo com a app fechada. No iPhone e no iPad, só funcionam com o iOS 16.4 ou mais recente e com a MicroGrind aberta a partir do ecrã principal.',
    },
    {
      q: 'Como tiro a app do telemóvel?',
      a: 'Como qualquer outra app: mantém o ícone premido e escolhe Remover app (iPhone) ou Desinstalar (Android).',
    },
  ],
  en: [
    {
      q: 'Do I need the App Store or the Play Store?',
      a: 'No. MicroGrind is a web app: you install it from your browser in under a minute, and sign in with the same account.',
    },
    {
      q: 'I cannot see “Add to Home Screen”. What now?',
      a: 'On iPhone, make sure you are in Safari and not inside another app such as Instagram, TikTok or WhatsApp. If the Share button is hidden, tap ⋯ first. On Android, use Google Chrome.',
    },
    {
      q: 'Is the installed app different from the web version?',
      a: 'It is the same MicroGrind, with the same account and the same progress. It opens from its icon, full screen, without the browser bar.',
    },
    {
      q: 'Do I get notifications with the installed app?',
      a: 'Yes. Turn on notifications in the app\'s Settings to get your study reminder, even with the app closed. On iPhone and iPad, they only work on iOS 16.4 or later, with MicroGrind opened from the Home Screen.',
    },
    {
      q: 'How do I remove the app from my phone?',
      a: 'Like any other app: press and hold the icon, then choose Remove App (iPhone) or Uninstall (Android).',
    },
  ],
};

const installPages = [
  {
    id: 'instalar',
    locale: 'pt',
    path: '/instalar/',
    ptPath: '/instalar/',
    enPath: '/en/install/',
    kind: 'install',
    wide: true,
    title: 'Instalar a MicroGrind no iPhone e no Android | MicroGrind',
    description:
      'Como instalar a MicroGrind no telemóvel: no iPhone pelo Safari, no Android pelo Chrome, e no computador. Sem App Store nem Play Store, em menos de um minuto.',
    kicker: 'Instalar a app',
    h1: 'Instala a MicroGrind no telemóvel',
    lede: 'Sem App Store nem Play Store. Adicionas a app ao ecrã principal a partir do browser, em menos de um minuto, e abres a MicroGrind como qualquer outra app.',
    blocks: [
      { type: 'install' },
      { type: 'faq', title: 'Perguntas frequentes', items: INSTALL_FAQ.pt },
    ],
  },
  {
    id: 'install',
    locale: 'en',
    path: '/en/install/',
    ptPath: '/instalar/',
    enPath: '/en/install/',
    kind: 'install',
    wide: true,
    title: 'Install MicroGrind on iPhone and Android | MicroGrind',
    description:
      'How to install MicroGrind on your phone: from Safari on iPhone, from Chrome on Android, and on your computer. No App Store or Play Store, in under a minute.',
    kicker: 'Install the app',
    h1: 'Install MicroGrind on your phone',
    lede: 'No App Store or Play Store. Add the app to your Home Screen from your browser in under a minute, then open MicroGrind like any other app.',
    blocks: [
      { type: 'install' },
      { type: 'faq', title: 'Frequently asked questions', items: INSTALL_FAQ.en },
    ],
  },
];

const thousands = (n, sep) => String(n).replace(/(\d)(\d{3})$/, `$1${sep}$2`);

/**
 * Hero of the page the ads open: its first button opens the app (most visitors come to try it, not to install it),
 * and the line under it says what is asked and when. Since 31/12/2026 the account needs no card; the AI does.
 * `compact`: the button has to be above the cookie banner on a phone and on a computer, so no kicker and a short lede.
 */
const START = {
  pt: {
    compact: true,
    primary: 'Começar com a minha sebenta',
    note: `Crias conta sem cartão. Para usar a IA, começas o mês grátis, com ${thousands(PLAN_CREDITS.free, '\u202f')} créditos: escolhes um plano, registas um cartão e só pagas se não cancelares antes do fim.`,
  },
  en: {
    primary: 'Start with my notes',
    note: `Create an account without a card. To use the AI, start the free month, with ${thousands(PLAN_CREDITS.free, ',')} credits: you choose a plan, add a card and only pay if you do not cancel before it ends.`,
  },
};

export const pages = [
  {
    id: 'mapa',
    locale: 'pt',
    path: '/mapa-da-materia/',
    ptPath: '/mapa-da-materia/',
    enPath: '/en/subject-map/',
    title: 'Mapa da matéria — estrutura da disciplina | MicroGrind',
    description:
      'O mapa da matéria da MicroGrind organiza a tua sebenta em capítulos, lições e conceitos, para estudares a cadeira inteira. Não é um mapa mental.',
    kicker: 'Mapa da matéria',
    h1: 'O mapa da matéria',
    lede: 'Carrega a tua sebenta e estuda a cadeira inteira, em capítulos e lições.',
    start: START.pt,
    blocks: [
      { type: 'h2', text: 'O que é' },
      { type: 'p', text: DEFINITION.pt },
      {
        type: 'p',
        text: 'O mapa da matéria é a estrutura da tua disciplina: tópicos, conceitos, definições e relações, organizada a partir dos teus apontamentos, do manual, da sebenta ou dos slides. O mapa organiza a matéria em capítulos e lições. Quando inicias uma sessão de estudo, escolhes quantos itens queres estudar.',
      },
      {
        type: 'p',
        text: 'Por exemplo, numa cadeira de Microeconomia, a matéria pode organizar-se em procura e oferta, teoria do consumidor e estruturas de mercado. A estrutura parte do material que carregas, seja qual for o curso ou a cadeira.',
      },
      {
        type: 'negation',
        blocks: [
          { type: 'h2', text: 'O mapa da matéria não é um mapa mental' },
          {
            type: 'p',
            text: 'Um mapa mental é um diagrama livre, feito à mão ou por IA, para fazer brainstorming e ligar ideias de forma visual. O mapa da matéria da MicroGrind é uma estrutura da disciplina — tópicos, conceitos, definições e relações — construída a partir do teu documento. Não serve para decorar desenhos: serve para a app saber o que há para aprender e organizar as tuas sessões.',
          },
          { type: 'table', ...PT_TABLE },
        ],
      },
      { type: 'h2', text: 'Como se estuda a partir dele' },
      {
        type: 'list',
        items: [
          'Carregas os apontamentos, o manual, a sebenta ou os slides.',
          'A app monta o mapa da matéria: tópicos, conceitos, definições e relações.',
          'Geras as lições que queres estudar, uma a uma ou um capítulo inteiro.',
          'Estudas o mapa lição a lição, pela ordem que quiseres, com um checkpoint em cada capítulo, ou em sessões em que escolhes quantos itens queres estudar.',
        ],
      },
      { type: 'h2', text: 'Geras só as lições que queres' },
      {
        type: 'p',
        text: `Primeiro tens a estrutura completa: os capítulos e a lista das lições. Depois geras uma lição de cada vez ou um capítulo inteiro, quando lá chegares, e vês antes os créditos de IA que vais gastar. São as lições que mais gastam: os créditos de um mês do Plus dão para ${planMapPagesText('plus', 'pt')}.`,
      },
      { type: 'h2', text: 'Um podcast para cada capítulo' },
      {
        type: 'p',
        text: `Cada capítulo do mapa pode ter um podcast curto, de cerca de ${PODCAST_MINUTES.short} minutos, ou completo, de cerca de ${PODCAST_MINUTES.long}: duas vozes explicam a matéria em conversa, a partir das tuas lições e dos teus ficheiros, e a transcrição acompanha o que vais ouvindo. É criado uma vez, vês antes os créditos de IA que usa e podes descarregar o MP3.`,
      },
      faq('pt', 'Perguntas frequentes'),
      { type: 'cta', href: WEB_APP, label: 'Começar em microgrind.app' },
    ],
  },
  {
    id: 'sebenta',
    locale: 'pt',
    path: '/estudar-sebenta/',
    ptPath: '/estudar-sebenta/',
    enPath: '/en/study-from-pdf/',
    title: 'Estudar a partir da sebenta e do PDF | MicroGrind',
    description:
      'Carrega a sebenta, o PDF ou os slides. A MicroGrind monta primeiro o mapa da matéria e, a partir dele, lições, flashcards e perguntas. Não é só PDF→flashcards.',
    kicker: 'Sebenta e PDF',
    h1: 'Estudar a partir do PDF — primeiro o mapa, depois o estudo.',
    lede:
      'A MicroGrind não transforma apenas um PDF em cartões. Primeiro monta o mapa da matéria do documento e, a partir dele, cria as lições, os flashcards e as perguntas com que estudas a cadeira inteira.',
    blocks: [
      { type: 'h2', text: 'Porque saltar do PDF para as perguntas corre mal' },
      {
        type: 'p',
        text: 'Quando se passa direto do ficheiro para as perguntas, é fácil deixar partes de fora, repetir conceitos, misturar tópicos e dar demasiado peso a pormenores.',
      },
      { type: 'h2', text: 'Como funciona' },
      {
        type: 'list',
        items: [
          'Carregas o ficheiro: PDF, Word, texto ou uma fotografia dos apontamentos.',
          'Vês o mapa da matéria.',
          'Geras as lições que queres estudar, uma a uma ou um capítulo inteiro.',
          'Estudas a matéria organizada no mapa, lição a lição.',
          'Tiras dúvidas com o tutor IA, que responde a partir do teu documento.',
          'Treinas com perguntas e flashcards: escolhes quantos itens queres estudar.',
          'Testas-te com uma simulação de exame.',
        ],
      },
      { type: 'h2', text: 'A partir do teu material' },
      {
        type: 'p',
        text: 'O mapa da matéria constrói-se a partir da sebenta, do manual ou dos slides que carregas — em qualquer curso.',
      },
      faq('pt', 'Perguntas frequentes'),
      { type: 'cta', href: WEB_APP, label: 'Começar em microgrind.app' },
    ],
  },
  {
    id: 'sobre',
    locale: 'pt',
    path: '/sobre/',
    ptPath: '/sobre/',
    enPath: '/en/about/',
    title: 'Sobre a MicroGrind | MicroGrind',
    description:
      'A MicroGrind é uma app de estudo com IA para o ensino superior: organiza a cadeira em lições, com tutor IA, flashcards, podcasts e simulações de exame.',
    kicker: 'Sobre',
    h1: 'Sobre a MicroGrind',
    lede: DEFINITION.pt,
    blocks: [
      { type: 'h2', text: 'O que é' },
      {
        type: 'p',
        text: 'A MicroGrind acompanha-te até ao exame, a partir do material que já usas para estudar. Organiza a cadeira em capítulos e lições, explica-te o que não percebeste, faz-te perguntas e mostra-te onde ainda falhas.',
      },
      { type: 'h2', text: 'Para estudar a fundo, e não só para rever' },
      {
        type: 'list',
        ordered: false,
        items: [
          [{ href: '/tutor-ia/', text: 'Tutor IA' }, { text: ': responde a partir dos teus ficheiros e mostra as referências, com o ficheiro e a página.' }],
          [{ strong: true, text: 'Respostas escritas' }, { text: ': a IA avalia o que escreves, e não só a escolha múltipla.' }],
          [{ href: '/flashcards/', text: 'Flashcards com revisão espaçada' }, { text: ': os cartões difíceis voltam mais cedo e os fáceis mais tarde.' }],
          [{ strong: true, text: 'Pontos fracos' }, { text: ': o que mais falhas fica num só sítio, com perguntas para o treinares.' }],
          [{ href: '/simulacao-de-exame/', text: 'Simulações de exame' }, { text: ': com tempo contado e resultados por capítulo. Nos planos pagos, a IA também corrige perguntas de desenvolvimento.' }],
        ],
      },
      { type: 'h2', text: 'Para quem' },
      {
        type: 'p',
        text: 'Para quem está no ensino superior — CTeSP, licenciatura, mestrado ou doutoramento —, em qualquer curso. O mapa da matéria parte dos teus apontamentos, do manual, da sebenta ou dos slides.',
      },
      { type: 'levels' },
      { type: 'h2', text: 'Como funciona' },
      {
        type: 'list',
        items: [
          'Carregas a matéria: PDF, Word, texto ou fotos dos apontamentos, da sebenta, do manual ou dos slides.',
          'Vês o mapa da matéria, com tópicos, conceitos, definições e relações.',
          'Estudas a matéria organizada no mapa, lição a lição ou em sessões em que escolhes quantos itens queres estudar.',
          'Com a Agenda, as sessões encaixam no teu horário, à volta das aulas e dos testes.',
        ],
      },
      {
        type: 'p',
        parts: [
          { text: 'Podes abrir a app na web. Contacto: ' },
          { href: `mailto:${CONTACT_EMAIL}`, text: CONTACT_EMAIL },
          { text: '. ' },
          { href: '/privacidade/', text: 'Política de privacidade' },
          { text: '.' },
        ],
      },
      {
        type: 'faq',
        title: 'Perguntas frequentes',
        items: [
          { q: 'O que é a MicroGrind?', a: DEFINITION.pt },
          {
            q: 'A MicroGrind serve para estudar a fundo ou só para rever?',
            a: 'Para as duas coisas. Para aprenderes a cadeira tens as lições, o tutor IA e as respostas escritas avaliadas pela IA. Para reveres tens os flashcards, os quizzes e os podcasts. Estudas a cadeira toda, capítulo a capítulo, e em cada sessão escolhes quantos itens queres estudar.',
          },
          {
            q: 'A MicroGrind tem tutor IA?',
            a: 'Sim. Cada disciplina tem um tutor que responde a qualquer hora, a partir dos ficheiros que carregaste, e mostra o ficheiro e a página. Cada mensagem gasta créditos de IA.',
          },
          WEB_FAQ.pt,
        ],
      },
      { type: 'cta', href: WEB_APP, label: 'Começar em microgrind.app' },
    ],
  },
  {
    id: 'subject-map',
    locale: 'en',
    path: '/en/subject-map/',
    ptPath: '/mapa-da-materia/',
    enPath: '/en/subject-map/',
    title: 'Subject Map vs mind map: the difference | MicroGrind',
    description:
      'MicroGrind\'s Subject Map turns your own document into chapters, lessons and concepts, so you study the whole subject. Not a mind map. For any course.',
    kicker: 'Subject Map',
    h1: 'Subject Map vs mind map',
    h1Negation: true,
    lede:
      'A Subject Map is a structured representation of a course — topics, concepts, definitions and relations — built from your document. A mind map is a free-form visual diagram. MicroGrind builds Subject Maps, not mind maps.',
    ledeNegation: true,
    start: START.en,
    blocks: [
      { type: 'h2', text: 'What is a Subject Map?' },
      {
        type: 'p',
        text: 'A Subject Map is the structure of your subject: topics, concepts, definitions and how they connect, organised from your own notes, textbook or slides. The map organises the material into chapters and lessons. When you start a study session, you choose how many items to study.',
      },
      {
        type: 'p',
        text: 'For example, a microeconomics course might be organised into supply and demand, consumer theory and market structures. The structure comes from the material you upload, whatever your course or subject.',
      },
      {
        type: 'negation',
        blocks: [
          { type: 'h2', text: 'What is a mind map?' },
          {
            type: 'p',
            text: 'A mind map is a free-form visual diagram for brainstorming. MicroGrind\'s Subject Map is a structured representation of your subject — topics, concepts, definitions and relations — built from your document. It isn\'t something to stare at; it\'s how the app knows what there is to learn and plans your sessions.',
          },
          { type: 'h2', text: 'Side by side' },
          { type: 'table', ...EN_TABLE },
        ],
      },
      { type: 'h2', text: 'Why structure beats a diagram for studying' },
      {
        type: 'p',
        text: 'The Subject Map organises your material into topics and concepts for study. You work through it lesson by lesson, in any order, with a checkpoint for each chapter, or in sessions where you choose how many items to study.',
      },
      { type: 'h2', text: 'Generate only the lessons you want' },
      {
        type: 'p',
        text: `First you get the full structure: the chapters and the list of lessons. Then you generate one lesson at a time or a whole chapter, when you get there, and see the AI credits it will use first. The lessons are what uses the most: a month of credits on Plus is enough for ${planMapPagesText('plus', 'en')}.`,
      },
      { type: 'h2', text: 'A podcast for every chapter' },
      {
        type: 'p',
        text: `Each chapter of your map can have a podcast, short (about ${PODCAST_MINUTES.short} minutes) or full (about ${PODCAST_MINUTES.long}): two voices talk you through the material, from your lessons and files, and the transcript follows along as you listen. It is made once, you see the AI credits it uses first, and you can download the MP3.`,
      },
      { type: 'h2', text: 'Is it the same as a syllabus map or a course map?' },
      {
        type: 'p',
        text: 'Close: a syllabus lists topics. A Subject Map goes down to concepts, definitions and relations, built from your material.',
      },
      {
        type: 'p',
        parts: [
          { text: 'To study straight from a file, see ' },
          { href: '/en/study-from-pdf/', text: 'study from your PDFs and notes' },
          { text: '.' },
        ],
      },
      faq('en', 'Common questions'),
      { type: 'cta', href: WEB_APP, label: 'Build your Subject Map at microgrind.app' },
    ],
  },
  {
    id: 'pdf',
    locale: 'en',
    path: '/en/study-from-pdf/',
    ptPath: '/estudar-sebenta/',
    enPath: '/en/study-from-pdf/',
    title: 'Study from PDFs and notes — Subject Map first | MicroGrind',
    description:
      'Upload your PDFs, notes or slides. MicroGrind builds a Subject Map first, then lessons, flashcards and questions. Not just PDF-to-flashcards. For any course.',
    kicker: 'PDFs and notes',
    h1: 'Study from your PDFs — map first, then study.',
    lede:
      'MicroGrind doesn\'t just turn a PDF into flashcards. It first builds a Subject Map of the document, then creates the lessons, flashcards and questions you study the whole subject with.',
    blocks: [
      { type: 'h2', text: 'Why jumping from a PDF to questions falls short' },
      {
        type: 'p',
        text: 'Going straight from the file to questions can skip important parts, repeat concepts, mix topics and overweight details.',
      },
      { type: 'h2', text: 'How it works' },
      {
        type: 'list',
        items: [
          'Upload a PDF, a Word file, text or a photo of your notes.',
          'See your Subject Map.',
          'Generate the lessons you want to study, one by one or a whole chapter.',
          'Study the material organised in your Subject Map, lesson by lesson.',
          'Ask the AI tutor, which answers from your document.',
          'Practise with questions and flashcards: choose how many items to study.',
          'Test yourself with a mock exam.',
        ],
      },
      { type: 'h2', text: 'Built from your document' },
      {
        type: 'p',
        text: 'The Subject Map is built from the file you upload — notes, textbook or slides — for any course.',
      },
      faq('en', 'Common questions'),
      { type: 'cta', href: WEB_APP, label: 'Upload your first document at microgrind.app' },
    ],
  },
  {
    id: 'about',
    locale: 'en',
    path: '/en/about/',
    ptPath: '/sobre/',
    enPath: '/en/about/',
    title: 'About MicroGrind | MicroGrind',
    description:
      'MicroGrind is an AI study app for higher education: it organises your subject into lessons, with an AI tutor, flashcards, podcasts and mock exams.',
    kicker: 'About',
    h1: 'About MicroGrind',
    lede: DEFINITION.en,
    blocks: [
      { type: 'h2', text: 'What it is' },
      {
        type: 'p',
        text: 'MicroGrind takes you all the way to the exam, from the materials you already study with. It organises the subject into chapters and lessons, explains what didn’t click, asks you questions and shows you where you still slip up.',
      },
      { type: 'h2', text: 'For studying in depth, not just revising' },
      {
        type: 'list',
        ordered: false,
        items: [
          [{ href: '/en/ai-tutor/', text: 'AI Tutor' }, { text: ': answers from your own files and shows its references, with the file and page.' }],
          [{ strong: true, text: 'Written answers' }, { text: ': the AI assesses what you write, not just multiple choice.' }],
          [{ href: '/en/flashcards/', text: 'Flashcards with spaced repetition' }, { text: ': hard cards come back sooner and easy ones later.' }],
          [{ strong: true, text: 'Weak points' }, { text: ': what you miss most is kept in one place, with questions to practise it.' }],
          [{ href: '/en/mock-exams/', text: 'Mock exams' }, { text: ': against the clock, with results by chapter. On paid plans, the AI also marks written questions.' }],
        ],
      },
      { type: 'h2', text: 'Who it is for' },
      {
        type: 'p',
        text: 'For students in higher education, from short-cycle courses to doctorates, whatever you study. Your Subject Map is built from your own notes, textbook or slides.',
      },
      { type: 'levels' },
      { type: 'h2', text: 'How it works' },
      {
        type: 'list',
        items: [
          'Upload the material: PDF, Word, text or photos of your notes, course pack, textbook or slides.',
          'See the Subject Map: topics, concepts, definitions and relations.',
          'Study the material organised in your Subject Map, lesson by lesson or in sessions where you choose how many items to study.',
          'With the Agenda, sessions fit around your timetable, your classes and your tests.',
        ],
      },
      {
        type: 'p',
        parts: [
          { text: 'Open the app on the web. Contact: ' },
          { href: `mailto:${CONTACT_EMAIL}`, text: CONTACT_EMAIL },
          { text: '. ' },
          { href: '/en/privacy/', text: 'Privacy policy' },
          { text: '.' },
        ],
      },
      {
        type: 'faq',
        title: 'Common questions',
        items: [
          { q: 'What is MicroGrind?', a: DEFINITION.en },
          {
            q: 'Is MicroGrind for studying in depth or just for revising?',
            a: 'Both. To learn the subject you have lessons, the AI tutor and written answers assessed by AI. To revise you have flashcards, quizzes and podcasts. You study the whole subject, chapter by chapter, and choose how many items to study in each session.',
          },
          {
            q: 'Does MicroGrind have an AI tutor?',
            a: 'Yes. Each subject has a tutor that answers at any hour, from the files you uploaded, and shows the file and page. Each message uses AI credits.',
          },
          WEB_FAQ.en,
        ],
      },
      { type: 'cta', href: WEB_APP, label: 'Start at microgrind.app' },
    ],
  },
].concat(featurePages({ webApp: WEB_APP, filesFaq: FILES_FAQ }), installPages, pricingPages, comparePages);

const CHROME_COURSES = {
  pt: 'Do CTeSP ao doutoramento, em qualquer curso.',
  en: 'From short-cycle courses to doctorates, whatever you study.',
};

/** Homepage meta and footer links. The page itself is rendered by home.mjs from home-copy.mjs. */
export const HOME = {
  pt: {
    description:
      `App de estudo com IA, do primeiro dia ao dia de exame: lições, tutor IA, flashcards, podcasts e simulações de exame. 1 mês grátis, depois desde ${euros(cheapestMonthlyCents(), 'pt')}/mês.`,
    links: [
      { href: '/mapa-da-materia/', label: 'Mapa da matéria' },
      { href: '/estudar-sebenta/', label: 'Estudar a sebenta' },
      { href: '/tutor-ia/', label: 'Tutor IA para a faculdade' },
      { href: '/simulacao-de-exame/', label: 'Simulações de exame' },
      { href: '/flashcards/', label: 'Flashcards da sebenta' },
      { href: '/sobre/', label: 'Sobre' },
      { href: '/planos/', label: 'Planos e preços' },
      { href: '/instalar/', label: 'Instalar a app' },
      { href: '/estudar/', label: 'Como estudar' },
      ...compareLinks.pt,
    ],
  },
  en: {
    description:
      `AI study app, from day one to exam day: lessons, AI tutor, flashcards, podcasts and mock exams. 1 month free, then from ${euros(cheapestMonthlyCents(), 'en')}/month.`,
    links: [
      { href: '/en/subject-map/', label: 'Subject Map' },
      { href: '/en/study-from-pdf/', label: 'Study from PDFs' },
      { href: '/en/ai-tutor/', label: 'AI tutor for university' },
      { href: '/en/mock-exams/', label: 'Mock exams from your PDF' },
      { href: '/en/flashcards/', label: 'Flashcards from your notes' },
      { href: '/en/about/', label: 'About' },
      { href: '/en/pricing/', label: 'Plans and pricing' },
      { href: '/en/install/', label: 'Install the app' },
      { href: '/en/study/', label: 'How to study' },
      ...compareLinks.en,
    ],
  },
};

export const CHROME = {
  pt: {
    skip: 'Saltar para o conteúdo',
    nav: 'Principal',
    lang: 'EN',
    langHreflang: 'en',
    langLang: 'en',
    open: 'Abrir na web',
    slogan: SLOGAN.pt,
    blurb: 'App de estudo com IA para qualquer curso.',
    courses: CHROME_COURSES.pt,
    contact: 'Contacto',
    privacyHref: '/privacidade/',
    privacy: 'Política de privacidade',
    terms: 'Termos de Serviço',
    complaints: 'Livro de Reclamações Eletrónico',
    home: '/',
    links: HOME.pt.links,
  },
  en: {
    skip: 'Skip to content',
    nav: 'Primary',
    lang: 'PT',
    langHreflang: 'pt-PT',
    langLang: 'pt-PT',
    open: 'Open on the web',
    slogan: SLOGAN.en,
    blurb: 'AI study app for any course.',
    courses: CHROME_COURSES.en,
    contact: 'Contact',
    privacyHref: '/en/privacy/',
    privacy: 'Privacy policy',
    terms: 'Terms of Service',
    complaints: 'Electronic Complaints Book',
    home: '/en/',
    links: HOME.en.links,
  },
};
