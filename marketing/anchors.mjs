/**
 * Shareable links to each study mode on the homepage, e.g. microgrind.app/#tutor.
 * The map and the Agenda are their own sections. The other modes are tabs in #funcionalidades / #features:
 * mg.js opens the matching tab when the page loads with one of these hashes.
 */
export const FEATURE_ANCHORS = {
  pt: { map: 'mapa', lessons: 'licoes', podcast: 'podcast', flashcards: 'flashcards', quiz: 'quizzes', exam: 'simulacao-exame', tutor: 'tutor', agenda: 'agenda' },
  en: { map: 'subject-map', lessons: 'lessons', podcast: 'podcast', flashcards: 'flashcards', quiz: 'quizzes', exam: 'mock-exams', tutor: 'tutor', agenda: 'agenda' },
};

export function featureHref(locale, key) {
  return `${locale === 'en' ? '/en/' : '/'}#${FEATURE_ANCHORS[locale][key]}`;
}
