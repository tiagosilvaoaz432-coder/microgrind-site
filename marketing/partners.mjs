/**
 * The code a new account may have, from a student association or a content creator (30/12/2026: influencers have codes
 * too, so the texts say «um código»). A new account sees «Ativa a tua conta» (app/ativar.tsx, locales/<pt-PT|en>/partners.json):
 * with a partner AE's code there is a free month with AE_TRIAL_CREDITS AI credits (the student chooses the plan that
 * starts afterwards and adds a card; nothing is charged that day, and cancelling before the end costs nothing);
 * «Não tenho código» gives the same free month with PLAN_CREDITS.free, also with a plan and a card. Every line of the site that offers the free
 * month says that it asks for a card, like the app (partners.json, activation.offer).
 * Numbers come from lib/app-limits.mjs (checked against the app by scripts/check-app-parity.mjs). Formatted here, not
 * with plans.mjs's count(), because plans.mjs imports this file.
 */
import { AE_TRIAL_CREDITS, AE_TRIAL_DAYS, PLAN_CREDITS } from '../lib/app-limits.mjs';

const thousands = (value, separator) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, separator);
const pt = (value) => thousands(value, ' ');
const en = (value) => thousands(value, ',');

export const AE_FAQ = {
  pt: {
    q: 'Preciso de um código para usar a MicroGrind?',
    a: `Não. Ao criares conta, a app pergunta se tens um código, dado pela tua associação de estudantes ou por um criador de conteúdos parceiro da MicroGrind. Com ele tens um mês grátis com ${pt(AE_TRIAL_CREDITS)} créditos de IA: escolhes logo o plano que começa depois e registas um cartão. Nesse dia não pagas nada: a primeira cobrança é no fim dos ${AE_TRIAL_DAYS} dias e, se cancelares antes, em Planos da app, não pagas nada, mas ficas logo sem os créditos. Sem código, tocas em «Não tenho código» e o mês grátis é igual, com ${pt(PLAN_CREDITS.free)} créditos de IA.`,
  },
  en: {
    q: 'Do I need a code to use MicroGrind?',
    a: `No. When you sign up, the app asks if you have a code, given by your student association or by a content creator who partners with MicroGrind. With it you get a free month with ${en(AE_TRIAL_CREDITS)} AI credits: you choose the plan that starts afterwards and add a card. You pay nothing that day: the first charge is at the end of the ${AE_TRIAL_DAYS} days and, if you cancel before then, on Plans in the app, you pay nothing, but you can no longer use the credits. Without a code, tap “I don’t have a code”: the free month is the same, with ${en(PLAN_CREDITS.free)} AI credits.`,
  },
};
