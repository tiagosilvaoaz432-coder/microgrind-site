/**
 * Homepage renderer (PT-PT and EN). Simplified on 12 Dec 2026 from 13 blocks to 7:
 * hero → the Subject Map (with how it works in three lines) → study modes → Agenda → also in the app → progress
 * → who it is for + call to action → FAQ.
 * Interactive demos are driven by /mg.js and work without it as static illustrations.
 */
import { ogImageTags, ogImageUrl } from './og.mjs';
import { ga4HeadSnippet } from '../lib/ga4.mjs';
import { FEATURE_ANCHORS } from './anchors.mjs';
import { esc, headAssets, renderCookieBanner, renderFooter, renderHeader, renderInstallDialog } from './chrome.mjs';
import { HOME, ORIGIN, WEB_APP } from './content.mjs';
import { HOME_COPY } from './home-copy.mjs';
import { chapterCard, progressRing, subjectProgress } from './learning-path.mjs';
import { jsonLd } from './render.mjs';

function svg(inner, cls = '') {
  const c = cls ? ` class="${cls}"` : '';
  return `<svg${c} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

const I = {
  map: svg('<circle cx="12" cy="5.5" r="2.2"></circle><circle cx="5.5" cy="18" r="2.2"></circle><circle cx="18.5" cy="18" r="2.2"></circle><path d="M11 7.5 6.6 16"></path><path d="m13 7.5 4.4 8.5"></path><path d="M7.7 18h8.6"></path>'),
  file: svg('<path d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V7z"></path><path d="M14 3v4h4"></path><path d="M9 12.5h6M9 16h4"></path>'),
  lesson: svg('<path d="M4 6.5 12 3l8 3.5-8 3.5z"></path><path d="M7 8.3v4.4c0 1.6 2.2 2.8 5 2.8s5-1.2 5-2.8V8.3"></path><path d="M20 6.5v5"></path>'),
  cards: svg('<rect x="6.5" y="3.5" width="13" height="16" rx="2"></rect><path d="M4.5 6.5v12a2 2 0 0 0 2 2h9"></path>'),
  quiz: svg('<circle cx="12" cy="12" r="8.5"></circle><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2-2.4 3.5"></path><path d="M12 17h.01"></path>'),
  exam: svg('<rect x="5" y="3.5" width="14" height="17" rx="2"></rect><path d="M9 3.5V5.5h6V3.5"></path><path d="m8.8 12 2 2 4.2-4.2"></path>'),
  tutor: svg('<path d="M20 12.5a7.5 7.5 0 0 1-11 6.6L4 20l.9-4.7A7.5 7.5 0 1 1 20 12.5z"></path><path d="M9 11h.01M12 11h.01M15 11h.01"></path>'),
  flame: svg('<path d="M12 21c3.6 0 6-2.4 6-5.6 0-3.8-3.2-5.4-3.8-9.4-2.4 1.4-3.6 3.6-3.4 6-1.2-.6-2-1.8-2.2-3.2C6.9 10.4 6 12.6 6 15.4 6 18.6 8.4 21 12 21z"></path>'),
  bolt: svg('<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"></path>'),
  arrow: svg('<path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path>'),
  down: svg('<path d="M12 5v14"></path><path d="m6 13 6 6 6-6"></path>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"></path>'),
  play: svg('<path d="M7 4.5v15l12-7.5z"></path>'),
  spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"></path>'),
  mail: svg('<rect x="3" y="5.5" width="18" height="13" rx="2"></rect><path d="m3.5 7 8.5 6 8.5-6"></path>'),
  edit: svg('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-4-4L4 16z"></path><path d="m13.5 6.5 4 4"></path>'),
  calendar: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2"></rect><path d="M3.5 10h17M8 3v4M16 3v4"></path><path d="m9 15 2 2 4-4"></path>'),
  headphones: svg('<path d="M4 15v-3a8 8 0 0 1 16 0v3"></path><rect x="3.5" y="14" width="4.5" height="6.5" rx="1.6"></rect><rect x="16" y="14" width="4.5" height="6.5" rx="1.6"></rect>'),
  pause: svg('<path d="M8.5 5v14M15.5 5v14"></path>'),
  camera: svg('<path d="M4.5 8h3l1.6-2.5h5.8L16.5 8h3a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V9.5A1.5 1.5 0 0 1 4.5 8z"></path><circle cx="12" cy="13.3" r="3.4"></circle>'),
  note: svg('<path d="M5.5 3.5h9l4 4v13h-13z"></path><path d="M14.5 3.5v4h4"></path><path d="M8.5 12h7M8.5 15.5h5"></path>'),
  refresh: svg('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"></path><path d="M19.5 4.5v4h-4"></path>'),
  share: svg('<circle cx="17.5" cy="5.5" r="2.5"></circle><circle cx="6.5" cy="12" r="2.5"></circle><circle cx="17.5" cy="18.5" r="2.5"></circle><path d="m8.7 10.8 6.6-4M8.7 13.2l6.6 4"></path>'),
  trophy: svg('<path d="M8 4h8v5a4 4 0 0 1-8 0z"></path><path d="M8 5.5H4.5a3 3 0 0 0 3.6 4.3M16 5.5h3.5a3 3 0 0 1-3.6 4.3"></path><path d="M12 13v4M8.5 20.5h7l-.6-3.5H9.1z"></path>'),
  pin: svg('<path d="M12 21s-6.5-5.4-6.5-11a6.5 6.5 0 0 1 13 0c0 5.6-6.5 11-6.5 11z"></path><circle cx="12" cy="10" r="2.4"></circle>'),
};

function demoTag(text) {
  return `<span class="mg-demo-tag"><span class="mg-dot" aria-hidden="true"></span>${esc(text)}</span>`;
}

function kicker(text) {
  return `<p class="mg-kicker">${esc(text)}</p>`;
}

/* ---------- Hero ---------- */

function heroDevice(c) {
  const h = c.hero;
  const tabs = h.stages
    .map(
      (label, i) =>
        `<button type="button" class="mg-stage-tab${i === 0 ? ' is-on' : ''}" data-stage-tab="${i}" aria-pressed="${i === 0}"><span class="mg-stage-bar" aria-hidden="true"><span></span></span>${esc(label)}</button>`
    )
    .join('');
  const ui = c.map.path;
  const deviceChapter = chapterCard({
    n: 2,
    title: h.map.chapter,
    state: 'active',
    done: 1,
    total: 3,
    ui,
    size: 'sm',
    nodes: [
      { label: h.map.lessons[0], state: 'done', score: 85 },
      { label: h.map.lessons[1], state: 'current' },
      { label: h.map.lessons[2], state: 'open' },
    ],
  });
  const steps = h.session.steps
    .map((s, i) => `<li style="--i:${i}"><span class="dv-check" aria-hidden="true">${I.check}</span>${esc(s)}</li>`)
    .join('');
  return `<div class="mg-device-wrap" data-hero-device>
<div class="mg-device" data-tilt>
<div class="mg-device-glare" aria-hidden="true"></div>
<div class="mg-device-screen" role="img" aria-label="${esc(h.deviceLabel)}">
<div class="dv-status" aria-hidden="true"><span>9:41</span><span class="dv-island"></span><span class="dv-signal"></span></div>
<div class="dv-screen is-on" data-screen="0">
<p class="dv-title">${esc(h.upload.title)}</p>
<div class="dv-drop"><span class="dv-file">${I.file}<span><b>${esc(h.upload.file)}</b><small>${esc(h.upload.pages)}</small></span></span><span class="dv-bar"><span></span></span><small class="dv-status-text">${esc(h.upload.status)}</small></div>
<div class="dv-ghosts" aria-hidden="true"><span></span><span></span><span></span></div>
</div>
<div class="dv-screen dv-map-screen" data-screen="1">
<div class="dv-subject"><div><p class="dv-title">${esc(h.map.title)}</p><p class="dv-sub">${esc(ui.lessons(4, 13))}</p></div>${progressRing(31, 52)}</div>
${deviceChapter}
</div>
<div class="dv-screen" data-screen="2">
<p class="dv-title">${esc(h.session.title)}</p>
<div class="dv-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"></circle><circle class="dv-ring-fill" cx="60" cy="60" r="50"></circle></svg><span class="dv-ring-num"><b data-dv-clock data-total="10">0/10</b><small>${esc(h.session.topic)}</small></span></div>
<ol class="dv-steps">${steps}</ol>
<p class="dv-done">${I.spark}<span>${esc(h.session.done)}</span></p>
</div>
</div>
</div>
<div class="mg-float mg-float-score" data-depth="0.6" aria-hidden="true"><span class="mg-float-icon">${I.bolt}</span><span><small>${esc(h.chipScore)}</small><b><span data-count-to="72">72</span><i>/100</i></b></span></div>
<div class="mg-float mg-float-streak" data-depth="1" aria-hidden="true"><span class="mg-float-icon is-warm">${I.flame}</span><span><b>6</b><small>${esc(h.chipStreak)}</small></span></div>
<div class="mg-float mg-float-card" data-depth="0.35" aria-hidden="true"><small>${esc(h.chipCard)}</small><b>${esc(h.chipCardText)}</b></div>
<div class="mg-stage-tabs" role="group" aria-label="${esc(h.stagesLabel)}">${tabs}</div>
</div>`;
}

/** The buttons come right after the heading: under the text, the cookie banner covered them on a first visit (31/12/2026). */
function hero(c) {
  const h = c.hero;
  const formats = h.formats.map((f) => `<li>${esc(f)}</li>`).join('');
  return `<section class="mg-hero" data-hero>
<div class="mg-hero-bg" aria-hidden="true">
<div class="mg-aurora mg-aurora-a" data-depth="-0.4"></div>
<div class="mg-aurora mg-aurora-b" data-depth="-0.25"></div>
<div class="mg-aurora mg-aurora-c" data-depth="-0.15"></div>
<div class="mg-grid-paper"></div>
<svg class="mg-constellation" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice"><g><path d="M90 520 L260 410 L420 470 L560 330"></path><path d="M260 410 L300 250 L470 180"></path><path d="M880 140 L1010 230 L1120 160"></path><path d="M1010 230 L980 400 L1110 520"></path></g><g class="mg-constellation-dots"><circle cx="90" cy="520" r="3"></circle><circle cx="260" cy="410" r="4"></circle><circle cx="420" cy="470" r="3"></circle><circle cx="560" cy="330" r="3"></circle><circle cx="300" cy="250" r="3"></circle><circle cx="470" cy="180" r="4"></circle><circle cx="880" cy="140" r="3"></circle><circle cx="1010" cy="230" r="4"></circle><circle cx="1120" cy="160" r="3"></circle><circle cx="980" cy="400" r="3"></circle><circle cx="1110" cy="520" r="3"></circle></g></svg>
<div class="mg-cursor-light" data-cursor-light></div>
</div>
<div class="wrap mg-hero-grid">
<div class="mg-hero-copy">
<p class="slogan mg-pill" data-reveal="rise"><span class="mg-pulse" aria-hidden="true"></span>${esc(h.pill)}</p>
<h1 class="mg-h1"><span class="h1-brand">MicroGrind</span> <span class="h1-a" data-reveal="line" style="--d:80ms">${esc(h.h1a)}</span> <span class="h1-b" data-reveal="line" style="--d:220ms">${esc(h.h1b)}</span></h1>
<div class="hero-actions" data-reveal="rise" style="--d:300ms">
<a class="btn btn-lg btn-shine" href="${WEB_APP}" data-magnetic>${esc(h.primary)}${I.arrow}</a>
<a class="btn btn-lg btn-ghost" href="#${c.how.id}">${esc(h.secondary)}${I.down}</a>
</div>
<p class="mg-hero-modes" data-reveal="rise" style="--d:380ms">${esc(h.modes)}</p>
<p class="lede" data-reveal="rise" style="--d:440ms">${esc(h.lede)}</p>
<p class="support" data-reveal="rise" style="--d:560ms">${esc(h.support)}</p>
<ul class="mg-formats" aria-label="${esc(h.formatsLabel)}" data-reveal="rise" style="--d:640ms">${formats}</ul>
</div>
<div class="mg-hero-visual" data-reveal="device" style="--d:200ms">${heroDevice(c)}<p class="mg-hero-demo">${demoTag(c.demoTag)}</p></div>
</div>
</section>`;
}

/* ---------- Subject Map explorer, with how it works in three lines ---------- */

/** «Como funciona»: the three steps, text only (the hero device already shows them animated). */
function howLine(c) {
  const h = c.how;
  const steps = h.steps
    .map((st, i) => `<li data-reveal="rise" style="--d:${i * 80}ms"><span class="mg-howline-n" aria-hidden="true">${i + 1}</span><div><h3>${esc(st.h3)}</h3><p>${esc(st.p)}</p></div></li>`)
    .join('');
  return `<ol class="mg-howline" id="${h.id}" aria-label="${esc(h.kicker)}">${steps}</ol>`;
}

function mapExplorer(c) {
  const m = c.map;
  const ui = m.path;
  const tabs = m.subjects
    .map(
      (s, i) =>
        `<button type="button" role="tab" id="mx-tab-${s.id}" aria-controls="mx-panel-${s.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" class="mg-chip-tab">${esc(s.label)}</button>`
    )
    .join('');
  const panels = m.subjects
    .map((s, si) => {
      const prog = subjectProgress(s);
      const cards = prog.chapters
        .map((ch) => {
          const nodes = [...ch.lessons, ch.checkpoint].map((node) => {
            const label = node.checkpoint ? ui.checkpoint(ch.n) : node.label;
            let status;
            if (node.state === 'locked') status = ui.outlined;
            else if (node.checkpoint) status = node.state === 'done' ? ui.checkpointDone(node.score) : ui.checkpointOpen;
            else if (node.state === 'done') status = ui.done(node.score);
            else if (node.state === 'current') status = `${ui.next} · ${ui.continueLesson}`;
            else status = ui.open;
            const attrs = `data-map-lesson data-title="${esc(label)}" data-meta="${esc(`${ui.chapter(ch.n)} · ${ch.title}`)}" data-status="${esc(status)}" data-state="${node.state}" data-order="${esc(`${m.orderLabel} ${ch.n}`)}"`;
            return { ...node, label, attrs };
          });
          return chapterCard({ n: ch.n, title: ch.title, state: ch.state, done: ch.done, total: ch.total, ui, nodes, interactive: true });
        })
        .join('');
      const cur = prog.current;
      return `<div class="mx-panel${si === 0 ? ' is-on' : ''}" role="tabpanel" id="mx-panel-${s.id}" aria-labelledby="mx-tab-${s.id}"${si === 0 ? '' : ' hidden'}>
<div class="mx-phone">
<div class="mx-app" tabindex="0" aria-label="${esc(s.label)}">
<div class="lp-subject"><span class="lp-subject-icon" aria-hidden="true">${I.map}</span><div><p class="lp-subject-title">${esc(s.label)}</p><p class="lp-subject-sub">${esc(ui.lessons(prog.done, prog.total))}</p></div>${progressRing(prog.pct)}</div>
<div class="lp-next"><span class="lp-next-play" aria-hidden="true">${I.play}</span><div><p class="lp-next-label">${esc(ui.next)}</p><p class="lp-next-title">${esc(cur.label)}</p><p class="lp-next-sub">${esc(ui.continueLesson)}</p></div><span class="lp-next-arrow" aria-hidden="true">›</span></div>
<div class="lp-exam"><span aria-hidden="true">${I.exam}</span>${esc(ui.examMode)}<span class="lp-next-arrow" aria-hidden="true">›</span></div>
${cards}
</div>
</div>
<div class="mx-side" aria-live="polite">
<p class="mx-detail-meta" data-detail-meta>${esc(`${ui.chapter(cur.chapter.n)} · ${cur.chapter.title}`)}</p>
<p class="mx-detail-title" data-detail-title>${esc(cur.label)}</p>
<p class="mx-detail-status is-current" data-detail-status>${esc(`${ui.next} · ${ui.continueLesson}`)}</p>
<p class="mx-detail-order" data-detail-order>${esc(`${m.orderLabel} ${cur.chapter.n}`)}</p>
</div>
</div>`;
    })
    .join('');
  return `<section class="mg-section mg-map" id="${m.id}" aria-labelledby="${m.id}-h">
<div class="wrap">
<div class="mg-split-head">
<div>
${kicker(m.kicker)}
<h2 id="${m.id}-h" class="mg-h2" data-reveal="wipe">${esc(m.h2)}</h2>
</div>
<div class="mg-map-copy" data-reveal="rise">
<p>${m.body}</p>
<p class="mg-order-note">${I.check}<span>${esc(m.order)}</span></p>
</div>
</div>
${howLine(c)}
<div class="mg-mapx mg-glass" data-mapx data-reveal="scale">
<div class="mg-mapx-bar">
<div class="mg-chip-tabs" role="tablist" aria-label="${esc(m.tabsLabel)}">${tabs}</div>
${demoTag(c.demoData)}
</div>
${panels}
<p class="mx-hint">${esc(m.hint)}</p>
</div>
<p class="does-emph mg-quote" data-reveal="wipe">${esc(m.emph)}</p>
</div>
</section>`;
}

/* ---------- Study modes studio ---------- */

function studioLesson(f) {
  const l = f.lesson;
  const slides = l.slides
    .map((s, i) => `<div class="st-slide${i === 0 ? ' is-on' : ''}" data-slide="${i}"${i === 0 ? '' : ' hidden'}><p class="st-slide-h">${esc(s.h)}</p><p class="st-slide-p">${s.p}</p></div>`)
    .join('');
  const segs = l.slides.map((_, i) => `<span${i === 0 ? ' class="is-on"' : ''}></span>`).join('');
  return `<div class="st-lesson" data-lesson><p class="st-meta">${esc(l.topic)}</p><div class="st-segs" aria-hidden="true">${segs}</div><div class="st-slides" aria-live="polite">${slides}</div><button type="button" class="btn btn-sm" data-lesson-next data-label-next="${esc(l.next)}" data-label-restart="${esc(l.restart)}">${esc(l.next)}${I.arrow}</button></div>`;
}

function studioCards(f) {
  const d = f.cards;
  const first = d.deck[0];
  const deck = esc(JSON.stringify(d.deck));
  return `<div class="st-cards" data-cards data-deck="${deck}" data-label-done="${esc(d.doneText)}">
<p class="st-meta" data-cards-count>${esc(d.count(1, d.deck.length))}</p>
<div class="st-card-stack"><span class="st-card-shadow" aria-hidden="true"></span><span class="st-card-shadow is-2" aria-hidden="true"></span>
<button type="button" class="st-card" data-card-flip aria-pressed="false"><span class="visually-hidden">${esc(d.flip)}: </span><span class="st-card-inner"><span class="st-card-face st-front" data-card-q>${esc(first.q)}</span><span class="st-card-face st-back" data-card-a>${esc(first.a)}</span></span></button>
</div>
<p class="st-cards-done" data-cards-done hidden></p>
<div class="st-row"><button type="button" class="btn btn-sm btn-ghost" data-card-again>${esc(d.again)}</button><button type="button" class="btn btn-sm" data-card-know>${esc(d.know)}${I.check}</button><button type="button" class="btn btn-sm btn-ghost" data-card-restart hidden>${esc(d.restart)}</button></div>
</div>`;
}

function studioQuiz(f) {
  const q = f.quiz;
  const opts = q.options
    .map((o, i) => `<li><button type="button" class="st-opt" data-opt="${i}"><span class="st-opt-key" aria-hidden="true">${'ABCD'[i]}</span>${esc(o)}</button></li>`)
    .join('');
  return `<div class="st-quiz" data-quiz data-correct="${q.correct}" data-right="${esc(q.right)}" data-wrong="${esc(q.wrong)}"><p class="st-q">${esc(q.q)}</p><ol class="st-opts">${opts}</ol><p class="st-feedback" data-quiz-feedback aria-live="polite"></p><button type="button" class="btn btn-sm btn-ghost" data-quiz-retry hidden>${esc(q.retry)}</button></div>`;
}

function studioExam(f) {
  const e = f.exam;
  const cells = Array.from({ length: 10 }, (_, i) => `<span>${i + 1}</span>`).join('');
  const bars = e.topics
    .map(([t, v], i) => `<li style="--v:${v};--k:${i}"><span>${esc(t)}</span><span class="st-bar"><span></span></span></li>`)
    .join('');
  return `<div class="st-exam" data-exam>
<div class="st-exam-head"><div><p class="st-meta">${esc(e.meta)}</p><p class="st-exam-title">${esc(e.title)}</p></div><p class="st-timer" data-exam-timer aria-hidden="true">20:00</p></div>
<div class="st-exam-grid" data-exam-grid aria-hidden="true">${cells}</div>
<p class="st-meta"><b data-exam-count>0</b>/10 ${esc(e.answered)}</p>
<div class="st-row"><button type="button" class="btn btn-sm" data-exam-start>${I.play}${esc(e.start)}</button><button type="button" class="btn btn-sm btn-ghost" data-exam-submit hidden>${esc(e.submit)}</button></div>
<div class="st-exam-result" data-exam-result hidden><p class="st-exam-title">${esc(e.result)}</p><ul class="st-bars">${bars}</ul><p class="st-meta">${esc(e.resultNote)}</p><button type="button" class="btn btn-sm btn-ghost" data-exam-restart>${esc(e.restart)}</button></div>
<p class="st-paper">${I.camera}<span>${esc(e.paper)}</span></p>
</div>`;
}

/**
 * Chapter podcast (app/map/podcast/[chapterId].tsx): two voices, the transcript follows along, speed control.
 * Without JavaScript the transcript is just there to read; mg.js plays it line by line.
 */
function studioPodcast(f) {
  const p = f.podcast;
  const lines = p.lines
    .map((line) => `<li class="st-pod-line is-v${line.voice}"><b>${esc(p.voices[line.voice])}</b><span>${esc(line.text)}</span></li>`)
    .join('');
  const speeds = esc(JSON.stringify(p.speeds));
  return `<div class="st-pod" data-podcast data-label-play="${esc(p.play)}" data-label-pause="${esc(p.pause)}" data-label-replay="${esc(p.replay)}" data-label-speed="${esc(p.speed)}" data-speeds="${speeds}">
<div class="st-pod-head"><span class="st-pod-art" aria-hidden="true">${I.headphones}</span><div><p class="st-meta">${esc(p.topic)}</p><p class="st-exam-title">${esc(p.title)}</p><p class="st-meta">${esc(p.meta)}</p></div></div>
<div class="st-pod-bar" aria-hidden="true"><span data-pod-fill></span></div>
<div class="st-row"><button type="button" class="btn btn-sm" data-pod-play><span class="st-pod-icon is-play">${I.play}</span><span class="st-pod-icon is-pause">${I.pause}</span><span data-pod-label>${esc(p.play)}</span></button><button type="button" class="btn btn-sm btn-ghost" data-pod-speed aria-label="${esc(`${p.speed} ${p.speeds[0]}`)}">${esc(p.speeds[0])}</button></div>
<p class="st-meta st-pod-transcript">${esc(p.transcript)}</p>
<ol class="st-pod-lines" data-pod-lines>${lines}</ol>
<p class="st-pod-note">${esc(p.note)}</p>
</div>`;
}

function studioTutor(f) {
  const t = f.tutor;
  const prompts = t.prompts
    .map((p, i) => `<button type="button" class="st-prompt" data-prompt="${i}" data-answer="${esc(p.a)}">${esc(p.q)}</button>`)
    .join('');
  return `<div class="st-tutor" data-tutor data-you="${esc(t.you)}" data-name="${esc(t.title)}">
<div class="st-chat" data-chat aria-live="polite"><div class="st-msg is-ai"><span class="st-avatar" aria-hidden="true">${I.spark}</span><p>${esc(t.hello)}</p></div></div>
<div class="st-prompts">${prompts}</div>
</div>`;
}

/** Studio tab id → key in FEATURE_ANCHORS, icon and demo. */
const MODES = {
  licoes: { anchor: 'lessons', icon: I.lesson, body: studioLesson },
  podcast: { anchor: 'podcast', icon: I.headphones, body: studioPodcast },
  flashcards: { anchor: 'flashcards', icon: I.cards, body: studioCards },
  quiz: { anchor: 'quiz', icon: I.quiz, body: studioQuiz },
  exame: { anchor: 'exam', icon: I.exam, body: studioExam },
  tutor: { anchor: 'tutor', icon: I.tutor, body: studioTutor },
};

function features(c, locale) {
  const f = c.features;
  const anchorOf = (t) => FEATURE_ANCHORS[locale][MODES[t.id].anchor];
  const anchors = f.tabs.map((t) => `<span class="st-anchor" id="${anchorOf(t)}"></span>`).join('');
  const icons = f.tabs.map((t) => MODES[t.id].icon);
  const bodies = f.tabs.map((t) => MODES[t.id].body(f));
  const tabs = f.tabs
    .map(
      (t, i) =>
        `<button type="button" role="tab" id="st-tab-${t.id}" aria-controls="st-panel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" class="st-tab" data-anchor="${anchorOf(t)}"><span class="st-tab-icon">${icons[i]}</span><span class="st-tab-text"><b>${esc(t.label)}</b><small>${esc(t.blurb)}</small></span></button>`
    )
    .join('');
  const panels = f.tabs
    .map(
      (t, i) =>
        `<div class="st-panel${i === 0 ? ' is-on' : ''}" role="tabpanel" id="st-panel-${t.id}" aria-labelledby="st-tab-${t.id}" tabindex="0"${i === 0 ? '' : ' hidden'}><div class="st-window-bar"><span class="st-lights" aria-hidden="true"><i></i><i></i><i></i></span><span class="st-window-title">${icons[i]}${esc(t.label)}</span>${demoTag(c.demoTag)}</div><div class="st-body">${bodies[i]}</div></div>`
    )
    .join('');
  return `<section class="mg-section mg-features" id="${f.id}" aria-labelledby="${f.id}-h">
<div class="mg-features-bg" aria-hidden="true"></div>
<div class="wrap">
<div class="mg-center-head">
${kicker(f.kicker)}
<h2 id="${f.id}-h" class="mg-h2" data-reveal="wipe">${esc(f.h2)}</h2>
<p class="mg-lede" data-reveal="rise">${esc(f.lede)}</p>
</div>
<div class="st-anchors" aria-hidden="true">${anchors}</div>
<div class="mg-studio" data-studio data-reveal="scale">
<div class="st-tabs" role="tablist" aria-label="${esc(f.tabsLabel)}" aria-orientation="vertical"><span class="st-tab-pill" aria-hidden="true"></span>${tabs}</div>
<div class="st-stage mg-glass" data-spotlight>${panels}</div>
</div>
</div>
</section>`;
}

/* ---------- Agenda: the study calendar (a tab of the app) ---------- */

/** Illustration of the Agenda's «Hoje» card (components/planner, locales/<pt-PT|en>/planner.json, home.*). */
function agendaToday(c) {
  const d = c.agenda.demo;
  const rows = d.rows
    .map((row) => {
      const time = row.until ? `${row.time}–${row.until}` : row.time;
      let side = '';
      if (row.kind === 'done') side = `<span class="ag-state is-done">${I.check}${esc(d.done)}</span>`;
      else if (row.kind === 'next' || row.kind === 'session') side = `<span class="ag-start${row.kind === 'next' ? ' is-next' : ''}">${I.play}${esc(d.start)}</span>`;
      const mins = row.minutes ? `<span class="ag-mins">${esc(d.minutes(row.minutes))}</span>` : '';
      const moved = row.moved ? `<span class="ag-moved">${I.refresh}${esc(d.moved)}</span>` : '';
      return `<li class="ag-row is-${row.kind}"><span class="ag-time">${esc(time)}</span><span class="ag-what"><b>${esc(row.title)}</b>${mins || moved ? `<span class="ag-tags">${mins}${moved}</span>` : ''}</span>${side}</li>`;
    })
    .join('');
  return `<figure class="ag-today mg-glass" data-spotlight data-reveal="scale" aria-label="${esc(d.label)}">
<div class="ag-today-head"><div><p class="ag-today-title">${esc(d.title)}</p><p class="ag-today-sub">${esc(d.progress)} · ${esc(d.planned)}</p></div>${demoTag(c.demoTag)}</div>
<p class="ag-notice">${I.refresh}<span>${esc(d.rescheduled)}</span></p>
<ol class="ag-rows">${rows}</ol>
<p class="ag-test">${I.calendar}<span>${esc(d.test)}</span></p>
</figure>`;
}

function agenda(c) {
  const a = c.agenda;
  return `<section class="mg-section mg-agenda" id="${a.id}" aria-labelledby="${a.id}-h">
<div class="wrap ag-grid">
<div class="ag-copy">
${kicker(a.kicker)}
<h2 id="${a.id}-h" class="mg-h2" data-reveal="wipe">${esc(a.h2)}</h2>
<p class="mg-lede" data-reveal="rise">${esc(a.lede)}</p>
</div>
${agendaToday(c)}
</div>
</section>`;
}

/* ---------- Also in the app: six cards, one sentence each ---------- */

function extras(c) {
  const x = c.extras;
  const cards = x.items
    .map(
      (item, i) =>
        `<li class="mx-card mg-glass" data-spotlight data-reveal="rise" style="--d:${i * 60}ms"><div class="pg-head"><span class="pg-icon">${I[item.icon]}</span><h3>${esc(item.h3)}</h3></div><p class="pg-note">${esc(item.p)}</p></li>`
    )
    .join('');
  return `<section class="mg-section mg-extras-sec" id="${x.id}" aria-labelledby="${x.id}-h">
<div class="wrap">
${kicker(x.kicker)}
<h2 id="${x.id}-h" class="mg-h2 mg-extras-h" data-reveal="wipe">${esc(x.h2)}</h2>
<ul class="mg-extras">${cards}</ul>
</div>
</section>`;
}

/* ---------- Progress: Grind Score and streak in one card (no battles while the app's switch is off, D42) ---------- */

function progress(c) {
  const p = c.progress;
  const days = p.streak.days
    .map((d, i) => `<li class="${i < 6 ? 'is-lit' : 'is-today'}" style="--k:${i}"><span class="pg-flame" aria-hidden="true">${I.flame}</span><small>${esc(d)}</small></li>`)
    .join('');
  return `<section class="mg-section mg-progress-sec" id="${p.id}" aria-labelledby="${p.id}-h">
<div class="wrap">
<div class="mg-split-head">
<div>
${kicker(p.kicker)}
<h2 id="${p.id}-h" class="mg-h2" data-reveal="wipe">${esc(p.h2)}</h2>
</div>
<p class="mg-lede" data-reveal="rise">${esc(p.lede)}</p>
</div>
<article class="pg-card pg-duo mg-glass" data-spotlight data-reveal="rise" aria-label="${esc(`${p.score.title} · ${p.streak.title}`)}">
<div class="pg-duo-part" data-score>
<div class="pg-head"><span class="pg-icon">${I.bolt}</span><h3>${esc(p.score.title)}</h3>${demoTag(c.demoData)}</div>
<div class="pg-gauge"><svg viewBox="0 0 200 120" aria-hidden="true"><path class="pg-gauge-track" d="M20 110 A80 80 0 0 1 180 110"></path><path class="pg-gauge-fill" pathLength="100" d="M20 110 A80 80 0 0 1 180 110"></path></svg><p class="pg-gauge-num"><b><span data-count-to="72">72</span><i>${esc(p.score.max)}</i></b><span class="pg-tier">${esc(p.score.label)}</span><small>${esc(p.score.delta)}</small></p></div>
<p class="pg-note">${esc(p.score.note)}</p>
</div>
<div class="pg-duo-part" data-streak>
<div class="pg-head"><span class="pg-icon is-warm">${I.flame}</span><h3>${esc(p.streak.title)}</h3></div>
<p class="pg-streak-num"><b>6</b><small>${esc(p.streak.unit)}</small></p>
<ol class="pg-days" aria-hidden="true">${days}</ol>
<p class="pg-note">${esc(p.streak.note)}</p>
</div>
</article>
</div>
</section>`;
}

/* ---------- Who it is for + call to action ---------- */

function cta(c) {
  const k = c.cta;
  return `<section class="mg-cta" id="${k.id}" aria-labelledby="mg-cta-h">
<div class="mg-cta-bg" aria-hidden="true"><span class="mg-cta-ring"></span><span class="mg-cta-ring is-2"></span><span class="mg-cta-ring is-3"></span></div>
<div class="wrap mg-cta-inner" data-reveal="scale">
<p class="mg-kicker is-center">${esc(k.kicker)}</p>
<h2 id="mg-cta-h" class="mg-cta-title">${esc(k.h2)}</h2>
<p class="mg-lede">${esc(k.who)}</p>
<p class="mg-lede mg-cta-note">${esc(k.p)}</p>
<div class="hero-actions is-center"><a class="btn btn-lg btn-shine" href="${WEB_APP}" data-magnetic>${esc(k.primary)}${I.arrow}</a><button class="btn btn-lg btn-ghost js-install" type="button">${esc(k.install)}</button></div>
</div>
</section>`;
}

function faq(c) {
  const f = c.faq;
  const items = f.items
    .map((item) => {
      const attr = item.negation ? ' data-seo-negation="true"' : '';
      return `<details${attr}><summary>${esc(item.q)}</summary><div class="faq-a"><div><p>${esc(item.a)}</p></div></div></details>`;
    })
    .join('');
  return `<section class="mg-section faq mg-faq" id="${f.id}" aria-labelledby="${f.id}-h">
<div class="wrap mg-faq-grid">
<div class="mg-faq-side">
<h2 id="${f.id}-h" class="mg-h2" data-reveal="wipe">${esc(f.h2)}</h2>
<p class="mg-lede">${esc(f.side)}</p>
<a class="mg-mail" href="mailto:ola@microgrind.app">${I.mail}ola@microgrind.app</a>
</div>
<div class="faq-list" data-reveal="rise">${items}</div>
</div>
</section>`;
}

function installBar(c) {
  const t = c.install;
  return `<div class="install-bar" id="install-bar" role="region" aria-label="${esc(t.region)}" hidden><div class="install-inner"><img class="install-mark" src="/logo-mark.png" width="40" height="40" alt=""><div class="install-copy"><p class="install-title">${esc(t.title)}</p><p class="install-note" id="install-note">${esc(t.note)}</p></div><div class="install-actions"><button class="btn btn-sm install-go js-install" id="install-go" type="button">${esc(t.go)}</button><button class="install-dismiss" id="install-dismiss" type="button" aria-label="${esc(t.close)}">×</button></div></div></div>`;
}

export function homeFaqs(locale) {
  return HOME_COPY[locale].faq.items.map(({ q, a }) => ({ q, a }));
}

export function renderHome(locale) {
  const c = HOME_COPY[locale];
  const spec = HOME[locale];
  const url = locale === 'en' ? `${ORIGIN}/en/` : `${ORIGIN}/`;
  const ld = jsonLd({ locale, path: c.path, title: c.title, description: spec.description, faqs: homeFaqs(locale) });
  const ogLocale = locale === 'en' ? 'en_GB' : 'pt_PT';
  const ogAlt = locale === 'en' ? 'pt_PT' : 'en_GB';
  return `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
${ga4HeadSnippet()}<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(spec.description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="pt" href="${ORIGIN}/">
<link rel="alternate" hreflang="pt-PT" href="${ORIGIN}/">
<link rel="alternate" hreflang="en" href="${ORIGIN}/en/">
<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">
<meta property="og:site_name" content="MicroGrind">
<meta property="og:type" content="website">
<meta property="og:locale" content="${ogLocale}">
<meta property="og:locale:alternate" content="${ogAlt}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(spec.description)}">
${ogImageTags(c.path, c.ogAlt, esc)}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.title)}">
<meta name="twitter:description" content="${esc(spec.description)}">
<meta name="twitter:image" content="${ogImageUrl(c.path)}">
<meta name="twitter:image:alt" content="${esc(c.ogAlt)}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<meta name="theme-color" content="#07090d">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>document.documentElement.classList.add('js');</script>
${headAssets()}
</head>
<body class="mg-home">
${renderHeader({ locale, otherPath: c.otherPath, onHome: true })}
<main id="conteudo" tabindex="-1">
${hero(c)}
${mapExplorer(c)}
${features(c, locale)}
${agenda(c)}
${extras(c)}
${progress(c)}
${cta(c)}
${faq(c)}
</main>
${renderFooter({ locale, onHome: true })}
${installBar(c)}
${renderInstallDialog(locale)}
${renderCookieBanner(locale)}
</body>
</html>
`;
}
