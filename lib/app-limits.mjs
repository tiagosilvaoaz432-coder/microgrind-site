/**
 * Plan numbers the pricing page must match. Copied from the MicroGrind app repo:
 *   PLAN_CREDITS                       ← public.plans.credit_quota (latest value set in appfiles/supabase/migrations)
 *   MAP_CREDITS_PER_1000_CHARACTERS    ← MAP_CHAPTER_CREDITS_PER_THOUSAND_CHARS in appfiles/lib/upload-limit.ts
 *                                        (the lessons of a map, public.credits_for_map)
 *   MAP_INDEX_CREDITS_PER_1000_CHARACTERS ← MAP_INDEX_CREDITS_PER_THOUSAND_CHARS in appfiles/lib/upload-limit.ts
 *                                        (the chapters and the list of lessons, public.credits_for_map_index)
 *   MAP_INDEX_MIN_CREDITS              ← MIN_INDEX_CREDITS in appfiles/lib/learning-path/map-start-cost.ts (per file)
 *   MAP_LESSON_MAX_CREDITS             ← MAP_LESSON_CREDITS in appfiles/supabase/functions/_shared/map-credits.ts
 *                                        (the most a lesson costs, with its extras; private.map_lesson_credits)
 *   FREE_FIRST_INDEX_CHARACTERS        ← FREE_FIRST_INDEX_CHARACTERS in appfiles/lib/upload-limit.ts (PAG-10: on Free,
 *                                        the index of the first document uses no credits up to this many characters)
 *   EXAM_SIMULATIONS[*]                ← EXAM_SIMULATION_ALLOWANCE in appfiles/supabase/functions/_shared/ai-exam/limits.ts
 *   PRICES_2027                        ← public.plan_prices, catalog '2027' (seeded by
 *                                        appfiles/supabase/migrations/20261216113700_pricing_2027.sql) and PRICE_CATALOG
 *                                        in appfiles/supabase/functions/_shared/price-catalog.ts (also exported by
 *                                        stripe-billing.ts). On sale with the app's switch pricing_2027 on.
 *   STREAK_DAY_MINUTES                 ← private.study_rules().valid_day_seconds ÷ 60 (latest definition in
 *                                        appfiles/supabase/migrations)
 *   PODCAST_MINUTES                    ← PODCAST_LENGTHS in appfiles/supabase/functions/_shared/chapter-podcast.ts
 *   TUTOR_CREDITS_PER_MESSAGE          ← TUTOR_TYPICAL_CREDITS_PER_MESSAGE in
 *                                        appfiles/supabase/functions/_shared/tutor-model-catalog.ts (IA-04: what one
 *                                        tutor message typically uses; the app's Terms say «cerca de 4,5»)
 *   AE_TRIAL_CREDITS, AE_TRIAL_DAYS    ← PARTNER_TRIAL_CREDITS and PARTNER_TRIAL_DAYS in appfiles/lib/partners/partner-code.ts
 *                                        and the defaults of public.partners.trial_credits / trial_days (migrations)
 * Only the plans the site shows: Free and the plans the app sells. Passe Época (code season) is no longer sold;
 * students who already have one keep it, but the site does not list it.
 * public.plans.price_cents still holds the prices sold before 2026-12-05 (earlier subscribers keep them), so the
 * prices come from the catalog on sale (2027), never from that column. Students who pay a 2026 or older price keep it.
 * scripts/check-app-parity.mjs compares them with the app before every publish.
 */
export const PLAN_CREDITS = { free: 1000, plus: 2000, pro: 4000, ultra: 10_000 };

/** With every lesson made. The student generates single lessons or a whole chapter: a new map has none. */
export const MAP_CREDITS_PER_1000_CHARACTERS = 25;

/** The chapters and the list of lessons, without the lessons. */
export const MAP_INDEX_CREDITS_PER_1000_CHARACTERS = 0.4;

export const MAP_INDEX_MIN_CREDITS = 12;

export const MAP_LESSON_MAX_CREDITS = 55;

export const FREE_FIRST_INDEX_CHARACTERS = 300_000;

export const EXAM_SIMULATIONS = { free: 0, plus: 3, pro: 10, ultra: 15 };

/** Months one charge pays for, per billing period (public.plan_prices.months). */
export const PERIOD_MONTHS = { month: 1, quarter: 3, semester: 6, year: 12 };

/** Amount charged each time, in euro cents with VAT, per plan and billing period (public.plan_prices.amount_cents). */
export const PRICES_2027 = {
  plus: { month: 599, semester: 2994, year: 5508 },
  pro: { month: 1199, semester: 5994, year: 11028 },
  ultra: { month: 2999, semester: 14994, year: 27588 },
};

/** A day counts for the streak from this many minutes of active study, computed on the server since 2026-12-05. */
export const STREAK_DAY_MINUTES = 5;

/** The two lengths of a chapter podcast, in the minutes the app tells the student («Curto», «Completo»). */
export const PODCAST_MINUTES = { short: 5, long: 10 };

/** Typical AI credits of one tutor message, measured by the app (NOVO-44). One mode since 19 Dec 2026 (Claude Haiku 5.5). */
export const TUTOR_CREDITS_PER_MESSAGE = 4.5;
/**
 * The free month a partner student association's code gives a new account: AI credits for that many days, instead of
 * the Free plan's PLAN_CREDITS.free (NO_CODE_CREDITS in the app). Unused credits expire when the month ends. Each AE
 * can be given its own numbers; these are the defaults.
 */
export const AE_TRIAL_CREDITS = 2500;
export const AE_TRIAL_DAYS = 30;

/**
 * The app's «rankings» switch (public.server_feature_flags), off for students since 14 Dec 2026. While it is off the
 * site names no rankings; when it goes on in the app, set this to true, build and publish (docs/interruptores.md there).
 */
export const RANKINGS_ON = false;
