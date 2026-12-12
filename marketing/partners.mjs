/**
 * The student-association code. A new account sees «Ativa a tua conta» (app/ativar.tsx, locales/<pt-PT|en>/partners.json):
 * with a partner AE's code there is a free month with AE_TRIAL_CREDITS AI credits (the plan that starts afterwards is
 * chosen first, and cancelling before then costs nothing); «Avançar sem código» gives the Free plan and its credits.
 * Numbers come from lib/app-limits.mjs (checked against the app by scripts/check-app-parity.mjs). Formatted here, not
 * with plans.mjs's count(), because plans.mjs imports this file.
 */
import { AE_TRIAL_CREDITS, PLAN_CREDITS } from '../lib/app-limits.mjs';

const thousands = (value, separator) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, separator);
const pt = (value) => thousands(value, ' ');
const en = (value) => thousands(value, ',');

export const AE_FAQ = {
  pt: {
    q: 'Preciso do código da minha associação de estudantes?',
    a: `Não. Ao criares conta, a app pede o código da tua associação de estudantes, se for parceira da MicroGrind. Com ele tens um mês grátis com ${pt(AE_TRIAL_CREDITS)} créditos de IA: escolhes logo o plano que começa depois e podes cancelar antes sem pagar nada. Sem código, carregas em «Avançar sem código» e ficas com o plano Grátis, com ${pt(PLAN_CREDITS.free)} créditos de IA (uma vez).`,
  },
  en: {
    q: 'Do I need my student association’s code?',
    a: `No. When you sign up, the app asks for your student association’s code, if it partners with MicroGrind. With it you get a free month with ${en(AE_TRIAL_CREDITS)} AI credits: you choose the plan that starts afterwards and can cancel before then without paying anything. Without a code, tap “Continue without a code” and you get the Free plan, with ${en(PLAN_CREDITS.free)} AI credits (once).`,
  },
};
