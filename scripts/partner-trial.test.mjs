import assert from 'node:assert/strict';
import { test } from 'node:test';

import { partnerTrialDefaults } from './partner-trial.mjs';

const create = (credits, days) => `create table public.partners (
  id uuid primary key default gen_random_uuid(),
  commission_rate numeric(5, 4) not null default 0.10
    check (commission_rate >= 0 and commission_rate <= 1),
  trial_credits integer not null default ${credits} check (trial_credits between 0 and 1000000),
  trial_days integer not null default ${days} check (trial_days between 1 and 366),
  constraint partners_valid_window check (
    valid_from is null or valid_until is null or valid_until > valid_from
  )
);

create table public.partner_redemptions (
  trial_credits integer not null default 7 check (trial_credits >= 0)
);`;

test('reads the defaults of public.partners and lets a later change win', () => {
  assert.deepEqual(partnerTrialDefaults([{ name: '1.sql', sql: create(1000, 30) }]), { credits: 1000, days: 30 });
  assert.deepEqual(
    partnerTrialDefaults([
      { name: '1.sql', sql: create(1000, 30) },
      { name: '2.sql', sql: 'select 1;' },
      { name: '3.sql', sql: 'alter table public.partners alter column trial_credits set default 2500;' },
    ]),
    { credits: 2500, days: 30 }
  );
  assert.deepEqual(
    partnerTrialDefaults([
      { name: '1.sql', sql: create(1000, 30) },
      { name: '2.sql', sql: 'alter table only public.partners alter column trial_days set default 14;\nalter table public.partners alter column trial_days set default 21;' },
    ]),
    { credits: 1000, days: 21 }
  );
});

test('ignores other tables and commented-out statements', () => {
  assert.deepEqual(
    partnerTrialDefaults([
      { name: '1.sql', sql: create(2500, 30) },
      { name: '2.sql', sql: '-- alter table public.partners alter column trial_credits set default 1;\nalter table public.partner_trial_intents alter column trial_credits set default 9;' },
    ]),
    { credits: 2500, days: 30 }
  );
});

test('fails when there is no default', () => {
  assert.throws(() => partnerTrialDefaults([{ name: 'x.sql', sql: 'create table t (id int);' }]), /No default for public\.partners/);
});
