import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { INDEXNOW_KEY, changedPaths, indexNowBody, liveLastmod, submitChanged } from './indexnow.mjs';
import { resolveLastmod } from '../marketing/lastmod.mjs';

const page = (hash) => ({ hash, date: '2026-12-31' });

test('the key file at the site root holds exactly the key', () => {
  assert.match(INDEXNOW_KEY, /^[0-9a-f]{32}$/);
  assert.equal(readFileSync(new URL(`../deploy/site-root/${INDEXNOW_KEY}.txt`, import.meta.url), 'utf8'), INDEXNOW_KEY);
});

test('changed, new and removed pages are told; the others are not, even with the same date', () => {
  const before = { '/': page('a'), '/planos/': page('b'), '/antiga/': page('c') };
  const after = { '/': page('a2'), '/planos/': page('b'), '/nova/': page('d') };
  assert.deepEqual(changedPaths(before, after), ['/', '/antiga/', '/nova/']);
  assert.deepEqual(changedPaths(after, after), []);
  assert.deepEqual(changedPaths({}, after), ['/', '/nova/', '/planos/']);
});

test('one request with full addresses, the key and where it lives', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push([url, init]);
    return new Response('', { status: 202 });
  };
  assert.deepEqual(await submitChanged({ before: {}, after: { '/en/': page('x') }, fetchImpl }), ['/en/']);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'https://api.indexnow.org/indexnow');
  assert.equal(calls[0][1].method, 'POST');
  assert.deepEqual(JSON.parse(calls[0][1].body), {
    host: 'microgrind.app',
    key: INDEXNOW_KEY,
    keyLocation: `https://microgrind.app/${INDEXNOW_KEY}.txt`,
    urlList: ['https://microgrind.app/en/'],
  });
  assert.deepEqual(indexNowBody([]).urlList, []);
});

test('nothing changed sends nothing, and a refusal is an error', async () => {
  const same = { '/': page('a') };
  assert.deepEqual(await submitChanged({ before: same, after: same, fetchImpl: () => assert.fail('no request') }), []);
  let calls = 0;
  const refuse = async () => (calls += 1, new Response('bad key', { status: 403 }));
  await assert.rejects(submitChanged({ before: {}, after: same, fetchImpl: refuse, waits: [0, 0] }), /403: bad key/);
  assert.equal(calls, 1, 'a refusal is not tried again');
});

test('a busy service or a network failure is tried again, and then given up', async () => {
  const after = { '/': page('a') };
  const answers = [() => new Response('slow down', { status: 429 }), () => { throw new Error('timeout'); }, () => new Response('', { status: 200 })];
  assert.deepEqual(await submitChanged({ before: {}, after, fetchImpl: async () => answers.shift()(), waits: [0, 0] }), ['/']);
  let calls = 0;
  await assert.rejects(submitChanged({ before: {}, after, fetchImpl: async () => (calls += 1, new Response('', { status: 503 })), waits: [0, 0] }), /503/);
  assert.equal(calls, 3);
});

test('a new title or description counts as a change, without moving the date of the page', () => {
  const html = (title, main) => `<html><head><title>${title}</title><meta name="description" content="d"></head><body><main>${main}</main></body></html>`;
  const build = (doc, stored, day) => resolveLastmod(new Map([['/', doc]]), stored, day).manifest;
  const before = build(html('A', 'x'), {}, '2026-01-01');
  const after = build(html('B', 'x'), before, '2026-02-02');
  assert.equal(after['/'].date, '2026-01-01');
  assert.deepEqual(changedPaths(before, after), ['/']);
  assert.deepEqual(changedPaths(before, build(html('A', 'x'), before, '2026-02-02')), []);
});

test('the first time there is no live list; any other failure is not read as «every page changed»', async () => {
  assert.deepEqual(await liveLastmod(async () => new Response('', { status: 404 })), {});
  assert.deepEqual(await liveLastmod(async () => Response.json({ '/': page('a') })), { '/': page('a') });
  await assert.rejects(liveLastmod(async () => new Response('', { status: 503 })), /503/);
});
