/**
 * Reads the streak's valid day from the app's SQL migrations: private.study_rules() returns one row of numbers, each
 * on its own line with a comment that names its column, e.g.
 *     300,    -- valid_day_seconds: a day counts for the streak from 5 minutes
 * The last migration that (re)defines the function wins, like applying the migrations in file order.
 */
export function streakDaySeconds(migrations) {
  let seconds = null;
  for (const { sql } of migrations) {
    const body = sql.match(/create\s+or\s+replace\s+function\s+private\.study_rules\s*\(\s*\)[\s\S]*?\$\$([\s\S]*?)\$\$/i);
    if (!body) continue;
    const value = body[1].match(/(\d+)\s*,?\s*--\s*valid_day_seconds\b/);
    if (!value) throw new Error('private.study_rules() has no valid_day_seconds value');
    seconds = Number(value[1]);
  }
  if (seconds === null) throw new Error('No private.study_rules() found in the app migrations');
  return seconds;
}
