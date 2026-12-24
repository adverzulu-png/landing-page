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

  /* ---------- Safety net: every external http(s) link opens in a new tab ---------- */
  $$('a[href^="http"]').forEach(function (a) {
    if (a.hostname && a.hostname !== window.location.hostname) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
  });

  /* ---------- Nav border on scroll ---------- */
  var nav = $('.nav');
  function onScroll() { if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal ---------- */
  var reveal = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveal.forEach(function (el) { ro.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- CTA tracking ---------- */
  $$('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      track('cta_click', { cta_location: a.getAttribute('data-cta'), cta_text: a.textContent.trim().slice(0, 60) });
    });
  });

  /* ---------- FAQ ---------- */
  $$('.faq-item').forEach(function (d) {
    var skipFirst = d.open; // default-open item fires 'toggle' on load
    d.addEventListener('toggle', function () {
      if (skipFirst) { skipFirst = false; return; }
      if (d.open) track('faq_open', { question: $('summary', d).textContent.trim() });
    });
  });

  /* ---------- Mobile sticky CTA: visible after the hero, hidden near the form ---------- */
  var mcta = $('[data-mcta]'), heroCta = $('.hero-cta'), req = $('#request');
  if (mcta && heroCta && req && 'IntersectionObserver' in window) {
    var heroVis = true, reqVis = false;
    var upd = function () { mcta.classList.toggle('on', !heroVis && !reqVis); };
    new IntersectionObserver(function (e) { heroVis = e[0].isIntersecting || e[0].boundingClientRect.top > 0; upd(); }).observe(heroCta);
    new IntersectionObserver(function (e) { reqVis = e[0].isIntersecting; upd(); }, { threshold: 0.02 }).observe(req);
  }

  /* ---------- Lead form (demo stub) ---------- */
  var form = $('#lead-form');
  if (form) {
    var current = 1, started = false;
    var label = $('[data-step-label]', form), bars = $$('[data-steps] i', form), stepsInd = $('[data-steps]', form);

    form.addEventListener('focusin', function () { if (!started) { started = true; track('form_start'); } });
    form.addEventListener('change', function (e) {
      if (!started) { started = true; track('form_start'); }
      var g = e.target.closest('[data-group]'); if (g) g.classList.remove('has-error');
    });
    form.addEventListener('input', function (e) {
      var f = e.target.closest('.field'); if (f) f.classList.remove('has-error');
    });

    var show = function (n) {
      current = n;
      $$('[data-step]', form).forEach(function (s) { s.hidden = String(s.getAttribute('data-step')) !== String(n); });
      if (n === 'done') { stepsInd.hidden = true; return; }
      label.textContent = 'Step ' + n + ' of 2';
      bars.forEach(function (b, i) { b.classList.toggle('on', i < n); });
      if (window.innerWidth > 960) { var first = $('[data-step="' + n + '"] input:not([type=radio])', form); if (first && n === 2) first.focus({ preventScroll: true }); }
      track('form_step', { step: n });
    };
    var setErr = function (input, bad) { input.closest('.field').classList.toggle('has-error', bad); input.setAttribute('aria-invalid', bad ? 'true' : 'false'); return !bad; };
    var validate = function (n) {
      var ok = true;
      if (n === 1) {
        var picked = !!$('input[name="situation"]:checked', form);
        $('[data-group="situation"]', form).classList.toggle('has-error', !picked);
        ok = picked;
      } else if (n === 2) {
        ok = setErr(form.elements.first_name, !form.elements.first_name.value.trim()) && ok;
        ok = setErr(form.elements.last_name, !form.elements.last_name.value.trim()) && ok;
        ok = setErr(form.elements.email, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.elements.email.value.trim())) && ok;
        if (!ok) { var bad = $('.has-error input', form); if (bad) bad.focus(); }
      }
      return ok;
    };

    $$('[data-next]', form).forEach(function (b) { b.addEventListener('click', function () { if (validate(current)) show(current + 1); }); });
    $$('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { show(current - 1); }); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && current === 1 && e.target.tagName === 'INPUT') { e.preventDefault(); if (validate(1)) show(2); }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (current === 1) { if (validate(1)) show(2); return; }
      if (!validate(2)) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
      track('generate_lead', { situation: data.situation, lead_source: 'lp_risk_check', demo: true });
      // INTEGRATION POINT: POST `data` to your CRM / webhook here (demo page: nothing is sent).
      $('[data-name]', form).textContent = data.first_name ? ', ' + data.first_name : '';
      show('done');
      form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* ---------- Pricing: build stacked plan cards for small screens from the table ---------- */
  var table = $('.ptable');
  if (table) {
    var heads = $$('thead th', table).slice(1);
    var rows = $$('tbody tr', table);
    var wrap = document.createElement('div');
    wrap.className = 'pcards';
    heads.forEach(function (th, i) {
      var card = document.createElement('div');
      card.className = 'pcard' + (th.classList.contains('hl') ? ' hl' : '');
      var head = document.createElement('div');
      head.className = 'p-head';
      head.innerHTML = th.innerHTML;
      var dlist = document.createElement('dl');
      rows.forEach(function (tr) {
        var dt = document.createElement('dt'); dt.textContent = $('th', tr).textContent;
        var dd = document.createElement('dd'); dd.innerHTML = $$('td', tr)[i].innerHTML;
        dlist.appendChild(dt); dlist.appendChild(dd);
      });
      card.appendChild(head); card.appendChild(dlist);
      wrap.appendChild(card);
    });
    table.parentNode.insertAdjacentElement('afterend', wrap);
    document.documentElement.classList.add('js-pcards');
    $$('[data-cta]', wrap).forEach(function (a) {
      a.addEventListener('click', function () { track('cta_click', { cta_location: a.getAttribute('data-cta') + '_mobile', cta_text: a.textContent.trim().slice(0, 60) }); });
    });
  }

  /* ---------- Footer year ---------- */
  var y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();
