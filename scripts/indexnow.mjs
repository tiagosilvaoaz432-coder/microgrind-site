#!/usr/bin/env node
/**
 * IndexNow: after a publication, tells Bing (and the other search engines that share these notices) which pages changed,
 * so search results and the AI assistants that read them get the new text sooner. Google does not use it: there, the
 * owner asks for indexing in Search Console.
 *
 * The published folder carries /lastmod.json (marketing/lastmod.json, the hashes of each page: assemble-pages-site.mjs),
 * so what changed is the difference between the file that was live before the deploy and the new one. The key must answer
 * at /<key>.txt and is readable in this public repository. That is a small, accepted risk: with it, somebody could only send
 * notices about pages of microgrind.app. To change it, write a new constant here and rename the .txt file.
 *
 * publish-site.yml (MicroGrind repo) runs both steps, only for production, and a failure never stops a publication:
 *   node scripts/indexnow.mjs before <file>   before the deploy: keeps the live /lastmod.json
 *   node scripts/indexnow.mjs submit <file>   after it: sends the pages that changed, are new or are gone
 * If a notice is lost, the next publication cannot tell. This one sends every page again, from any computer:
 *   node scripts/indexnow.mjs all
 */
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

import { readLastmod } from '../marketing/lastmod.mjs';

export const INDEXNOW_KEY = '72d267aa9519e6755b3030a20890e1b2';
const ORIGIN = 'https://microgrind.app';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const TIMEOUT_MS = 20_000;
const RETRY_WAITS_MS = [5_000, 15_000];

/** Paths whose content, title or description differs between two lastmod.json files: changed, new and removed ones. */
export function changedPaths(before, after) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((path) => before[path]?.hash !== after[path]?.hash || before[path]?.head !== after[path]?.head)
    .sort();
}

export function indexNowBody(paths) {
  return {
    host: new URL(ORIGIN).host,
    key: INDEXNOW_KEY,
    keyLocation: `${ORIGIN}/${INDEXNOW_KEY}.txt`,
    urlList: paths.map((path) => `${ORIGIN}${path}`),
  };
}

/** The live /lastmod.json, or {} when there is none yet (then every page counts as changed). */
export async function liveLastmod(fetchImpl = fetch) {
  const res = await fetchImpl(`${ORIGIN}/lastmod.json`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (res.status === 404) return {};
  if (!res.ok) throw new Error(`${ORIGIN}/lastmod.json answered ${res.status}`);
  return res.json();
}

/** Sends the notice, trying again when the service is busy or out. Returns the paths sent; none when nothing changed. */
export async function submitChanged({ before, after, fetchImpl = fetch, waits = RETRY_WAITS_MS }) {
  const paths = changedPaths(before, after);
  if (paths.length === 0) return paths;
  for (let attempt = 0; ; attempt += 1) {
    let problem;
    let again = true;
    try {
      const res = await fetchImpl(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(indexNowBody(paths)),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      // 200: received; 202: received, key still to be checked.
      if (res.status === 200 || res.status === 202) return paths;
      problem = new Error(`IndexNow answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
      again = res.status === 429 || res.status >= 500;
    } catch (error) {
      problem = error;
    }
    if (!again || attempt >= waits.length) throw problem;
    await new Promise((resolve) => setTimeout(resolve, waits[attempt]));
  }
}

async function main([command, file]) {
  if (command !== 'all' && (!file || !['before', 'submit'].includes(command))) {
    console.error('Usage: node scripts/indexnow.mjs before|submit <file>, or all');
    process.exit(2);
  }
  if (command === 'before') {
    const live = await liveLastmod();
    writeFileSync(file, JSON.stringify(live));
    console.log(`${Object.keys(live).length} page(s) listed on the live site.`);
    return;
  }
  // Without the first step there is no telling what changed: better no notice than one about every page.
  if (command === 'submit' && !existsSync(file)) throw new Error(`Missing ${file}: the "before" step did not run.`);
  const before = command === 'all' ? {} : JSON.parse(readFileSync(file, 'utf8'));
  const paths = await submitChanged({ before, after: readLastmod() });
  console.log(paths.length ? `IndexNow told about ${paths.length} page(s):\n  ${paths.join('\n  ')}` : 'No page changed: nothing to tell IndexNow.');
}

const entry = process.argv[1];
if (entry && existsSync(entry) && import.meta.url === pathToFileURL(realpathSync(entry)).href) {
  main(process.argv.slice(2)).catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    // In GitHub Actions this shows on the run, which stays green (continue-on-error).
    console.error(`${process.env.GITHUB_ACTIONS === 'true' ? '::warning::' : ''}${message} Bing was not told. To send every page: node scripts/indexnow.mjs all`);
    process.exitCode = 1;
  });
}
