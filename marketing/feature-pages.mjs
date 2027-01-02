/**
 * One page per study tool students search for (30 Dec 2026): the AI tutor, mock exams and flashcards.
 * Until then the tools only had a demo on the homepage, and search engines and AI assistants described the app as
 * «short sessions». Every claim here was checked against the app's code on 30 Dec 2026:
 *   - the tutor answers from the subject's files first and lists its references (file and page, clickable); when the
 *     answer is not there it says so and can still explain. The app is dropping its «Conhecimento externo» switch (owner
 *     decision, 30 Dec 2026), so no page names it. There is no teaching-style choice, so none is promised;
 *   - AI mock exams (written answers marked, paper, the teacher's exam as a model) are for paid plans; the free month
 *     has mock exams made of the map's questions;
 *   - practical cases can be asked for in any subject, in the conversation that sets up the AI mock exam (31 Dec 2026): legal,
 *     clinical or of the subject's own area;
 *   - flashcards use spaced repetition (SM-2) and can also be written by hand; there is no import or export.
 * Numbers come from lib/app-limits.mjs through plans.mjs. The functions take what they need from content.mjs, which
 * imports this file.
 */
import { EXAM_SIMULATIONS } from '../lib/app-limits.mjs';
import { PLAN_FACTS, count, tutorCreditsText, tutorMessages } from './plans.mjs';

export const FEATURE_PAIRS = [
  { pt: '/tutor-ia/', en: '/en/ai-tutor/' },
  { pt: '/simulacao-de-exame/', en: '/en/mock-exams/' },
  { pt: '/flashcards/', en: '/en/flashcards/' },
];

const [TUTOR, EXAM, CARDS] = FEATURE_PAIRS;

const messages = (code, locale) => count(tutorMessages(PLAN_FACTS[code].credits), locale);
const credits = (code, locale) => count(PLAN_FACTS[code].credits, locale);

