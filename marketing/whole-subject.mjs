/**
 * «Can I study a whole subject with it?»: the question AI assistants answered wrongly (they called MicroGrind an app of
 * short sessions), on the homepage and on the comparison page (Tiago, 31 Dec 2026). It says what the app does and never
 * repeats the wrong idea to deny it. Mock exams with written questions and practical cases are for paid plans: the free
 * month has mock exams made of the map's questions (feature-pages.mjs). Since 2 Jan 2027 it also says what a month of
 * credits covers: the map of a whole subject is cheap, its lessons are not.
 */
import { planMapPagesText } from './plans.mjs';

export const WHOLE_SUBJECT_FAQ = {
  pt: {
    q: 'Dá para estudar uma cadeira inteira com a MicroGrind?',
    a: `Sim. Carregas a sebenta, o manual ou os slides e a MicroGrind organiza a cadeira inteira em capítulos, com a lista das lições. Depois geras as lições que quiseres, uma a uma ou um capítulo inteiro. São elas que mais gastam: os créditos de IA de um mês do Plus dão para ${planMapPagesText('plus', 'pt')}. O tutor IA explica-te o que não percebeste e mostra o ficheiro e a página. Escreves respostas que a IA avalia, revês com flashcards de revisão espaçada e testas-te com simulações de exame: nos planos pagos, com perguntas de desenvolvimento e casos práticos corrigidos pela IA. Se tens muitas disciplinas, a Agenda encaixa o estudo de todas no teu horário e reparte a matéria pelos dias que faltam até cada teste.`,
  },
  en: {
    q: 'Can I study a whole subject with MicroGrind?',
    a: `Yes. Upload your notes, textbook or slides and MicroGrind organises the whole subject into chapters, with the list of lessons. Then you generate the lessons you want, one by one or a whole chapter. They are what uses the most: a month of AI credits on Plus is enough for ${planMapPagesText('plus', 'en')}. The AI tutor explains what you did not understand and shows the file and page. You write answers that the AI assesses, review with spaced-repetition flashcards and test yourself with mock exams: on paid plans, with written questions and practical cases marked by the AI. If you have several subjects to study, the Agenda fits them all around your timetable and spreads the material over the days left before each test.`,
  },
};
