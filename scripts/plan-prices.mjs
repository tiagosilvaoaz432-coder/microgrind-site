/**
 * Reads public.plan_prices from the app's SQL migrations, in file order (later statements win), so the site's
 * prices can be compared with what the app sells. Understands the forms the app uses or may use:
 *   insert into public.plan_prices (lookup_key, plan_code, catalog, period, ..., months, amount_cents, ...) values (...), (...);
 *   update public.plan_prices set amount_cents = 999 where lookup_key = 'plus_month_2026';
 *   delete from public.plan_prices where lookup_key = 'plus_month_2026';
 *   insert ... values (...) on conflict (lookup_key) do nothing;   (a key already there keeps its row)
 * Any other statement that writes plan_prices fails loudly instead of being skipped.
 * Returns one object per lookup key with the columns of the insert (numbers as numbers, null as null).
 */

/** Splits one VALUES tuple body into SQL literals: 'text' (with '' escapes), numbers and null. */
function literals(tuple) {
  const values = [];
  for (const [, quoted, bare] of tuple.matchAll(/\s*(?:'((?:[^']|'')*)'|([^,']+?))\s*(?:,|$)/g)) {
    if (quoted !== undefined) values.push(quoted.replaceAll("''", "'"));
    else if (/^null$/i.test(bare)) values.push(null);
    else if (/^-?\d+$/.test(bare)) values.push(Number(bare));
    else throw new Error(`Unexpected value in public.plan_prices: ${bare}`);
  }
  return values;
}

export function planPricesFromMigrations(migrations) {
  const rows = new Map();
  for (const { name, sql } of migrations) {
    const text = sql.replace(/--[^\n]*/g, '');
    for (const statement of text.split(';')) {
      if (!/\bplan_prices\b/i.test(statement)) continue;
      const insert = statement.match(/\binsert\s+into\s+(?:public\.)?plan_prices\s*\(([^)]*)\)\s*values\s*([\s\S]*)$/i);
      if (insert) {
        // «on conflict (lookup_key) do nothing»: a row whose lookup key is already there is kept as it was.
        const conflict = insert[2].match(/\bon\s+conflict\b([\s\S]*)$/i);
        if (conflict && !/^\s*(?:\(\s*lookup_key\s*\)\s*)?do\s+nothing\s*$/i.test(conflict[1])) {
          throw new Error(`${name}: insert into public.plan_prices ... on conflict${conflict[1]} is not understood; update scripts/plan-prices.mjs`);
        }
        const keepExisting = Boolean(conflict);
        const valuesText = conflict ? insert[2].slice(0, conflict.index) : insert[2];
        const columns = insert[1].split(',').map((column) => column.trim().toLowerCase());
        for (const [, tuple] of valuesText.matchAll(/\(([^()]*)\)/g)) {
          const values = literals(tuple);
          if (values.length !== columns.length) throw new Error(`${name}: a public.plan_prices row has ${values.length} values for ${columns.length} columns`);
          const row = Object.fromEntries(columns.map((column, index) => [column, values[index]]));
          if (!row.lookup_key) throw new Error(`${name}: a public.plan_prices row has no lookup_key`);
          if (keepExisting && rows.has(row.lookup_key)) continue;
          rows.set(row.lookup_key, row);
        }
        continue;
      }
      const update = statement.match(/^\s*update\s+(?:public\.)?plan_prices\s+set\s+amount_cents\s*=\s*(\d+)\s+where\s+lookup_key\s*=\s*'(\w+)'\s*$/i);
      if (update) {
        const row = rows.get(update[2]);
        if (!row) throw new Error(`${name}: updates unknown plan_prices row ${update[2]}`);
        rows.set(update[2], { ...row, amount_cents: Number(update[1]) });
        continue;
      }
      const remove = statement.match(/^\s*delete\s+from\s+(?:public\.)?plan_prices\s+where\s+lookup_key\s*=\s*'(\w+)'\s*$/i);
      if (remove) {
        rows.delete(remove[1]);
        continue;
      }
      if (/^\s*(?:update|delete\s+from|truncate(?:\s+table)?|insert\s+into)\s+(?:public\.)?plan_prices\b/i.test(statement)) {
        throw new Error(`${name}: a change to public.plan_prices that scripts/plan-prices.mjs does not understand; update it`);
      }
    }
  }
  if (rows.size === 0) throw new Error('No public.plan_prices rows found in the app migrations');
  return [...rows.values()];
}
