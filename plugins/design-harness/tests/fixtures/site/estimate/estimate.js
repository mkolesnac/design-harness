// The fixture site's three-step form island: one single-choice question, two
// tick lists, then a result with its own link (?r=…) that a reload or another
// browser renders again, an invoice preview (a picture of the app shown only in this
// walked state), folded lists, and a form that cannot send locally.
(() => {
  const root = document.getElementById('estimate');
  if (!root) return;
  const CLIENTS = ['1 to 5 clients', '6 to 20 clients', 'More than 20 clients'];
  const BILL = ['Per-word rates', 'Minimum fees', 'Rush surcharges', 'Hourly proofreading'];
  const ATTACH = ['The word count', 'The source file name', 'A purchase order number'];
  const state = { screen: 0, clients: null, bill: [], attach: [] };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const encode = () => `c${state.clients}.b${state.bill.join('-')}.a${state.attach.join('-')}`;
  const decode = (r) => {
    const m = /^c(\d)\.b([\d-]*)\.a([\d-]*)$/.exec(r || '');
    if (!m) return false;
    const list = (s) => (s ? s.split('-').map(Number) : []);
    Object.assign(state, { screen: 3, clients: Number(m[1]), bill: list(m[2]), attach: list(m[3]) });
    return true;
  };

  const ticks = (title, step, options, chosen, last) => {
    const primary = chosen.length ? (last ? 'Show my estimate' : 'Continue') : 'None of these yet';
    return `<p class="estimate__progress">${step} of 3</p>
      <h3 class="estimate__question">${esc(title)}</h3>
      <div class="estimate__rows">${options
        .map((o, i) => `<button type="button" data-i="${i}" aria-pressed="${chosen.includes(i)}">${esc(o)}</button>`)
        .join('')}</div>
      <div class="estimate__foot"><button type="button" class="estimate__back">← Back</button><button type="button" class="button estimate__next">${primary}</button></div>`;
  };

  const minutes = () => {
    const perClient = 12 + state.bill.length * 6 - state.attach.length * 2;
    const clients = [4, 12, 30][state.clients] ?? 4;
    return { now: clients * perClient, with: clients * 2 };
  };

  const result = () => {
    const m = minutes();
    const hours = (n) => (n >= 60 ? `${Math.round(n / 6) / 10} hours` : `${n} minutes`);
    const list = (opts, chosen) => (chosen.length ? `<ul>${chosen.map((i) => `<li>${esc(opts[i])}</li>`).join('')}</ul>` : '<p>Nothing ticked.</p>');
    return `<div class="estimate-result">
      <p class="estimate__progress">Your estimate · ${esc(CLIENTS[state.clients] ?? '')}</p>
      <p class="estimate-result__verdict">About ${hours(m.now)} of invoicing a month now; about ${hours(m.with)} with Wordbill.</p>
      <figure class="estimate-result__preview" aria-label="Your next invoice, as Wordbill would send it">
        <p class="invoice-preview__title">Invoice 2026-014 · Agency client</p>
        <p class="invoice-preview__count">3 files · 4,820 source words · word count attached</p>
      </figure>
      <details class="estimate-result__fold"><summary>What you bill for</summary>${list(BILL, state.bill)}</details>
      <details class="estimate-result__fold"><summary>What goes with each invoice</summary>${list(ATTACH, state.attach)}</details>
      <form class="estimate-send" novalidate>
        <label for="send-email">Email me this estimate</label>
        <input id="send-email" type="email" placeholder="you@example.com">
        <label><input type="checkbox"> You may email me about Wordbill</label>
        <button class="button" type="submit">Send the estimate</button>
        <p class="field-error" hidden></p>
        <p class="estimate-send__status" hidden></p>
      </form>
      <p><a href="/estimate/">Start again</a></p>
    </div>`;
  };

  const render = () => {
    if (state.screen === 0) {
      root.innerHTML = `<p class="estimate__progress">1 of 3</p>
        <h3 class="estimate__question">How many clients do you invoice in a month?</h3>
        <div class="estimate__choices">${CLIENTS.map((c, i) => `<button class="estimate__choice" type="button" data-i="${i}">${esc(c)}</button>`).join('')}</div>`;
    } else if (state.screen === 1) {
      root.innerHTML = ticks('What do you bill for?', 2, BILL, state.bill, false);
    } else if (state.screen === 2) {
      root.innerHTML = ticks('What do you send with an invoice?', 3, ATTACH, state.attach, true);
    } else {
      root.outerHTML = result();
      wireForm();
    }
  };

  const wireForm = () => {
    const form = document.querySelector('form.estimate-send');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const error = form.querySelector('.field-error');
      const status = form.querySelector('.estimate-send__status');
      const email = form.querySelector('input[type=email]').value.trim();
      const consent = form.querySelector('input[type=checkbox]').checked;
      status.hidden = true;
      error.hidden = false;
      if (!email) error.textContent = 'Enter your email address.';
      else if (!consent) error.textContent = 'Tick the box to say we may email you.';
      else {
        error.hidden = true;
        status.hidden = false;
        status.textContent = 'Sending…';
        setTimeout(() => {
          status.textContent = 'Sending is switched off on this local copy; the sent state exists only on production.';
        }, 600);
      }
    });
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (state.screen === 0 && b.classList.contains('estimate__choice')) {
      state.clients = Number(b.dataset.i);
      state.screen = 1;
    } else if (b.getAttribute('aria-pressed') !== null) {
      const list = state.screen === 1 ? state.bill : state.attach;
      const i = Number(b.dataset.i);
      const at = list.indexOf(i);
      if (at >= 0) list.splice(at, 1);
      else list.push(i);
      list.sort();
    } else if (b.classList.contains('estimate__back')) {
      state.screen -= 1;
    } else if (b.classList.contains('estimate__next')) {
      state.screen += 1;
      if (state.screen === 3) history.replaceState(null, '', `?r=${encode()}`);
    }
    render();
  });

  // Hydrate: the server-rendered first screen is drawn again by the island, or the result from its link.
  decode(new URLSearchParams(location.search).get('r'));
  render();
})();
