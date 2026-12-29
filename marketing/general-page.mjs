/**
 * Renders the general guides (/estudar/exames-da-faculdade/ and the others in study/general.mjs). Same chrome and
 * styles as the subject guides of study-page.mjs, but free-form sections instead of a fixed plan and mini-test.
 */
import { esc } from './chrome.mjs';
import { closingBand } from './page-layout.mjs';
import { ctaBlock, hero, PRACTICE_TEXT, shell } from './practice-page.mjs';
import { studyCrumbs, studyHub, studyLd, studyPath } from './study-page.mjs';
import { generalGuides } from './study/general.mjs';
import { studyGuides } from './study/index.mjs';

/** Escaped text with [label](/path/) and [label](https://…) turned into links. */
export function inline(text) {
  return esc(text).replace(/\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g, (_, label, href) => `<a href="${href}"${href.startsWith('/') ? '' : ' rel="noopener"'}>${label}</a>`);
}

function renderTable({ caption, headers, rows }) {
  const head = headers.map((cell) => `<th scope="col">${esc(cell)}</th>`).join('');
  const body = rows.map(([first, ...rest]) => `<tr><th scope="row">${inline(first)}</th>${rest.map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('');
  return `<div class="compare gg-table" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption class="visually-hidden">${esc(caption)}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

export function renderGuideBlock(block) {
  if (block.p) return `<p>${inline(block.p)}</p>`;
  if (block.list) return `<ul class="sg-mistakes">${block.list.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`;
  if (block.steps) return `<ol class="sg-topics">${block.steps.map(([name, text]) => `<li><b>${esc(name)}.</b> ${inline(text)}</li>`).join('')}</ol>`;
  if (block.plan) return `<ol class="sg-plan">${block.plan.map(([when, text]) => `<li><span class="sg-week">${esc(when)}</span><span>${inline(text)}</span></li>`).join('')}</ol>`;
  if (block.table) return renderTable(block.table);
  throw new Error(`Unknown guide block: ${Object.keys(block)}`);
}

export function renderGeneralPage(guide, { analytics = true } = {}) {
  const pt = PRACTICE_TEXT.pt;
  const hub = studyHub('pt');
  const path = studyPath(guide);
  const sections = guide.sections
    .map((section) => `<section class="pq-guide gg-section" aria-labelledby="${section.id}">
<h2 id="${section.id}" class="pq-h2">${esc(section.h2)}</h2>
${section.blocks.map(renderGuideBlock).join('\n')}
</section>`)
    .join('\n');
  const faqs = guide.faqs.map((f) => `<details class="pq-faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n');
  const related = guide.related
    .map((slug) => {
      const other = [...generalGuides, ...studyGuides].find((g) => g.slug === slug);
      if (!other) throw new Error(`${guide.slug}: related guide ${slug} does not exist`);
      return `<li><a href="${studyPath(other)}">${esc(other.h1)}</a></li>`;
    })
    .join('');
  const body = `${hero({ crumbs: studyCrumbs(guide, 'pt'), kicker: hub.kicker, h1: guide.h1, lede: guide.lede })}
<div class="wrap pq-body sg-body">
<section class="gg-answer mg-glass" aria-labelledby="resposta">
<h2 id="resposta" class="pq-h2">${esc(guide.answer.h2)}</h2>
<p>${esc(guide.answer.text)}</p>
</section>
${sections}
${ctaBlock(guide, { id: 'pq-cta', final: true })}
<section class="pq-faqs" aria-labelledby="pq-faq-h">
<h2 id="pq-faq-h" class="pq-h2">${pt.faqTitle}</h2>
${faqs}
</section>
<nav class="pq-related" aria-labelledby="sg-related-h"><h2 id="sg-related-h" class="pq-h2">Continua a ler</h2><ul>${related}</ul><p><a href="${hub.path}">Ver todos os guias</a></p></nav>
<p class="pq-disclaimer">${esc(guide.note)}</p>
</div>
${closingBand('pt')}`;
  return shell({ path, title: guide.title, description: guide.description, ld: studyLd(guide), analytics, body, locale: 'pt' });
}
