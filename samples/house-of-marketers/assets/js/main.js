(function () {
  'use strict';

  var dl = (window.dataLayer = window.dataLayer || []);
  function track(event, params) { var p = { event: event }; if (params) for (var k in params) p[k] = params[k]; dl.push(p); }
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* External links always open in a new tab */
  $$('a[href^="http"]').forEach(function (a) {
    if (a.hostname && a.hostname !== window.location.hostname) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* Reveal on scroll */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rev.forEach(function (el) { ro.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- Creator card stack (Pass / Shortlist) ---------- */
  var stack = $('[data-stack]');
  if (stack) {
    var cards = $$('.ccard', stack);
    var order = cards.slice();
    var shortlisted = 0, busy = false;
    var counter = $('[data-shortlisted]');
    var layout = function () {
      order.forEach(function (c, i) {
        c.setAttribute('data-pos', i < 3 ? String(i) : 'hidden');
        var v = $('video', c);
        if (!v) return;
        if (i === 0) {
          if (!v.getAttribute('src') && v.dataset.src) v.setAttribute('src', v.dataset.src);
          if (!reduceMotion) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else { v.pause(); }
      });
    };
    var swipe = function (action) {
      if (busy) return; busy = true;
      var top = order[0];
      top.classList.add(action === 'keep' ? 'out-right' : 'out-left');
      if (action === 'keep') { shortlisted++; counter.textContent = shortlisted; }
      track('creator_swipe', { action: action, shortlisted: shortlisted });
      setTimeout(function () {
        top.classList.remove('out-right', 'out-left');
        order.push(order.shift());
        layout();
        busy = false;
      }, reduceMotion ? 0 : 380);
    };
    $$('[data-swipe]').forEach(function (b) { b.addEventListener('click', function () { swipe(b.getAttribute('data-swipe')); }); });
    // drag / swipe gesture on the top card
    var startX = null, dx = 0;
    stack.addEventListener('pointerdown', function (e) { if (busy) return; startX = e.clientX; dx = 0; order[0].style.transition = 'none'; });
    window.addEventListener('pointermove', function (e) {
      if (startX === null) return;
      dx = e.clientX - startX;
      order[0].style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 18) + 'deg)';
    });
    window.addEventListener('pointerup', function () {
      if (startX === null) return;
      var top = order[0]; top.style.transition = ''; top.style.transform = '';
      if (Math.abs(dx) > 80) swipe(dx > 0 ? 'keep' : 'pass');
      startX = null;
    });
    layout();
  }

  /* ---------- Hero URL bar → prefill the proposal form ---------- */
  var heroForm = $('#hero-form');
  if (heroForm) heroForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#hero-site').value.trim();
    if (v) { $('#f-site').value = v; }
    track('hero_url_submit', { has_url: !!v });
    $('#proposal').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { var first = $('input[name="goal"]'); if (first) first.focus({ preventScroll: true }); }, reduceMotion ? 0 : 700);
  });

  /* ---------- CTA tracking + goal preselect ---------- */
  $$('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      var goal = a.getAttribute('data-goal');
      track('cta_click', { cta_location: a.getAttribute('data-cta'), cta_text: a.textContent.trim().slice(0, 60), goal: goal || undefined });
      if (goal) { var r = $('input[name="goal"][value="' + goal + '"]'); if (r) { r.checked = true; r.closest('[data-group]').classList.remove('err'); } }
    });
  });

  /* ---------- FAQ ---------- */
  $$('.qa').forEach(function (d) {
    var skip = d.open;
    d.addEventListener('toggle', function () {
      if (skip) { skip = false; return; }
      if (d.open) track('faq_open', { question: $('summary', d).textContent.trim() });
    });
  });

  /* ---------- Mobile sticky CTA ---------- */
  var mcta = $('[data-mcta]'), heroCta = $('#hero-form'), prop = $('#proposal');
  if (mcta && heroCta && prop && 'IntersectionObserver' in window) {
    var hv = true, pv = false;
    var upd = function () { mcta.classList.toggle('on', !hv && !pv); };
    new IntersectionObserver(function (e) { hv = e[0].isIntersecting || e[0].boundingClientRect.top > 0; upd(); }).observe(heroCta);
    new IntersectionObserver(function (e) { pv = e[0].isIntersecting; upd(); }, { threshold: 0.02 }).observe(prop);
  }

  /* ---------- Proposal form (demo stub) ---------- */
  var form = $('#lead-form');
  if (form) {
    var cur = 1, started = false;
    var bars = $$('[data-prog] i', form), label = $('[data-step-label]', form), prog = $('[data-prog]', form);
    var start = function () { if (!started) { started = true; track('form_start'); } };
    form.addEventListener('focusin', start);
    form.addEventListener('change', function (e) { start(); var g = e.target.closest('[data-group]'); if (g) g.classList.remove('err'); });
    form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f) f.classList.remove('err'); });

    var show = function (n) {
      cur = n;
      $$('[data-step]', form).forEach(function (s) { s.hidden = String(s.getAttribute('data-step')) !== String(n); });
      if (n === 'done') { prog.hidden = true; return; }
      label.textContent = 'Step ' + n + ' of 3';
      bars.forEach(function (b, i) { b.classList.toggle('on', i < n); });
      track('form_step', { step: n });
      if (n === 3 && window.innerWidth > 960) $('#f-first').focus({ preventScroll: true });
    };
    var fieldErr = function (input, bad) { input.closest('.field').classList.toggle('err', bad); input.setAttribute('aria-invalid', bad ? 'true' : 'false'); return !bad; };
    var groupErr = function (name) { var ok = !!$('input[name="' + name + '"]:checked', form); $('[data-group="' + name + '"]', form).classList.toggle('err', !ok); return ok; };
    var validate = function (n) {
      var ok = true;
      if (n === 1) {
        ok = groupErr('goal') && ok;
        var w = form.elements.website; ok = fieldErr(w, !(w.value.trim().length > 3 && w.value.indexOf('.') > 0)) && ok;
      } else if (n === 2) {
        ok = groupErr('budget');
      } else if (n === 3) {
        ['first_name', 'last_name', 'company'].forEach(function (k) { ok = fieldErr(form.elements[k], !form.elements[k].value.trim()) && ok; });
        ok = fieldErr(form.elements.email, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.elements.email.value.trim())) && ok;
        if (!ok) { var bad = $('.field.err input', form); if (bad) bad.focus(); }
      }
      return ok;
    };
    $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { if (validate(cur)) show(cur + 1); }); });
    $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { show(cur - 1); }); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && cur !== 3 && e.target.tagName === 'INPUT') { e.preventDefault(); if (validate(cur)) show(cur + 1); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cur !== 3) { if (validate(cur)) show(cur + 1); return; }
      if (!validate(3)) return;
      var data = {}, fd = new FormData(form);
      fd.forEach(function (v, k) { v = typeof v === 'string' ? v.trim() : v; data[k] = data[k] ? data[k] + ', ' + v : v; });
      track('generate_lead', { goal: data.goal, budget: data.budget, markets: data.markets || '', lead_source: 'lp_free_proposal', demo: true });
      // INTEGRATION POINT: POST `data` to your CRM / webhook here (demo page: nothing is sent).
      $('[data-name]', form).textContent = data.first_name ? ', ' + data.first_name : '';
      show('done');
      form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
  }

  var y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();