/** @param {{ webApp: string, filesFaq: { pt: object, en: object } }} deps */
export function featurePages({ webApp, filesFaq }) {
  const base = (locale, pair) => ({ locale, path: pair[locale], ptPath: pair.pt, enPath: pair.en });
  return [
    {
      id: 'tutor-ia',
      ...base('pt', TUTOR),
      title: 'Tutor IA que responde a partir da tua sebenta | MicroGrind',
      description:
        'Tutor IA para a faculdade: responde a qualquer hora a partir da tua sebenta e dos teus slides, e mostra o ficheiro e a página para confirmares.',
      kicker: 'Tutor IA',
      h1: 'Um tutor IA que conhece a tua matéria',
      lede: 'Perguntas o que não percebeste e o tutor responde a partir dos ficheiros que carregaste, com o ficheiro e a página para confirmares. Está lá a qualquer hora, em todas as disciplinas.',
      blocks: [
        { type: 'h2', text: 'O que podes fazer com o tutor' },
        {
          type: 'list',
          ordered: false,
          items: [
            'Pedir que te explique um tópico de outra maneira, com um exemplo ou passo a passo.',
            'Enviar uma fotografia, um PDF ou um documento Word na conversa e perguntar sobre ele.',
            'Pedir-lhe perguntas, para veres se já sabes a matéria.',
            'Abrir o tutor a partir de uma lição ou, no fim de uma sessão, a partir da pergunta que falhaste.',
          ],
        },
        { type: 'h2', text: 'De onde vêm as respostas' },
        {
          type: 'p',
          text: 'O tutor lê os ficheiros da disciplina em que estás. No fim da resposta tens as referências, com o nome do ficheiro e a página, e um toque abre o ficheiro nesse sítio. Assim confirmas na sebenta, em vez de confiares só na IA.',
        },
        {
          type: 'p',
          text: 'Se a resposta não estiver nos teus ficheiros, o tutor diz-te, para saberes que essa parte não vem da tua matéria, e pode explicar-ta na mesma.',
        },
        { type: 'h2', text: 'O que o tutor não faz' },
        {
          type: 'p',
          text: 'Não substitui o professor nem a bibliografia, e pode errar. Em cadeiras como Direito ou Contabilidade, confirma sempre os artigos e os valores no documento original.',
        },
        { type: 'h2', text: 'Quanto custa' },
        {
          type: 'p',
          parts: [
            {
              text: `O tutor está em todos os planos e no mês grátis, que pede um cartão. Cada mensagem gasta, em média, cerca de ${tutorCreditsText('pt')} créditos de IA: os ${credits('free', 'pt')} do mês grátis dão para cerca de ${messages('free', 'pt')} mensagens, e os ${credits('plus', 'pt')} do Plus para cerca de ${messages('plus', 'pt')} por mês. `,
            },
            { href: '/planos/', text: 'Ver os planos' },
            { text: '.' },
          ],
        },
        {
          type: 'faq',
          title: 'Perguntas frequentes',
          items: [
            { q: 'O tutor está disponível a qualquer hora?', a: 'Sim, de dia ou de noite, enquanto tiveres créditos de IA. Nos planos pagos, os créditos renovam todos os meses.' },
            { q: 'O tutor serve para a minha cadeira?', a: 'Sim. Cada disciplina tem o seu tutor, que lê os ficheiros que lá carregaste. Serve para qualquer curso.' },
            { q: 'Posso enviar a fotografia de um exercício?', a: 'Sim. Podes enviar fotografias, PDF, Word e texto na conversa com o tutor.' },
          ],
        },
        { type: 'cta', href: webApp, label: 'Começar em microgrind.app' },
      ],
    },
    {
      id: 'simulacao-de-exame',
      ...base('pt', EXAM),
      title: 'Simulação de exame a partir do teu PDF | MicroGrind',
      description:
        'Simulações de exame a partir da tua sebenta: escolha múltipla, desenvolvimento e casos práticos, com tempo contado e correção por IA.',
      kicker: 'Simulação de exame',
      h1: 'Faz o exame antes do exame',
      lede: 'A MicroGrind cria simulações de exame a partir da tua matéria, com o tempo contado. No fim, vês o resultado, os temas mais fracos e o que tens de rever.',
      blocks: [
        { type: 'h2', text: 'Dois tipos de simulação' },
        {
          type: 'table',
          caption: 'Diferença entre a simulação com as perguntas do mapa e a simulação com IA',
          headers: ['Aspeto', 'Com as perguntas do mapa', 'Com IA'],
          rows: [
            ['Planos', 'Todos, e também no mês grátis (com cartão)', `Plus (${EXAM_SIMULATIONS.plus} por mês), Pro (${EXAM_SIMULATIONS.pro}) e Ultra (${EXAM_SIMULATIONS.ultra})`],
            ['Perguntas', 'As que já tens no mapa da matéria', 'Novas, criadas a partir dos teus ficheiros'],
            ['Respostas escritas', 'Não são corrigidas', 'Corrigidas pela IA, com pontos parciais e explicação'],
            ['Em papel', 'Não', 'Sim: descarregas o PDF e fotografas as folhas'],
          ],
        },
        { type: 'h2', text: 'Desenvolvimento e casos práticos' },
        {
          type: 'p',
          text: 'Nas simulações com IA escreves a resposta e a IA corrige-a: dá pontos por cada elemento que acertas, diz o que faltou e mostra a nota de 0 a 20.',
        },
        {
          type: 'p',
          text: 'Podes pedir casos práticos em qualquer cadeira: uma hipótese em Direito, um caso clínico em Medicina, a decisão de uma empresa em Gestão. Cada caso traz a situação e as questões a resolver, a partir do teu material.',
        },
        { type: 'h2', text: 'Parecida com os exames do teu professor' },
        {
          type: 'p',
          text: 'Carregas um exame de anos anteriores, em PDF ou Word, e a simulação com IA segue os grupos, as cotações e o estilo dele.',
        },
        { type: 'h2', text: 'Também em papel' },
        {
          type: 'p',
          text: 'Descarregas o PDF, resolves à mão como no dia do exame e fotografas as folhas. Antes da correção, confirmas se a app leu bem a tua letra.',
        },
        { type: 'h2', text: 'Depois da simulação' },
        {
          type: 'p',
          text: 'Os resultados aparecem por capítulo e por tipo de pergunta. O que mais falhas vai para os Pontos fracos, com perguntas para o treinares.',
        },
        {
          type: 'faq',
          title: 'Perguntas frequentes',
          items: [
            {
              q: 'Preciso de um plano pago para fazer simulações de exame?',
              a: 'Para as simulações com as perguntas do mapa, não: também as tens no mês grátis, com um cartão registado. As simulações com IA, que corrigem respostas escritas, fazem parte do Plus, do Pro e do Ultra.',
            },
            { q: 'A nota é a que o professor me daria?', a: 'Não. É uma estimativa, para saberes onde estás. A IA pode errar e cada professor tem os seus critérios.' },
            filesFaq.pt,
          ],
        },
        { type: 'cta', href: webApp, label: 'Começar em microgrind.app' },
      ],
    },
    {
      id: 'flashcards',
      ...base('pt', CARDS),
      title: 'Flashcards a partir da tua sebenta ou PDF | MicroGrind',
      description:
        'Flashcards criados a partir da tua sebenta, do PDF ou dos slides, com revisão espaçada: os difíceis voltam mais cedo. Também podes criar os teus.',
      kicker: 'Flashcards',
      h1: 'Flashcards que saem da tua sebenta',
      lede: 'Carregas a matéria e a MicroGrind cria os cartões a partir do mapa da disciplina. A revisão espaçada decide quando cada um volta, para estudares ao longo do semestre e não só na véspera.',
      blocks: [
        { type: 'h2', text: 'Como funciona' },
        {
          type: 'list',
          items: [
            'Carregas a sebenta, o manual ou os slides e a app monta o mapa da matéria.',
            'Os cartões saem das lições que geras no mapa.',
            'Lês a pergunta, tentas responder de cabeça e viras o cartão.',
            'Dizes como correu: «Outra vez», «Difícil», «Bom» ou «Fácil».',
          ],
        },
        { type: 'h2', text: 'O que é a revisão espaçada' },
        {
          type: 'p',
          text: 'Cada cartão volta numa data diferente, conforme a tua resposta. Os difíceis aparecem mais cedo e os fáceis cada vez mais tarde. Assim passas o tempo no que ainda não sabes.',
        },
        { type: 'h2', text: 'Mais do que decorar' },
        {
          type: 'p',
          parts: [
            { text: 'Um cartão é bom para definições, fórmulas e artigos. Para perceber a matéria e treinar a aplicação, tens na mesma app as lições, o ' },
            { href: TUTOR.pt, text: 'tutor IA' },
            { text: ' e as ' },
            { href: EXAM.pt, text: 'simulações de exame' },
            { text: '.' },
          ],
        },
        { type: 'h2', text: 'Os teus próprios cartões' },
        { type: 'p', text: 'Em cada disciplina podes criar cartões à mão, mudá-los e apagá-los.' },
        {
          type: 'faq',
          title: 'Perguntas frequentes',
          items: [
            { q: 'Rever flashcards gasta créditos de IA?', a: 'Não. O que gasta créditos é criar o mapa e as lições. Rever os cartões não gasta.' },
            { q: 'Posso importar cartões do Anki?', a: 'Não. Os cartões saem do teu material ou são criados por ti na app.' },
            filesFaq.pt,
          ],
        },
        { type: 'cta', href: webApp, label: 'Começar em microgrind.app' },
      ],
    },
    {
      id: 'ai-tutor',
      ...base('en', TUTOR),
      title: 'An AI tutor that answers from your notes | MicroGrind',
      description:
        'An AI tutor for university: it answers at any hour from your own notes and slides, and shows the file and page so you can check for yourself.',
      kicker: 'AI Tutor',
      h1: 'An AI tutor that knows your material',
      lede: 'Ask about whatever didn’t click and the tutor answers from the files you uploaded, with the file and page so you can check. It’s there at any hour, in every subject.',
      blocks: [
        { type: 'h2', text: 'What you can do with the tutor' },
        {
          type: 'list',
          ordered: false,
          items: [
            'Ask it to explain a topic another way, with an example or step by step.',
            'Send a photo, a PDF or a Word document in the chat and ask about it.',
            'Ask it for questions, to see whether you already know the material.',
            'Open the tutor from a lesson or, at the end of a session, from the question you missed.',
          ],
        },
        { type: 'h2', text: 'Where the answers come from' },
        {
          type: 'p',
          text: 'The tutor reads the files of the subject you are in. At the end of an answer you get the references, with the file name and page, and one tap opens the file right there. You check it in your own notes instead of just trusting the AI.',
        },
        {
          type: 'p',
          text: 'If the answer isn’t in your files, the tutor tells you, so you know that part doesn’t come from your material, and it can still explain it.',
        },
        { type: 'h2', text: 'What the tutor doesn’t do' },
        {
          type: 'p',
          text: 'It doesn’t replace your lecturer or your reading list, and it can be wrong. In subjects such as law or accounting, always check articles and figures in the original document.',
        },
        { type: 'h2', text: 'What it costs' },
        {
          type: 'p',
          parts: [
            {
              text: `The tutor is in every plan and in the free month, which asks for a card. Each message uses about ${tutorCreditsText('en')} AI credits on average: the ${credits('free', 'en')} in the free month cover about ${messages('free', 'en')} messages, and the ${credits('plus', 'en')} in Plus about ${messages('plus', 'en')} a month. `,
            },
            { href: '/en/pricing/', text: 'See the plans' },
            { text: '.' },
          ],
        },
        {
          type: 'faq',
          title: 'Common questions',
          items: [
            { q: 'Is the tutor available at any hour?', a: 'Yes, day or night, as long as you have AI credits. On paid plans, your credits renew every month.' },
            { q: 'Will the tutor work for my course?', a: 'Yes. Each subject has its own tutor, which reads the files you uploaded there. It works for any course.' },
            { q: 'Can I send a photo of an exercise?', a: 'Yes. You can send photos, PDFs, Word files and text in the chat with the tutor.' },
          ],
        },
        { type: 'cta', href: webApp, label: 'Start at microgrind.app' },
      ],
    },
    {
      id: 'mock-exams',
      ...base('en', EXAM),
      title: 'Mock exams made from your own PDF | MicroGrind',
      description:
        'Mock exams made from your own notes: multiple choice, written answers and practical cases, against the clock and marked by AI.',
      kicker: 'Mock exams',
      h1: 'Sit the exam before the exam',
      lede: 'MicroGrind makes mock exams from your material, against the clock. At the end you see your result, your weakest topics and what to go over again.',
      blocks: [
        { type: 'h2', text: 'Two kinds of mock exam' },
        {
          type: 'table',
          caption: 'Difference between a mock exam from your map’s questions and an AI mock exam',
          headers: ['Aspect', 'From your map’s questions', 'With AI'],
          rows: [
            ['Plans', 'All, and in the free month (with a card)', `Plus (${EXAM_SIMULATIONS.plus} a month), Pro (${EXAM_SIMULATIONS.pro}) and Ultra (${EXAM_SIMULATIONS.ultra})`],
            ['Questions', 'The ones already in your Subject Map', 'New ones, made from your files'],
            ['Written answers', 'Not marked', 'Marked by AI, with partial marks and an explanation'],
            ['On paper', 'No', 'Yes: download the PDF and photograph your sheets'],
          ],
        },
        { type: 'h2', text: 'Written answers and practical cases' },
        {
          type: 'p',
          text: 'In an AI mock exam you write your answer and the AI marks it: it gives points for each element you got right, says what was missing and shows a mark from 0 to 20.',
        },
        {
          type: 'p',
          text: 'You can ask for practical cases in any subject: a set of facts in law, a clinical case in medicine, a company’s decision in management. Each case has the situation and the questions to solve, from your own material.',
        },
        { type: 'h2', text: 'Modelled on your lecturer’s exams' },
        {
          type: 'p',
          text: 'Upload an exam from a previous year, as PDF or Word, and the AI mock exam follows its sections, its points and its style.',
        },
        { type: 'h2', text: 'On paper too' },
        {
          type: 'p',
          text: 'Download the PDF, answer by hand as you would on the day and photograph your sheets. Before marking, you confirm that the app read your handwriting correctly.',
        },
        { type: 'h2', text: 'After the mock exam' },
        {
          type: 'p',
          text: 'Results are shown by chapter and by question type. What you miss most goes into your weak points, with questions to practise it.',
        },
        {
          type: 'faq',
          title: 'Common questions',
          items: [
            {
              q: 'Do I need a paid plan to take mock exams?',
              a: 'Not for the ones made from your map’s questions: you also get them in the free month, with a card on file. AI mock exams, which mark written answers, are part of Plus, Pro and Ultra.',
            },
            { q: 'Is the mark what my lecturer would give me?', a: 'No. It is an estimate, so you know where you stand. The AI can be wrong and every lecturer has their own criteria.' },
            filesFaq.en,
          ],
        },
        { type: 'cta', href: webApp, label: 'Start at microgrind.app' },
      ],
    },
    {
      id: 'flashcards-en',
      ...base('en', CARDS),
      title: 'Flashcards made from your notes or PDF | MicroGrind',
      description:
        'Flashcards made from your notes, PDF or slides, with spaced repetition: the hard ones come back sooner. You can also write your own.',
      kicker: 'Flashcards',
      h1: 'Flashcards that come from your own notes',
      lede: 'Upload your material and MicroGrind makes the cards from your Subject Map. Spaced repetition decides when each one comes back, so you study all semester and not just the night before.',
      blocks: [
        { type: 'h2', text: 'How it works' },
        {
          type: 'list',
          items: [
            'Upload your notes, textbook or slides and the app builds your Subject Map.',
            'The cards come from the lessons you generate in your map.',
            'Read the question, try to answer from memory and flip the card.',
            'Say how it went, from having to see it again to easy.',
          ],
        },
        { type: 'h2', text: 'What spaced repetition is' },
        {
          type: 'p',
          text: 'Each card comes back on a different date, depending on your answer. Hard ones show up sooner and easy ones later and later, so your time goes to what you don’t know yet.',
        },
        { type: 'h2', text: 'More than memorising' },
        {
          type: 'p',
          parts: [
            { text: 'A card is good for definitions, formulas and articles. To understand the material and practise applying it, the same app has lessons, the ' },
            { href: TUTOR.en, text: 'AI tutor' },
            { text: ' and ' },
            { href: EXAM.en, text: 'mock exams' },
            { text: '.' },
          ],
        },
        { type: 'h2', text: 'Your own cards' },
        { type: 'p', text: 'In each subject you can write cards by hand, edit them and delete them.' },
        {
          type: 'faq',
          title: 'Common questions',
          items: [
            { q: 'Does reviewing flashcards use AI credits?', a: 'No. Building the map and its lessons uses credits. Reviewing cards does not.' },
            { q: 'Can I import cards from Anki?', a: 'No. Cards come from your material or are written by you in the app.' },
            filesFaq.en,
          ],
        },
        { type: 'cta', href: webApp, label: 'Start at microgrind.app' },
      ],
    },
  ];
}
