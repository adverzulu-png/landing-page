(function () {
  'use strict';

  var dl = (window.dataLayer = window.dataLayer || []);
  function track(event, params) {
    var payload = { event: event };
    if (params) for (var k in params) payload[k] = params[k];
    dl.push(payload);
  }
  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav shadow ---------- */
  var nav = $('.nav');
  function onScroll() { if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Count-up ---------- */
  function fmt(n, dec, comma) {
    var s = n.toFixed(dec);
    if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return s;
  }
  function countUp(node, to, opts) {
    opts = opts || {};
    var dec = opts.dec || 0, suffix = opts.suffix || '', comma = !!opts.comma, dur = opts.dur || 1100;
    var setText = function (txt) {
      if (opts.textNode) opts.textNode.nodeValue = txt; else node.textContent = txt;
    };
    if (reduceMotion) { setText(fmt(to, dec, comma) + suffix); return; }
    var start = null, from = opts.from || 0;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      setText(fmt(from + (to - from) * eased, dec, comma) + suffix);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var countEls = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, tn = null;
        for (var i = 0; i < el.childNodes.length; i++) { if (el.childNodes[i].nodeType === 3 && el.childNodes[i].nodeValue.trim()) { tn = el.childNodes[i]; break; } }
        countUp(el, parseFloat(el.getAttribute('data-count')), { comma: el.getAttribute('data-format') === 'comma', textNode: tn });
        co.unobserve(el);
      });
    }, { threshold: 0.5 });
    countEls.forEach(function (el) { co.observe(el); });
  }

  /* ---------- Hero proof widget (real client campaigns) ---------- */
  var CASES = {
    cyber: {
      lead: 'Cybersecurity SaaS: <span class="accent-brand">102k → 195k</span> monthly organic traffic in 12 months.',
      afterHead: 'After 12 months with saaslinkbuilder',
      after: { v: 195, dec: 0, suf: 'k' }, before: { v: 102, dec: 0, suf: 'k' },
      afterBar: 100, beforeBar: 52, badge: '+91%',
      links: '120', dr: '67', kw: '+2.1k', market: 'US', time: '12 months (ongoing)',
      note: 'Revenue-driving product pages had no use-case-relevant link profile.'
    },
    ecom: {
      lead: 'eCommerce app: <span class="accent-brand">500 → 6.5k</span> organic traffic — and ~30% of AI answers for its main queries.',
      afterHead: 'After 14 months with saaslinkbuilder',
      after: { v: 6.5, dec: 1, suf: 'k' }, before: { v: 500, dec: 0, suf: '' },
      afterBar: 100, beforeBar: 8, badge: '13×',
      links: '80', dr: '66', kw: '+400', market: 'US', time: '14 months (ongoing)',
      note: 'Virtually no SEO done before — building from near zero in a highly competitive market.'
    },
    fintech: {
      lead: 'Fintech: one blog post pushed to the top of the SERP — <span class="accent-brand">700 → 6.3k</span> organic traffic.',
      afterHead: 'After 12 months with saaslinkbuilder',
      after: { v: 6.3, dec: 1, suf: 'k' }, before: { v: 700, dec: 0, suf: '' },
      afterBar: 100, beforeBar: 11, badge: '9×',
      links: '24', dr: '68', kw: '+240', market: 'US', time: '12 months',
      note: 'One key blog post that needed to climb to the top of the SERP.'
    },
    webintel: {
      lead: 'Web intelligence SaaS: lost rankings recovered with just 30 links — <span class="accent-brand">165k → 187k</span>.',
      afterHead: 'After 5 months with saaslinkbuilder',
      after: { v: 187, dec: 0, suf: 'k' }, before: { v: 165, dec: 0, suf: 'k' },
      afterBar: 100, beforeBar: 88, badge: '+13%',
      links: '30', dr: '68', kw: '+200', market: 'US', time: '5 months (ongoing)',
      note: 'In-house link builder left; rankings dipped after months without link building.'
    }
  };
  var currentCase = 'cyber';
  var proof = $('.proof');
  function p(name) { return $('[data-p="' + name + '"]', proof); }
  function renderCase(key, animate) {
    var c = CASES[key]; if (!c || !proof) return;
    currentCase = key;
    p('lead').innerHTML = c.lead;
    p('afterHead').textContent = c.afterHead;
    ['links', 'dr', 'kw', 'market', 'time', 'note', 'badge'].forEach(function (k) { p(k).textContent = c[k]; });
    var aTxt = fmt(c.after.v, c.after.dec) + c.after.suf, bTxt = fmt(c.before.v, c.before.dec) + c.before.suf;
    p('afterV').textContent = aTxt; p('beforeV').textContent = bTxt;
    var aBar = p('afterBar'), bBar = p('beforeBar');
    if (animate) {
      aBar.style.width = '0%'; bBar.style.width = '0%';
      void aBar.offsetWidth;
      countUp(p('after'), c.after.v, { dec: c.after.dec, suffix: c.after.suf, dur: 900 });
      countUp(p('before'), c.before.v, { dec: c.before.dec, suffix: c.before.suf, dur: 900 });
      var badge = p('badge');
      badge.animate && !reduceMotion && badge.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: 350, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    } else {
      p('after').textContent = aTxt; p('before').textContent = bTxt;
    }
    requestAnimationFrame(function () { aBar.style.width = c.afterBar + '%'; bBar.style.width = c.beforeBar + '%'; });
  }
  $$('.proof-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('.proof-pill').forEach(function (b) { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('is-active'); btn.setAttribute('aria-selected', 'true');
      renderCase(btn.getAttribute('data-case'), true);
      track('case_view', { case: btn.getAttribute('data-case'), cta_location: 'hero_proof' });
    });
  });
  // first-view animation of hero numbers
  if (proof && 'IntersectionObserver' in window) {
    var po = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { renderCase(currentCase, true); po.disconnect(); }
    }, { threshold: 0.35 });
    po.observe(proof);
  }

  /* ---------- Generic tabs (features, case studies) ---------- */
  function activateTab(btn, silent) {
    var list = btn.closest('[role="tablist"]');
    var btns = $$('[data-tab]', list);
    btns.forEach(function (b) {
      var on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.setAttribute('tabindex', on ? '0' : '-1');
      var panel = document.getElementById(b.getAttribute('data-tab'));
      if (panel) panel.hidden = !on;
    });
    if (!silent) {
      if (btn.hasAttribute('data-case-tab')) track('case_view', { case: btn.getAttribute('data-case-tab'), cta_location: 'case_studies' });
      else track('feature_tab', { tab: btn.getAttribute('data-tab') });
    }
  }
  $$('[data-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () { activateTab(btn); });
  });
  // keyboard arrows for all tablists
  $$('[role="tablist"]').forEach(function (list) {
    list.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var tabs = $$('[role="tab"]', list), i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); next.click();
    });
  });
  // "See the full case study" in hero → open the matching case tab
  var gotoCase = $('[data-goto-case]');
  if (gotoCase) gotoCase.addEventListener('click', function () {
    var t = $('[data-case-tab="' + currentCase + '"]');
    if (t) activateTab(t, true);
  });

  /* ---------- Why accordion (auto-advances until the visitor interacts) ---------- */
  var whyRows = $$('.why-row');
  var whyTimer = null, whyUserTouched = false;
  function setWhy(key) {
    whyRows.forEach(function (r) {
      var on = r.getAttribute('data-why') === key;
      r.classList.toggle('is-active', on); r.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.why-viz').forEach(function (v) { v.classList.toggle('is-active', v.getAttribute('data-why-viz') === key); });
  }
  whyRows.forEach(function (r) {
    r.addEventListener('click', function () {
      whyUserTouched = true; clearInterval(whyTimer);
      setWhy(r.getAttribute('data-why'));
      track('feature_tab', { tab: 'why_' + r.getAttribute('data-why') });
    });
  });
  var whyGrid = $('.why-grid');
  if (whyGrid && 'IntersectionObserver' in window && !reduceMotion) {
    new IntersectionObserver(function (entries) {
      clearInterval(whyTimer);
      // no auto-advance on small screens (stacked layout would jump)
      if (entries[0].isIntersecting && !whyUserTouched && window.innerWidth > 960) {
        whyTimer = setInterval(function () {
          var i = whyRows.findIndex(function (r) { return r.classList.contains('is-active'); });
          setWhy(whyRows[(i + 1) % whyRows.length].getAttribute('data-why'));
        }, 5500);
      }
    }, { threshold: 0.45 }).observe(whyGrid);
    whyGrid.addEventListener('mouseenter', function () { clearInterval(whyTimer); });
  }

  /* ---------- FAQ tracking ---------- */
  $$('.faq-item').forEach(function (d) {
    var skipFirst = d.open; // an item open by default fires 'toggle' on load — ignore it
    d.addEventListener('toggle', function () {
      if (skipFirst) { skipFirst = false; return; }
      if (d.open) track('faq_open', { question: $('summary', d).textContent.trim() });
    });
  });

  /* ---------- CTA tracking + plan preselect ---------- */
  $$('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      var plan = a.getAttribute('data-plan');
      track('cta_click', { cta_location: a.getAttribute('data-cta'), cta_text: a.textContent.trim().slice(0, 60), plan: plan || undefined });
      if (a.getAttribute('data-conv') === 'playbook_click' || /playbook/.test(a.getAttribute('data-cta'))) track('playbook_click');
      if (plan) {
        var r = $('input[name="budget"][value="' + plan + '"]');
        if (r) { r.checked = true; updateLowBudget(); }
      }
    });
  });

  /* ---------- Mobile sticky CTA ---------- */
  var mcta = $('[data-mobile-cta]');
  var heroEl = $('.hero-cta'), bookEl = $('#book');
  if (mcta && 'IntersectionObserver' in window) {
    var heroVisible = true, bookVisible = false;
    var upd = function () { mcta.classList.toggle('is-visible', !heroVisible && !bookVisible); };
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting || e[0].boundingClientRect.top > 0; upd(); }).observe(heroEl);
    new IntersectionObserver(function (e) { bookVisible = e[0].isIntersecting; upd(); }, { threshold: 0.05 }).observe(bookEl);
  }

  /* ---------- Attribution (UTM / gclid) ---------- */
  var ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  var attr = {};
  try {
    var qs = new URLSearchParams(window.location.search);
    var stored = JSON.parse(sessionStorage.getItem('slb_attr') || '{}');
    ATTR_KEYS.forEach(function (k) { attr[k] = qs.get(k) || stored[k] || ''; });
    sessionStorage.setItem('slb_attr', JSON.stringify(attr));
  } catch (e) { /* storage unavailable — fine */ }

  /* ---------- Lead form ---------- */
  var form = $('#lead-form');
  if (!form) return;
  var steps = $$('.lead-step', form);
  var label = $('[data-step-label]', form);
  var bar = $('.lead-progress .bar span', form);
  var progress = $('[data-progress]', form);
  var current = 1, started = false;

  ATTR_KEYS.forEach(function (k) { var i = form.elements[k]; if (i) i.value = attr[k] || ''; });
  form.elements.landing_page.value = window.location.href.split('#')[0];
  form.elements.referrer.value = document.referrer || '';

  form.addEventListener('focusin', function () {
    if (!started) { started = true; track('form_start'); }
  });

  function showStep(n) {
    current = n;
    steps.forEach(function (s) { s.hidden = String(s.getAttribute('data-step')) !== String(n); });
    if (n === 'done') { progress.hidden = true; return; }
    label.textContent = 'Step ' + n + ' of 3';
    bar.style.width = (n / 3 * 100) + '%';
    var first = $('.lead-step[data-step="' + n + '"] input:not([type=hidden])', form);
    if (first && window.innerWidth > 960) first.focus({ preventScroll: true });
    track('form_step', { step: n });
  }

  function setFieldError(input, bad) {
    var f = input.closest('.field'); if (f) f.classList.toggle('has-error', bad);
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
    return !bad;
  }
  function checkGroup(name) {
    var g = $('[data-group="' + name + '"]', form);
    var ok = !!$('input[name="' + name + '"]:checked', form);
    g.classList.toggle('has-error', !ok);
    return ok;
  }
  function validate(n) {
    var ok = true;
    if (n === 1) {
      var w = form.elements.website, v = w.value.trim();
      ok = setFieldError(w, !(v.length > 3 && v.indexOf('.') > 0)) && ok;
      ok = checkGroup('goal') && ok;
    } else if (n === 2) {
      ok = checkGroup('budget');
    } else if (n === 3) {
      ok = setFieldError(form.elements.first_name, !form.elements.first_name.value.trim()) && ok;
      ok = setFieldError(form.elements.last_name, !form.elements.last_name.value.trim()) && ok;
      ok = setFieldError(form.elements.email, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.elements.email.value.trim())) && ok;
    }
    if (!ok) {
      var err = $('.lead-step[data-step="' + n + '"] .has-error input, .lead-step[data-step="' + n + '"] .has-error', form);
      if (err && err.focus) err.focus({ preventScroll: false });
    }
    return ok;
  }
  // live-clear errors
  form.addEventListener('input', function (e) {
    if (e.target.closest('.field')) setFieldError(e.target, false);
  });
  form.addEventListener('change', function (e) {
    var g = e.target.closest('[data-group]'); if (g) g.classList.remove('has-error');
    if (e.target.name === 'budget') updateLowBudget();
  });
  function updateLowBudget() {
    var r = $('input[name="budget"]:checked', form);
    $('[data-low-budget]', form).classList.toggle('is-visible', !!r && r.value === 'under_1500');
  }

  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () { if (validate(current)) showStep(current + 1); });
  });
  $$('[data-back]', form).forEach(function (b) {
    b.addEventListener('click', function () { showStep(current - 1); });
  });
  // Enter key on step 1/2 → next step instead of submit
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && current !== 3 && e.target.tagName === 'INPUT') {
      e.preventDefault();
      if (validate(current)) showStep(current + 1);
    }
  });

  function budgetLabel(v) {
    var r = $('input[name="budget"][value="' + v + '"]', form);
    return r ? (r.getAttribute('data-label') || v) : v;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (current !== 3) { if (validate(current)) showStep(current + 1); return; }
    if (!validate(3)) return;

    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
    data.budget_label = budgetLabel(data.budget);

    track('generate_lead', { goal: data.goal, budget: data.budget, lead_source: 'lp_strategy_call', demo: true });
    // INTEGRATION POINT: send `data` to your CRM / webhook here (demo page: nothing is sent).

    $('[data-name]', form).textContent = data.first_name ? ', ' + data.first_name : '';
    buildBookingStub(data);
    showStep('done');
    form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- Booking widget stub (demo — replaces Calendly) ---------- */
  function buildBookingStub(data) {
    var box = $('[data-booking]', form);
    var grid = $('[data-bs-grid]', box), monthEl = $('[data-bs-month]', box);
    var times = $('[data-bs-times]', box), dayLabel = $('[data-bs-day]', box);
    var now = new Date();
    var first = new Date(now.getFullYear(), now.getMonth(), 1);
    if (new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() < 7) first = new Date(now.getFullYear(), now.getMonth() + 1, 1); // late in the month → show next month
    var daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    monthEl.textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    grid.innerHTML = '';
    ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(function (d) {
      var el = document.createElement('span'); el.className = 'dow'; el.textContent = d; grid.appendChild(el);
    });
    var offset = (first.getDay() + 6) % 7; // Monday-first
    for (var i = 0; i < offset; i++) grid.appendChild(document.createElement('span'));
    for (var d = 1; d <= daysInMonth; d++) {
      var date = new Date(first.getFullYear(), first.getMonth(), d);
      var weekday = date.getDay();
      var available = date > now && weekday !== 0 && weekday !== 6;
      var el = document.createElement(available ? 'button' : 'span');
      el.textContent = d;
      if (available) { el.type = 'button'; el.setAttribute('data-day', date.toDateString()); }
      else el.className = 'd';
      grid.appendChild(el);
    }
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-day]'); if (!b) return;
      $$('button', grid).forEach(function (x) { x.classList.toggle('is-active', x === b); });
      var day = new Date(b.getAttribute('data-day'));
      dayLabel.textContent = day.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      $$('button', times).forEach(function (x) { x.remove(); });
      ['10:00', '11:30', '14:00', '16:30'].forEach(function (t) {
        var tb = document.createElement('button'); tb.type = 'button'; tb.textContent = t;
        tb.addEventListener('click', function () {
          $('.bs-head', box).nextElementSibling.hidden = true; // hide calendar body
          var done = $('[data-bs-done]', box); done.hidden = false;
          $('.lead-success h3', form).textContent = "You're all set" + (data.first_name ? ', ' + data.first_name : '') + '!';
          $('.lead-success .hint', form).textContent = 'Mykolas will walk through your project with you on the call.';
          $('[data-bs-summary]', box).textContent = dayLabel.textContent + ' at ' + t + ' · confirmation would go to ' + (data.email || 'your inbox');
          track('booking_scheduled', { lead_source: 'lp_strategy_call', demo: true });
        });
        times.appendChild(tb);
      });
    });
  }

  /* ---------- Footer year ---------- */
  var y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();
