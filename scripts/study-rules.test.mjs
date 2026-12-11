import assert from 'node:assert/strict';
import { test } from 'node:test';

import { streakDaySeconds } from './study-rules.mjs';

const rules = (seconds) => `create or replace function private.study_rules()
returns table (valid_day_seconds integer, daily_credit_seconds integer)
language sql
as $$
  select
    ${seconds},    -- valid_day_seconds: a day counts for the streak from 5 minutes
    7200;   -- daily_credit_seconds: at most 120 minutes a day count
$$;`;

test('reads valid_day_seconds and lets a later definition win', () => {
  assert.equal(streakDaySeconds([{ name: '1.sql', sql: rules(300) }]), 300);
  assert.equal(
    streakDaySeconds([
      { name: '1.sql', sql: rules(300) },
      { name: '2.sql', sql: 'select 1;' },
      { name: '3.sql', sql: rules(600) },
    ]),
    600
  );
});

test('fails when the function or the value is missing', () => {
  assert.throws(() => streakDaySeconds([{ name: 'x.sql', sql: 'create table t (id int);' }]), /No private\.study_rules/);
  assert.throws(
    () => streakDaySeconds([{ name: 'y.sql', sql: 'create or replace function private.study_rules() returns int language sql as $$ select 300; $$;' }]),
    /no valid_day_seconds/
  );
});
