/* MicroGrind site runtime. No dependencies.
 * Every loop pauses off-screen and every effect settles to a static state with prefers-reduced-motion. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var lang = (root.getAttribute('lang') || 'pt').slice(0, 2);
  var isHome = doc.body.classList.contains('mg-home');
  var hasIO = 'IntersectionObserver' in window;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function reduced() { return motion.matches; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function onMotionChange(fn) {
    if (motion.addEventListener) motion.addEventListener('change', fn);
    else if (motion.addListener) motion.addListener(fn);
  }
  /** Calls cb(true/false) as el enters/leaves the viewport. */
  function watch(el, cb, threshold) {
    if (!hasIO) { cb(true); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { cb(e.isIntersecting); });
    }, { threshold: threshold || 0 }).observe(el);
  }
  function restartAnim(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* ---------- Header, progress, menu, active section ---------- */

  var header = $('[data-header]');
  var progressBar = $('[data-scroll-progress]');
  var ticking = false;
  var scrollHandlers = [];

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY;
      if (header) header.classList.toggle('is-stuck', y > 8);
      if (progressBar) {
        var max = doc.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
      }
      scrollHandlers.forEach(function (fn) { fn(y); });
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  var menuBtn = $('[data-menu]');
  var sheet = $('[data-sheet]');
  function setMenu(open) {
    if (!menuBtn || !sheet) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    sheet.hidden = !open;
  }
  if (menuBtn && sheet) {
    menuBtn.addEventListener('click', function () { setMenu(sheet.hidden); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080) setMenu(false); });
  }

  var nav = $('.mg-nav');
  if (nav && isHome && hasIO) {
    var navLinks = $$('a[data-nav]', nav);
    var pill = $('.mg-nav-pill', nav);
    var movePill = function (link) {
      if (!pill) return;
      if (!link) { nav.style.setProperty('--po', 0); return; }
      nav.style.setProperty('--px', (link.getBoundingClientRect().left - nav.getBoundingClientRect().left) + 'px');
      nav.style.setProperty('--pw', link.offsetWidth + 'px');
      nav.style.setProperty('--po', 1);
    };
    var visible = {};
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var active = null;
      navLinks.forEach(function (a) {
        var on = !active && visible[a.getAttribute('data-nav')];
        if (on) active = a;
        a.classList.toggle('is-active', !!on);
      });
      movePill(active);
    }, { rootMargin: '-45% 0px -45% 0px' });
    navLinks.forEach(function (a) {
      var target = doc.getElementById(a.getAttribute('data-nav'));
      if (target) navIO.observe(target);
    });
  }

  /* ---------- Funcionalidades / Features dropdown in the header ---------- */

  $$('[data-drop]').forEach(function (drop) {
    var toggle = $('[data-drop-toggle]', drop);
    var menu = $('[data-drop-menu]', drop);
    if (!toggle || !menu) return;
    var closeTimer = null;
    function setDrop(open) {
      window.clearTimeout(closeTimer);
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      drop.classList.toggle('is-open', open);
    }
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setDrop(menu.hidden);
      if (!menu.hidden && e.detail === 0) { var first = $('a', menu); if (first) first.focus(); }
    });
    if (finePointer.matches) {
      drop.addEventListener('mouseenter', function () { setDrop(true); });
      drop.addEventListener('mouseleave', function () { closeTimer = window.setTimeout(function () { setDrop(false); }, 160); });
    }
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setDrop(false); });
    drop.addEventListener('focusout', function (e) { if (!drop.contains(e.relatedTarget)) setDrop(false); });
    doc.addEventListener('click', function (e) { if (!drop.contains(e.target)) setDrop(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setDrop(false); toggle.focus(); }
    });
  });

  /* ---------- Reveal ---------- */

  var reveals = $$('[data-reveal]');
  var revealIO = null;
  function armReveals() {
    if (revealIO) { revealIO.disconnect(); revealIO = null; }
    if (reduced() || !hasIO) {
      reveals.forEach(function (n) { n.classList.add('is-in'); });
      return;
    }
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        revealIO.unobserve(e.target);
        if (e.target.hasAttribute('data-reveal')) e.target.classList.add('is-in');
        $$(':scope > [data-reveal="line"], :scope > [data-reveal="wipe"]', e.target).forEach(function (c) { c.classList.add('is-in'); });
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -7% 0px' });
    // Clip-path reveals have no visible area until revealed, so watch their parent instead.
    reveals.forEach(function (n) {
      if (n.classList.contains('is-in')) return;
      var v = n.getAttribute('data-reveal');
      revealIO.observe(v === 'line' || v === 'wipe' ? n.parentElement : n);
    });
  }
  armReveals();

  /* ---------- Pointer: spotlight, magnetic buttons, wordmark ---------- */

  var pointerFrame = 0;
  var lastPointer = null;
  doc.addEventListener('pointermove', function (e) {
    if (!finePointer.matches) return;
    lastPointer = e;
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(function () {
      pointerFrame = 0;
      var ev = lastPointer;
      var card = ev.target.closest && ev.target.closest('.mg-glass');
      if (card) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        card.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      }
    });
  }, { passive: true });

  $$('[data-magnetic]').forEach(function (btn) {
    btn.addEventListener('pointermove', function (e) {
      if (!finePointer.matches || reduced()) return;
      var r = btn.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      var dy = (e.clientY - (r.top + r.height / 2)) * 0.32;
      btn.style.setProperty('--mx-off', dx.toFixed(1) + 'px');
      btn.style.setProperty('--my-off', dy.toFixed(1) + 'px');
    });
    btn.addEventListener('pointerleave', function () {
      btn.style.setProperty('--mx-off', '0px');
      btn.style.setProperty('--my-off', '0px');
    });
  });

  var wordmark = $('[data-wordmark] span');
  if (wordmark) {
    var footer = wordmark.closest('footer');
    footer.addEventListener('pointermove', function (e) {
      if (!finePointer.matches) return;
      var r = wordmark.getBoundingClientRect();
      wordmark.style.setProperty('--wx', (e.clientX - r.left) + 'px');
      wordmark.style.setProperty('--wy', (e.clientY - r.top) + 'px');
    });
  }

  /* ---------- "On this page" index for content pages ---------- */

  var toc = $('[data-toc]');
  if (toc) {
    var heads = $$('.legal-inner h2').filter(function (h) { return !h.closest('.faq-list'); });
    if (heads.length >= 4) {
      var list = $('ol', toc);
      var links = heads.map(function (h, i) {
        if (!h.id) {
          var slug = (h.textContent || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          h.id = (slug || 'sec') + '-' + (i + 1);
        }
        var li = doc.createElement('li');
        var a = doc.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        list.appendChild(li);
        return a;
      });
      toc.hidden = false;
      if (hasIO) {
        var tocIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            var at = heads.indexOf(e.target);
            links.forEach(function (a, n) { a.classList.toggle('is-active', n === at); });
          });
        }, { rootMargin: '-20% 0px -70% 0px' });
        heads.forEach(function (h) { tocIO.observe(h); });
      }
    }
  }

  /* ---------- Count-up numbers ---------- */

  function countUp(el) {
    var to = parseInt(el.getAttribute('data-count-to'), 10) || 0;
    var fmt = function (n) { return Math.round(n).toLocaleString(lang === 'en' ? 'en-GB' : 'pt-PT'); };
    if (reduced()) { el.textContent = fmt(to); return; }
    var start = null;
    var dur = 1600;
    function step(t) {
      if (start === null) start = t;
      var k = clamp((t - start) / dur, 0, 1);
      el.textContent = fmt(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  $$('[data-count-to]').forEach(function (el) {
    var done = false;
    watch(el, function (inView) { if (inView && !done) { done = true; countUp(el); } }, 0.6);
  });

  /* ---------- Hero ---------- */

  var hero = $('[data-hero]');
  if (hero) {
    var device = $('.mg-device', hero);
    var light = $('[data-cursor-light]', hero);
    var heroVisible = true;
    hero.addEventListener('pointermove', function (e) {
      if (!finePointer.matches || reduced()) return;
      var r = hero.getBoundingClientRect();
      var hx = ((e.clientX - r.left) / r.width) * 2 - 1;
      var hy = ((e.clientY - r.top) / r.height) * 2 - 1;
      hero.style.setProperty('--hx', hx.toFixed(3));
      hero.style.setProperty('--hy', hy.toFixed(3));
      if (light) {
        light.style.setProperty('--cx', (e.clientX - r.left) + 'px');
        light.style.setProperty('--cy', (e.clientY - r.top) + 'px');
      }
      if (device) {
        device.style.setProperty('--ry', (-12 + hx * 10).toFixed(2) + 'deg');
        device.style.setProperty('--rx', (6 - hy * 8).toFixed(2) + 'deg');
        device.style.setProperty('--gx', (60 - hx * 30).toFixed(1) + '%');
      }
    });
    hero.addEventListener('pointerleave', function () {
      hero.style.setProperty('--hx', 0);
      hero.style.setProperty('--hy', 0);
      if (device) { device.style.removeProperty('--ry'); device.style.removeProperty('--rx'); }
    });
    watch(hero, function (v) { heroVisible = v; });
    scrollHandlers.push(function (y) {
      if (heroVisible && !reduced()) hero.style.setProperty('--scroll-y', (y * 0.5).toFixed(1) + 'px');
    });

    // Device demo: upload → map → session
    var wrap = $('[data-hero-device]', hero);
    var screens = $$('[data-screen]', wrap);
    var tabs = $$('[data-stage-tab]', wrap);
    var clock = $('[data-dv-clock]', wrap);
    var STAGE_MS = 4600;
    var stage = 0;
    var stageTimer = 0;
    var clockTimer = 0;
    var deviceVisible = false;
    wrap.style.setProperty('--stage-ms', STAGE_MS + 'ms');

    function runClock() {
      window.clearInterval(clockTimer);
      if (!clock) return;
      // Counts the session's items, like the app's progress (item n of total).
      var total = Number(clock.getAttribute('data-total')) || 10;
      var done = 0;
      clock.textContent = (reduced() ? total : 0) + '/' + total;
      if (reduced()) return;
      clockTimer = window.setInterval(function () {
        done = Math.min(total, done + 1);
        clock.textContent = done + '/' + total;
        if (done === total) window.clearInterval(clockTimer);
      }, 400);
    }
    function showStage(i, fromUser) {
      stage = i;
      screens.forEach(function (s, n) {
        if (n === i) restartAnim(s, 'is-on');
        else s.classList.remove('is-on');
      });
      tabs.forEach(function (t, n) {
        t.setAttribute('aria-pressed', String(n === i));
        t.classList.toggle('is-held', reduced());
        if (n === i) restartAnim(t, 'is-on');
        else t.classList.remove('is-on');
      });
      if (i === 2) runClock(); else window.clearInterval(clockTimer);
      schedule();
      if (fromUser) wrap.classList.add('is-touched');
    }
    function schedule() {
      window.clearTimeout(stageTimer);
      if (reduced() || !deviceVisible || doc.hidden) return;
      stageTimer = window.setTimeout(function () { showStage((stage + 1) % screens.length); }, STAGE_MS);
    }
    tabs.forEach(function (t, n) { t.addEventListener('click', function () { showStage(n, true); }); });
    watch(wrap, function (v) {
      var was = deviceVisible;
      deviceVisible = v;
      if (v && !was) showStage(stage);
      if (!v) { window.clearTimeout(stageTimer); window.clearInterval(clockTimer); }
    }, 0.25);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden && deviceVisible) schedule(); });
    onMotionChange(function () { showStage(stage); });
  }

  /* ---------- Tabs helper (roving tabindex + arrows) ---------- */

  function tablist(list, onSelect) {
    var tabs = $$('[role="tab"]', list);
    function select(i, focus) {
      tabs.forEach(function (t, n) {
        var on = n === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = doc.getElementById(t.getAttribute('aria-controls'));
        if (panel) { panel.hidden = !on; panel.classList.toggle('is-on', on); }
      });
      if (focus) tabs[i].focus();
      onSelect(i, tabs[i]);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key;
        var next = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') next = (i + 1) % tabs.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
        if (k === 'Home') next = 0;
        if (k === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });
    var initial = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
    onSelect(initial < 0 ? 0 : initial, tabs[initial < 0 ? 0 : initial]);
    return select;
  }

  /* ---------- Subject Map explorer ---------- */

  $$('[data-mapx]').forEach(function (mx) {
    var list = $('[role="tablist"]', mx);
    function bindPanel(panel) {
      if (panel.getAttribute('data-bound')) return;
      panel.setAttribute('data-bound', '1');
      var lessons = $$('[data-map-lesson]', panel);
      var meta = $('[data-detail-meta]', panel);
      var title = $('[data-detail-title]', panel);
      var status = $('[data-detail-status]', panel);
      var order = $('[data-detail-order]', panel);
      function pick(node) {
        lessons.forEach(function (n) { n.setAttribute('aria-pressed', String(n === node)); });
        meta.textContent = node.getAttribute('data-meta');
        title.textContent = node.getAttribute('data-title');
        status.textContent = node.getAttribute('data-status');
        status.className = 'mx-detail-status is-' + node.getAttribute('data-state');
        order.textContent = node.getAttribute('data-order');
      }
      lessons.forEach(function (n) { n.addEventListener('click', function () { pick(n); }); });
    }
    tablist(list, function (i) {
      var panel = $$('[role="tabpanel"]', mx)[i];
      if (panel) bindPanel(panel);
    });
  });

  /* ---------- Study modes studio ---------- */

  $$('[data-studio]').forEach(function (studio) {
    var list = $('[role="tablist"]', studio);
    var pill = $('.st-tab-pill', studio);
    function movePill(tab) {
      if (!pill || !tab) return;
      studio.style.setProperty('--ty', tab.offsetTop + 'px');
      studio.style.setProperty('--th', tab.offsetHeight + 'px');
      pill.style.setProperty('--ty', tab.offsetTop + 'px');
      pill.style.setProperty('--th', tab.offsetHeight + 'px');
    }
    var currentTab = null;
    var select = tablist(list, function (i, tab) {
      currentTab = tab;
      movePill(tab);
      if (window.innerWidth <= 1080 && tab.scrollIntoView && list.scrollWidth > list.clientWidth) {
        list.scrollTo({ left: tab.offsetLeft - 16, behavior: reduced() ? 'auto' : 'smooth' });
      }
    });
    window.addEventListener('resize', function () { movePill(currentTab); });

    // Each mode has its own link (/#tutor, /#quizzes, ...). Open that tab on load and on hash change,
    // and keep the address in step when a tab is chosen, so the link can be shared.
    var tabs = $$('[role="tab"]', list);
    function fromHash() {
      var id = '';
      try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (err) { return; }
      if (!id) return;
      for (var n = 0; n < tabs.length; n++) {
        if (tabs[n].getAttribute('data-anchor') === id) { select(n, false); return; }
      }
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var id = t.getAttribute('data-anchor');
        if (id && window.history && window.history.replaceState && window.location.hash !== '#' + id) {
          window.history.replaceState(null, '', '#' + id);
        }
      });
    });
  });

  /* ---------- Plans: billing period (Mensal, Semestral, Anual) ---------- */
  // A radio group: click or Space/Enter picks; arrows move to the previous/next period, Home/End to the first/last.
  // The cards show the period in data-period on [data-plans] (CSS hides the others).

  $$('[data-plans]').forEach(function (plans) {
    var choices = $$('[data-period-choice]', plans);
    if (!choices.length) return;
    function pick(value, focus) {
      plans.setAttribute('data-period', value);
      // The «Escolher» buttons carry the plan and the period to the app (ATV-02).
      $$('[data-plan-cta]', plans).forEach(function (a) {
        try {
          var url = new URL(a.getAttribute('href'), window.location.href);
          url.searchParams.set('period', value);
          a.setAttribute('href', url.toString());
        } catch (e) {
          /* keep the link as it is */
        }
      });
      choices.forEach(function (b) {
        var on = b.getAttribute('data-period-choice') === value;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
    }
    choices.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(b.getAttribute('data-period-choice'), false); });
      b.addEventListener('keydown', function (e) {
        var n = choices.length;
        var to;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % n;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + n) % n;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = n - 1;
        else return;
        e.preventDefault();
        pick(choices[to].getAttribute('data-period-choice'), true);
      });
    });
    pick(plans.getAttribute('data-period') || 'year', false);
  });

  // Lesson
  $$('[data-lesson]').forEach(function (el) {
    var slides = $$('[data-slide]', el);
    var segs = $$('.st-segs span', el);
    var btn = $('[data-lesson-next]', el);
    var i = 0;
    var arrow = btn.querySelector('svg');
    btn.addEventListener('click', function () {
      i = (i + 1) % slides.length;
      slides.forEach(function (s, n) { s.hidden = n !== i; });
      segs.forEach(function (s, n) { s.classList.toggle('is-on', n <= i); });
      btn.textContent = i === slides.length - 1 ? btn.getAttribute('data-label-restart') : btn.getAttribute('data-label-next');
      if (arrow) btn.appendChild(arrow);
    });
  });

  // Chapter podcast: Ouvir plays the transcript line by line, Velocidade changes the pace.
  $$('[data-podcast]').forEach(function (el) {
    var lines = $$('.st-pod-line', el);
    var fill = $('[data-pod-fill]', el);
    var play = $('[data-pod-play]', el);
    var label = $('[data-pod-label]', el);
    var speedBtn = $('[data-pod-speed]', el);
    var speeds = [];
    try { speeds = JSON.parse(el.getAttribute('data-speeds') || '[]'); } catch (err) { speeds = []; }
    var rates = [1, 1.25, 1.5, 2];
    var speed = 0;
    var heard = 0;
    var timer = 0;
    var playing = false;
    function paint() {
      lines.forEach(function (li, i) {
        li.classList.toggle('is-heard', i < heard);
        li.classList.toggle('is-now', playing && i === heard);
      });
      if (fill) fill.style.width = (lines.length ? (Math.min(heard, lines.length) / lines.length) * 100 : 0) + '%';
    }
    function setLabel(name) { if (label) label.textContent = el.getAttribute('data-label-' + name) || ''; }
    function stop() {
      window.clearTimeout(timer);
      playing = false;
      el.classList.remove('is-playing');
    }
    function finish() {
      stop();
      heard = lines.length;
      paint();
      setLabel('replay');
    }
    function next() {
      timer = window.setTimeout(function () {
        heard += 1;
        if (heard >= lines.length) { finish(); return; }
        paint();
        next();
      }, 2000 / rates[speed]);
    }
    play.addEventListener('click', function () {
      if (playing) { stop(); paint(); setLabel('play'); return; }
      if (heard >= lines.length) heard = 0;
      if (reduced()) { finish(); return; }
      playing = true;
      el.classList.add('is-playing');
      setLabel('pause');
      paint();
      next();
    });
    if (speedBtn && speeds.length) {
      speedBtn.addEventListener('click', function () {
        speed = (speed + 1) % Math.min(speeds.length, rates.length);
        speedBtn.textContent = speeds[speed];
        speedBtn.setAttribute('aria-label', (el.getAttribute('data-label-speed') || '') + ' ' + speeds[speed]);
        if (playing) { window.clearTimeout(timer); next(); }
      });
    }
    onMotionChange(function () { if (reduced() && playing) finish(); });
  });

  // Flashcards
  $$('[data-cards]').forEach(function (el) {
    var deck = JSON.parse(el.getAttribute('data-deck') || '[]');
    var card = $('[data-card-flip]', el);
    var q = $('[data-card-q]', el);
    var a = $('[data-card-a]', el);
    var count = $('[data-cards-count]', el);
    var doneP = $('[data-cards-done]', el);
    var know = $('[data-card-know]', el);
    var again = $('[data-card-again]', el);
    var restart = $('[data-card-restart]', el);
    var stack = $('.st-card-stack', el);
    var i = 0;
    var busy = false;
    function render() {
      card.setAttribute('aria-pressed', 'false');
      q.textContent = deck[i].q;
      a.textContent = deck[i].a;
      count.textContent = (i + 1) + ' / ' + deck.length;
    }
    function advance(dir) {
      if (busy) return;
      busy = true;
      var cls = dir < 0 ? 'is-out-left' : 'is-out';
      var after = function () {
        card.classList.remove('is-out', 'is-out-left');
        busy = false;
        i += 1;
        if (i >= deck.length) {
          stack.hidden = true;
          doneP.hidden = false;
          doneP.textContent = el.getAttribute('data-label-done');
          know.hidden = true; again.hidden = true; restart.hidden = false;
          restart.focus();
          return;
        }
        render();
      };
      if (reduced()) { after(); return; }
      card.classList.add(cls);
      window.setTimeout(after, 430);
    }
    card.addEventListener('click', function () {
      card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
    });
    know.addEventListener('click', function () { advance(1); });
    again.addEventListener('click', function () { advance(-1); });
    restart.addEventListener('click', function () {
      i = 0; stack.hidden = false; doneP.hidden = true;
      know.hidden = false; again.hidden = false; restart.hidden = true;
      render(); card.focus();
    });
  });

  // Quiz
  $$('[data-quiz]').forEach(function (el) {
    var correct = Number(el.getAttribute('data-correct'));
    var opts = $$('[data-opt]', el);
    var fb = $('[data-quiz-feedback]', el);
    var retry = $('[data-quiz-retry]', el);
    opts.forEach(function (o) {
      o.addEventListener('click', function () {
        var i = Number(o.getAttribute('data-opt'));
        if (i === correct) {
          o.classList.add('is-right');
          opts.forEach(function (x) { x.disabled = true; });
          fb.className = 'st-feedback is-right';
          fb.textContent = el.getAttribute('data-right');
          retry.hidden = false;
        } else {
          o.classList.add('is-wrong');
          o.disabled = true;
          fb.className = 'st-feedback is-wrong';
          fb.textContent = el.getAttribute('data-wrong');
        }
      });
    });
    retry.addEventListener('click', function () {
      opts.forEach(function (x) { x.disabled = false; x.classList.remove('is-right', 'is-wrong'); });
      fb.textContent = ''; fb.className = 'st-feedback';
      retry.hidden = true;
      opts[0].focus();
    });
  });

  // Mock exam
  $$('[data-exam]').forEach(function (el) {
    var cells = $$('[data-exam-grid] span', el);
    var timerEl = $('[data-exam-timer]', el);
    var countEl = $('[data-exam-count]', el);
    var start = $('[data-exam-start]', el);
    var submit = $('[data-exam-submit]', el);
    var result = $('[data-exam-result]', el);
    var again = $('[data-exam-restart]', el);
    var tick = 0;
    var answer = 0;
    function stop() { window.clearInterval(tick); window.clearInterval(answer); el.classList.remove('is-running'); }
    function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
    function reset() {
      stop();
      cells.forEach(function (c) { c.className = ''; });
      countEl.textContent = '0';
      timerEl.textContent = '20:00';
      result.hidden = true;
      start.hidden = false; submit.hidden = true;
    }
    start.addEventListener('click', function () {
      reset();
      start.hidden = true; submit.hidden = false;
      el.classList.add('is-running');
      var left = 1200;
      var n = 0;
      if (cells[0]) cells[0].classList.add('is-now');
      tick = window.setInterval(function () { left = Math.max(0, left - 1); timerEl.textContent = fmt(left); }, 1000);
      var step = function () {
        if (n >= cells.length) { window.clearInterval(answer); submit.focus(); return; }
        cells[n].classList.remove('is-now');
        cells[n].classList.add('is-done');
        n += 1;
        countEl.textContent = String(n);
        if (cells[n]) cells[n].classList.add('is-now');
      };
      if (reduced()) { while (n < cells.length) step(); }
      else answer = window.setInterval(step, 650);
      submit.focus();
    });
    submit.addEventListener('click', function () {
      stop();
      submit.hidden = true;
      result.hidden = false;
      again.focus();
    });
    again.addEventListener('click', function () { reset(); start.focus(); });
  });

  // AI tutor chat
  $$('[data-tutor]').forEach(function (el) {
    var chat = $('[data-chat]', el);
    var prompts = $$('[data-prompt]', el);
    var busy = false;
    function bubble(cls, text) {
      var wrap = doc.createElement('div');
      wrap.className = 'st-msg ' + cls;
      if (cls === 'is-ai') {
        var av = doc.createElement('span');
        av.className = 'st-avatar';
        av.setAttribute('aria-hidden', 'true');
        av.innerHTML = el.querySelector('.st-avatar').innerHTML;
        wrap.appendChild(av);
      }
      var p = doc.createElement('p');
      p.textContent = text || '';
      wrap.appendChild(p);
      chat.appendChild(wrap);
      chat.scrollTop = chat.scrollHeight;
      return p;
    }
    prompts.forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy) return;
        busy = true;
        b.disabled = true;
        bubble('is-you', b.textContent);
        var answer = b.getAttribute('data-answer');
        var finish = function () {
          busy = false;
          if (prompts.every(function (x) { return x.disabled; })) prompts.forEach(function (x) { x.disabled = false; });
        };
        if (reduced()) { bubble('is-ai', answer); finish(); return; }
        var typing = bubble('is-ai', '');
        typing.classList.add('st-typing');
        typing.innerHTML = '<i></i><i></i><i></i>';
        typing.setAttribute('aria-hidden', 'true');
        window.setTimeout(function () {
          typing.classList.remove('st-typing');
          typing.removeAttribute('aria-hidden');
          typing.textContent = '';
          var k = 0;
          var stream = window.setInterval(function () {
            k += 3;
            typing.textContent = answer.slice(0, k);
            chat.scrollTop = chat.scrollHeight;
            if (k >= answer.length) { window.clearInterval(stream); finish(); }
          }, 22);
        }, 800);
      });
    });
  });

  /* ---------- Cookie consent: «Estatística» and «Publicidade» (auditoria da app LEG-03, D36) ----------
   * mg-consent: Google Analytics (window.mgLoadAnalytics, lib/ga4.mjs). mg-consent-ads: the ChatGPT ads pixel
   * (window.mgLoadAds). An old single 'granted' counts as «Estatística» only, so the banner asks again; an old
   * 'denied' covered both. The app (/app/) reads the same keys (lib/cookie-consent.ts there). mg-attr.js hears
   * each saved choice (event mg:consent) to keep or delete the origin of the visit. */

  var cookieBox = $('[data-cookies]');
  var CONSENT_KEY = 'mg-consent';
  var ADS_KEY = 'mg-consent-ads';
  function readKey(key) {
    try {
      var value = window.localStorage.getItem(key);
      return value === 'granted' || value === 'denied' ? value : null;
    } catch (err) { return null; }
  }
  function readConsent() {
    var analytics = readKey(CONSENT_KEY);
    var ads = readKey(ADS_KEY) || (analytics === 'denied' ? 'denied' : null);
    return { analytics: analytics, ads: ads };
  }
  var ANALYTICS_COOKIES = /^_ga/;
  // The ads pixel: __oppref and __oppcref (the ad clicked), __obref (the browser), __oaiq_consent.
  var ADS_COOKIES = /^__(oppref|oppcref|obref|oaiq_consent)$/;
  function clearCookies(names) {
    var host = window.location.hostname.replace(/^www\./, '');
    doc.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!names.test(name)) return;
      ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
        doc.cookie = name + '=; Max-Age=0; path=/' + d;
      });
    });
  }
  function cookieBoxes() { return cookieBox ? $$('[data-cookie-category]', cookieBox) : []; }
  function tickCookieBoxes(consent) {
    cookieBoxes().forEach(function (input) { input.checked = consent[input.getAttribute('data-cookie-category')] === 'granted'; });
  }
  function tickedCookieBox(category) {
    return cookieBoxes().some(function (input) { return input.getAttribute('data-cookie-category') === category && input.checked; });
  }
  // preferences: opened from the footer, with a box for each choice and Guardar instead of Aceitar.
  function showCookies(open, preferences) {
    if (!cookieBox) return;
    $$('[data-cookie-preferences]', cookieBox).forEach(function (part) { part.hidden = !preferences; });
    $$('[data-cookie-choice="granted"]', cookieBox).forEach(function (button) { button.hidden = !!preferences; });
    cookieBox.hidden = !open;
    if (open) window.requestAnimationFrame(function () { cookieBox.classList.add('is-up'); });
    else cookieBox.classList.remove('is-up');
  }
  function saveConsent(analytics, ads) {
    var before = readConsent();
    try {
      window.localStorage.setItem(CONSENT_KEY, analytics ? 'granted' : 'denied');
      window.localStorage.setItem(ADS_KEY, ads ? 'granted' : 'denied');
    } catch (err) { /* private mode: the choice still applies to this page */ }
    if (analytics) {
      if (before.analytics !== 'granted' && typeof window.mgLoadAnalytics === 'function') window.mgLoadAnalytics();
    } else {
      if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: 'denied' });
      clearCookies(ANALYTICS_COOKIES);
    }
    if (!ads) clearCookies(ADS_COOKIES);
    else if (before.ads !== 'granted' && typeof window.mgLoadAds === 'function') window.mgLoadAds();
    try { doc.dispatchEvent(new CustomEvent('mg:consent', { detail: { analytics: analytics, ads: ads } })); } catch (err) { /* old browser */ }
    showCookies(false);
    // A withdrawn script that already loaded keeps running until the page reloads.
    if ((!analytics && window.mgAnalyticsLoaded) || (!ads && window.mgAdsLoaded)) window.location.reload();
  }
  if (cookieBox) {
    $$('[data-cookie-choice]', cookieBox).forEach(function (b) {
      b.addEventListener('click', function () {
        var choice = b.getAttribute('data-cookie-choice');
        if (choice === 'granted') saveConsent(true, true);
        else if (choice === 'denied') saveConsent(false, false);
        else saveConsent(tickedCookieBox('analytics'), tickedCookieBox('ads'));
      });
    });
    $$('[data-cookie-open]').forEach(function (b) {
      b.addEventListener('click', function () { tickCookieBoxes(readConsent()); showCookies(true, true); });
    });
    var consentNow = readConsent();
    if (!consentNow.analytics || !consentNow.ads) showCookies(true);
  }

  /* ---------- Install guide, dialog and install bar ----------
   * Markup: install.mjs. Tabs per device, steps that play the phone illustration,
   * and a <dialog> opened by every .js-install button. */

  var installDialog = $('#install-dialog');
  var ua = navigator.userAgent || '';
  var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua) && !ios;
  var mobile = ios || android;
  var platform = ios ? 'ios' : android ? 'android' : 'desktop';
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Bytedance|Snapchat|LinkedInApp|Pinterest|Line\//i.test(ua);
  var iosOther = ios && /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);
  var samsung = /SamsungBrowser/i.test(ua);
  function installText(name) { return installDialog ? installDialog.getAttribute('data-' + name) || '' : ''; }
  var installHint = inApp ? installText('hint-in-app') : iosOther ? installText('hint-ios-other') : samsung ? installText('hint-samsung') : '';

  function setupGuide(guide) {
    var tabs = $$('[role="tab"]', guide);
    var panels = $$('[role="tabpanel"]', guide);
    var live = null;
    var state = 1;
    var timer = 0;
    var seen = false;
    var paused = false;
    function count() { return live ? $$('[data-ig-step]', live).length : 0; }
    function go(n) {
      if (!live) return;
      state = n;
      var screen = $('[data-ig-screen]', live);
      if (screen) screen.setAttribute('data-state', String(n));
      $$('[data-ig-step]', live).forEach(function (step) {
        var k = Number(step.getAttribute('data-ig-step'));
        var b = $('button', step);
        step.classList.toggle('is-now', k === n);
        step.classList.toggle('is-done', k < n);
        if (k === n) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
    }
    function stop() { window.clearInterval(timer); timer = 0; }
    function play() {
      stop();
      if (paused || !seen || reduced()) return;
      timer = window.setInterval(function () { go(state % count() + 1); }, 2600);
    }
    function select(name, focus) {
      tabs.forEach(function (tab) {
        var on = tab.getAttribute('data-ig-tab') === name;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) tab.focus();
      });
      panels.forEach(function (panel) {
        var on = panel.getAttribute('data-ig-panel') === name;
        panel.hidden = !on;
        if (on) live = panel;
      });
      go(reduced() ? count() : 1);
      play();
    }
    tabs.forEach(function (tab, i) {
      if (tab.getAttribute('data-ig-tab') === platform) {
        var here = $('.ig-here', tab);
        if (here) here.hidden = false;
      }
      tab.addEventListener('click', function () { paused = false; select(tab.getAttribute('data-ig-tab')); });
      tab.addEventListener('keydown', function (e) {
        var move = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!move) return;
        e.preventDefault();
        select(tabs[(i + move + tabs.length) % tabs.length].getAttribute('data-ig-tab'), true);
      });
    });
    $$('[data-ig-step] button', guide).forEach(function (b) {
      b.addEventListener('click', function () {
        paused = true;
        stop();
        go(Number(b.parentNode.getAttribute('data-ig-step')));
      });
    });
    var hintBox = $('[data-ig-hint]', guide);
    if (hintBox && installHint) {
      $('p', hintBox).textContent = installHint;
      hintBox.hidden = false;
      var copyBtn = $('[data-ig-copy]', hintBox);
      if (samsung || !navigator.clipboard) copyBtn.hidden = true;
      copyBtn.addEventListener('click', function () {
        navigator.clipboard.writeText(copyBtn.getAttribute('data-ig-copy')).then(function () {
          $('span', copyBtn).textContent = installText('hint-copied');
        });
      });
    }
    watch(guide, function (on) { seen = on; if (on) play(); else stop(); }, 0.3);
    onMotionChange(function () { if (reduced()) { stop(); go(count()); } else play(); });
    select(platform);
    return function reset() { paused = false; select(platform); };
  }

  var dialogReset = null;
  $$('[data-ig]').forEach(function (guide) {
    var reset = setupGuide(guide);
    if (installDialog && installDialog.contains(guide)) dialogReset = reset;
  });

  var installFocus = null;
  function openInstall(e) {
    if (!installDialog) return;
    if (e) e.preventDefault();
    setMenu(false);
    installFocus = doc.activeElement;
    if (dialogReset) dialogReset();
    if (typeof installDialog.showModal === 'function') {
      if (!installDialog.open) installDialog.showModal();
    } else {
      installDialog.setAttribute('open', '');
    }
    root.classList.add('ig-lock');
  }
  function installClosed() {
    root.classList.remove('ig-lock');
    if (installFocus && installFocus.focus) installFocus.focus();
  }
  function closeInstall() {
    if (typeof installDialog.close === 'function') installDialog.close();
    else { installDialog.removeAttribute('open'); installClosed(); }
  }
  if (installDialog) {
    installDialog.addEventListener('close', installClosed);
    installDialog.addEventListener('click', function (e) { if (e.target === installDialog) closeInstall(); });
    $$('[data-ig-close]', installDialog).forEach(function (b) { b.addEventListener('click', closeInstall); });
    var installApk = android ? installText('android').trim() : '';
    $$('.js-install').forEach(function (b) {
      b.addEventListener('click', function (e) {
        // A future Android build can set data-android on the dialog: the install bar then downloads it.
        if (installApk && b.id === 'install-go') { e.preventDefault(); window.location.href = installApk; return; }
        openInstall(e);
      });
    });
    if (/^#(instalar|install)$/.test(window.location.hash)) openInstall();
  }

  var bar = $('#install-bar');
  if (bar && installDialog) {
    var note = $('#install-note');
    var go = $('#install-go');
    var dismissed = false;
    try { dismissed = window.sessionStorage.getItem('mg-install-dismiss') === '1'; } catch (err) { /* private mode */ }
    if (installApk) {
      note.textContent = installText('note-apk');
      go.textContent = installText('label-download');
    } else {
      note.textContent = installText(ios ? 'note-ios' : android ? 'note-android' : 'note-desktop');
      go.textContent = installText('label-install');
    }
    if (dismissed) {
      bar.remove();
    } else {
      bar.hidden = false;
      // Shown like browser chrome: only after the hero, and only while scrolling up or at the end.
      var heroEl = $('[data-hero]');
      var lastY = window.scrollY;
      scrollHandlers.push(function (y) {
        var past = heroEl ? y > heroEl.offsetHeight * 0.7 : y > 400;
        var atEnd = y + window.innerHeight >= doc.documentElement.scrollHeight - 40;
        var goingUp = y < lastY - 4;
        var goingDown = y > lastY + 4;
        if (!past) bar.classList.remove('is-up');
        else if (goingUp || atEnd) bar.classList.add('is-up');
        else if (goingDown) bar.classList.remove('is-up');
        lastY = y;
      });
      $('#install-dismiss').addEventListener('click', function () {
        try { window.sessionStorage.setItem('mg-install-dismiss', '1'); } catch (err) { /* private mode */ }
        bar.remove();
      });
    }
  }

  onMotionChange(armReveals);
  onScroll();
  /* ---------- ChatGPT Ads: count clicks into the web app ----------
   * window.oaiq exists only after «Publicidade» (window.mgLoadAds, lib/ga4.mjs); the event id is random. */
  doc.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || typeof window.oaiq !== 'function') return;
    var path;
    try { path = new URL(a.href, window.location.href).pathname; } catch (err) { return; }
    if (path.indexOf('/app/') !== 0 && path !== '/app') return;
    // The Terms, linked from the privacy policy, are not a visit to the app.
    if (path.indexOf('/app/legal/') === 0) return;
    try {
      window.oaiq('measure', 'custom', { type: 'custom' }, {
        custom_event_name: 'open_web_app',
        event_id: 'open_' + Date.now() + '_' + Math.random().toString(36).slice(2)
      });
    } catch (err) { /* never block navigation */ }
  });
})();
