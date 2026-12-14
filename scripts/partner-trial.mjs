/**
 * Reads the free month an AE (student association) code gives by default from the app's SQL migrations: the column
 * defaults of public.partners.trial_credits and trial_days. They are set in `create table public.partners (…)` and can
 * be changed later with `alter table public.partners alter column <column> set default <n>`. Migrations run in file
 * order and statements in text order, so the last one wins. Each AE can be given its own numbers; the site shows the
 * default (2500 credits for 30 days since 20261203100000_partner_code_skip.sql).
 */
const COLUMNS = { credits: 'trial_credits', days: 'trial_days' };

export function partnerTrialDefaults(migrations) {
  const found = { credits: null, days: null };
  for (const { sql: raw } of migrations) {
    const sql = raw.replace(/--[^\n]*/g, '');
    const events = [];
    for (const table of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.partners\s*\(([\s\S]*?)\n\);/gi)) {
      for (const [key, column] of Object.entries(COLUMNS)) {
        const value = table[1].match(new RegExp(`^\\s*${column}\\s+integer\\b[^,\\n]*?\\bdefault\\s+(\\d+)`, 'im'));
        if (value) events.push({ at: table.index, key, value: Number(value[1]) });
      }
    }
    for (const [key, column] of Object.entries(COLUMNS)) {
      const alter = new RegExp(`alter\\s+table\\s+(?:only\\s+)?public\\.partners\\s+alter\\s+column\\s+${column}\\s+set\\s+default\\s+(\\d+)`, 'gi');
      for (const match of sql.matchAll(alter)) events.push({ at: match.index, key, value: Number(match[1]) });
    }
    events.sort((a, b) => a.at - b.at);
    for (const event of events) found[event.key] = event.value;
  }
  if (found.credits === null || found.days === null) {
    throw new Error('No default for public.partners.trial_credits and trial_days found in the app migrations');
  }
  return found;
}
