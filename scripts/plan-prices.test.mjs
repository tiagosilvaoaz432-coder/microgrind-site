import assert from 'node:assert/strict';
import { test } from 'node:test';

import { planPricesFromMigrations } from './plan-prices.mjs';

// Same shape as the app's seed (appfiles/supabase/migrations/20261205100000_pricing_2026.sql).
const SEED = `create table public.plan_prices (
  lookup_key text primary key check (lookup_key ~ '^[a-z0-9_]{3,60}$'),
  amount_cents integer not null check (amount_cents > 0)
);

comment on table public.plan_prices is
  'catalog legacy = sold until 2026-12-05 (still recognised); catalog 2026 = Plus, Pro and Ultra. Not personal data.';

insert into public.plan_prices
  (lookup_key, plan_code, catalog, period, billing_interval, interval_count, months, amount_cents, position)
values
  -- Sold until now. Never deleted.
  ('plus_monthly', 'plus', 'legacy', 'month', 'month', 1, 1, 499, 10),
  ('epoca_8w', 'season', 'legacy', 'one_time', null, null, null, 1999, 40),
  -- 2026: 20%, 40% and 60% less per month than the monthly price.
  ('plus_month_2026', 'plus', '2026', 'month', 'month', 1, 1, 999, 10),
  ('plus_year_2026', 'plus', '2026', 'year', 'year', 1, 12, 4788, 13);

alter table public.plan_prices enable row level security;
grant select, insert, update, delete on table public.plan_prices to service_role;
create or replace function public.plan_price_on_sale(p_user_id uuid, p_lookup_key text)
returns jsonb language sql stable as $$
  select to_jsonb(p) from public.plan_prices p where p.lookup_key = p_lookup_key;
$$;`;

test('reads the seed: every column, numbers as numbers, null as null', () => {
  const rows = planPricesFromMigrations([{ name: '1_pricing.sql', sql: SEED }]);
  assert.deepEqual(
    rows.map((row) => row.lookup_key),
    ['plus_monthly', 'epoca_8w', 'plus_month_2026', 'plus_year_2026']
  );
  assert.deepEqual(rows.at(-1), {
    lookup_key: 'plus_year_2026',
    plan_code: 'plus',
    catalog: '2026',
    period: 'year',
    billing_interval: 'year',
    interval_count: 1,
    months: 12,
    amount_cents: 4788,
    position: 13,
  });
  assert.equal(rows[1].months, null);
});

test('later migrations win: a new amount, a removed row', () => {
  const rows = planPricesFromMigrations([
    { name: '1_pricing.sql', sql: SEED },
    {
      name: '2_change.sql',
      sql: `-- update public.plan_prices set amount_cents = 1 where lookup_key = 'plus_month_2026';
update public.plan_prices set amount_cents = 899 where lookup_key = 'plus_month_2026';
delete from public.plan_prices where lookup_key = 'plus_monthly';`,
    },
  ]);
  assert.deepEqual(
    rows.map((row) => [row.lookup_key, row.amount_cents]),
    [
      ['epoca_8w', 1999],
      ['plus_month_2026', 899],
      ['plus_year_2026', 4788],
    ]
  );
});

test('fails on a change it cannot read, on an unknown row and when nothing is found', () => {
  assert.throws(
    () => planPricesFromMigrations([{ name: '1.sql', sql: SEED }, { name: '2.sql', sql: "update public.plan_prices set amount_cents = amount_cents * 2 where catalog = '2026';" }]),
    /2\.sql: a change to public\.plan_prices/
  );
  assert.throws(() => planPricesFromMigrations([{ name: '1.sql', sql: SEED }, { name: '2.sql', sql: 'truncate public.plan_prices;' }]), /does not understand/);
  assert.throws(
    () => planPricesFromMigrations([{ name: '1.sql', sql: "update public.plan_prices set amount_cents = 5 where lookup_key = 'nope';" }]),
    /unknown plan_prices row nope/
  );
  assert.throws(
    () => planPricesFromMigrations([{ name: '1.sql', sql: "insert into public.plan_prices (lookup_key, amount_cents) values ('a_key', 1) on conflict (lookup_key) do update set amount_cents = 1;" }]),
    /on conflict/
  );
  assert.throws(() => planPricesFromMigrations([{ name: '1.sql', sql: "insert into public.plan_prices (lookup_key, amount_cents) values ('a_key');" }]), /1 values for 2 columns/);
  assert.throws(() => planPricesFromMigrations([{ name: 'x.sql', sql: "update public.plans set price_cents = 999 where code = 'plus';" }]), /No public\.plan_prices rows/);
});

test('on conflict do nothing adds new keys and keeps the rows already there (app migration 20261216113700)', () => {
  const rows = planPricesFromMigrations([
    { name: '1.sql', sql: "insert into public.plan_prices (lookup_key, amount_cents) values ('a_key', 1);" },
    {
      name: '2.sql',
      sql: "insert into public.plan_prices (lookup_key, amount_cents) values ('a_key', 9), ('b_key', 2) on conflict (lookup_key) do nothing;",
    },
    { name: '3.sql', sql: "insert into public.plan_prices (lookup_key, amount_cents) values ('c_key', 3) on conflict do nothing;" },
  ]);
  assert.deepEqual(rows, [
    { lookup_key: 'a_key', amount_cents: 1 },
    { lookup_key: 'b_key', amount_cents: 2 },
    { lookup_key: 'c_key', amount_cents: 3 },
  ]);
});
