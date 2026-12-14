// NOVO-48 (auditoria da app): check-app-parity reads the app's files with LF line ends, so a Windows checkout of the
// app (CRLF) passes the same checks as the Linux CI.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { lf, readAppText } from './app-text.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

test('CRLF becomes LF; LF and lone CR stay', () => {
  assert.equal(lf('a\r\nb\nc\r\n'), 'a\nb\nc\n');
  assert.equal(lf('x\ry'), 'x\ry');
  assert.equal(lf(''), '');
});

test('a CRLF file of the app reads like the LF one (the ads_clean_path fragment)', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'app-text-'));
  try {
    const sql = "create or replace function private.ads_clean_path(p text)\nreturns text as $$\n  select left(v, 200\n  );\n$$;\n";
    const file = path.join(dir, 'm.sql');
    writeFileSync(file, sql.replace(/\n/g, '\r\n'));
    assert.ok(!readFileSync(file, 'utf8').includes('200\n'), 'the raw CRLF text misses the fragment');
    assert.equal(readAppText(file), sql);
    assert.ok(readAppText(file).includes('200\n'), 'read through readAppText it has it');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('check-app-parity reads every app text file through readAppText', () => {
  const source = readFileSync(path.join(here, 'check-app-parity.mjs'), 'utf8');
  assert.ok(source.includes("import { readAppText } from './app-text.mjs';"));
  assert.ok(!/\breadFileSync\s*\(/.test(source), 'no readFileSync left: it would keep CRLF');
  assert.ok((source.match(/readAppText\(/g) ?? []).length >= 5, 'migrations, upload-limit, attribution and the cookie banner');
});
