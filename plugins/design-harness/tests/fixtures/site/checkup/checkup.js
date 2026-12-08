// The fixture site's long flow: eleven single-choice questions, seven tick lists
// and a result — nineteen screens in one island, whose progress is saved in the
// browser (localStorage for the answers, sessionStorage for the tab's last
// screen), so a reload puts the visitor back where they were. The result has a
// „Copy my link" button and „Edit my answers", which goes back to the last list
// with its ticks kept — a control that leads to a screen already seen.
(() => {
  const root = document.getElementById('checkup');
  if (!root) return;
  const QUESTIONS = [
    'How many clients do you invoice in a month?',
    'How long does one invoice take you?',
    'Do you invoice per word, per hour or per page?',
    'How many source languages do you work from?',
    'Do you work for agencies, direct clients or both?',
    'Do you keep a word count for every job?',
    'How do you send an invoice today?',
    'How often does an invoice go out late?',
    'Do you invoice clients in more than one currency?',
    'Do you ever chase an unpaid invoice?',
    'Who keeps your books?',
  ];
  const LISTS = [
    ['Rates and fees', ['Per-word rates', 'Minimum fees', 'Rush surcharges', 'Hourly proofreading']],
    ['What goes on an invoice', ['The word count', 'The source file name', 'A purchase order number', 'Your tax number']],
    ['Taxes and currencies', ['Sales tax on some clients', 'Reverse charge for EU clients', 'Invoices in two currencies', 'A rounding rule']],
    ['Getting paid', ['Bank transfer details', 'A payment link', 'Late fees', 'Payment terms in days']],
    ['Reminders', ['A reminder before the due date', 'A reminder after it', 'A final notice', 'A thank-you note']],
    ['Records', ['A copy of every invoice', 'A yearly summary', 'Receipts for expenses', 'A folder for your accountant']],
    ['Extras', ['A logo on invoices', 'A second language on invoices', 'A signature', 'A note per client']],
  ];
  const SCREENS = QUESTIONS.length + LISTS.length + 1;
  const KEY = 'wordbill-checkup';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const state = { screen: 0, answers: [], ticks: LISTS.map(() => []) };
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      sessionStorage.setItem(`${KEY}-tab`, String(state.screen));
    } catch (e) {
      // storage blocked: the flow still works, it just does not remember
    }
  };
  const restore = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && Number.isInteger(saved.screen)) Object.assign(state, saved);
    } catch (e) {
      // nothing saved, or unreadable
    }
  };

  const question = (i) => `<p class="estimate__progress">Question ${i + 1} of ${QUESTIONS.length}</p>
    <h3 class="estimate__question">${esc(QUESTIONS[i])}</h3>
    <div class="estimate__choices">${['Rarely', 'Sometimes', 'Always'].map((o, k) => `<button class="estimate__choice" type="button" data-i="${k}">${esc(o)}</button>`).join('')}</div>`;

  const list = (n) => {
    const [title, options] = LISTS[n];
    const chosen = state.ticks[n];
    const last = n === LISTS.length - 1;
    const primary = chosen.length ? (last ? 'Show my result' : 'Continue') : 'None of these yet';
    return `<p class="estimate__progress">Checklist ${n + 1} of ${LISTS.length}</p>
      <h3 class="estimate__question">${esc(title)}</h3>
      <div class="estimate__rows">${options.map((o, k) => `<button type="button" data-i="${k}" aria-pressed="${chosen.includes(k)}">${esc(o)}</button>`).join('')}</div>
      <div class="estimate__foot"><button type="button" class="estimate__back">← Back</button><button type="button" class="button estimate__next" aria-label="Next step">${primary}</button></div>`;
  };

  const result = () => {
    const ticked = state.ticks.reduce((n, t) => n + t.length, 0);
    return `<p class="estimate__progress">Your check-up</p>
      <h3 class="estimate__question">You keep ${ticked} of ${LISTS.length * 4} habits in hand</h3>
      <p class="estimate-result__verdict">Your invoicing is mostly in order.</p>
      <p class="estimate-send__status" id="copy-status" hidden>Link copied.</p>
      <div class="estimate__foot"><button type="button" class="button estimate__copy">Copy my link</button><button type="button" class="button button--quiet estimate__edit">Edit my answers</button></div>`;
  };

  const render = () => {
    const s = state.screen;
    if (s < QUESTIONS.length) root.innerHTML = question(s);
    else if (s < SCREENS - 1) root.innerHTML = list(s - QUESTIONS.length);
    else root.innerHTML = result();
    // The answers so far, in the address (the way a result page keeps its own link): it changes with every tick.
    try {
      history.replaceState(null, '', `?answered=${state.answers.filter((x) => x !== undefined).length}&ticked=${state.ticks.reduce((n, t) => n + t.length, 0)}`);
    } catch (e) {
      // no history API
    }
    save();
  };

  // Between one question and the next the island (and its section) is out of the page for a quarter of a second — as a
  // framework swaps a screen for the next — so a walker that reads the page then finds nothing there.
  const swapRender = () => {
    // the island and the section round it: a walker that falls back on the outer container finds neither
    const host = root.closest('section') || root.closest('astro-island');
    if (!host) return render();
    const parent = host.parentNode;
    const after = host.nextSibling;
    save();
    host.remove();
    setTimeout(() => {
      parent.insertBefore(host, after);
      render();
    }, 250);
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const s = state.screen;
    if (b.classList.contains('estimate__choice')) {
      state.answers[s] = Number(b.dataset.i);
      state.screen += 1;
      swapRender();
      return;
    } else if (b.getAttribute('aria-pressed') !== null) {
      const chosen = state.ticks[s - QUESTIONS.length];
      const k = Number(b.dataset.i);
      const at = chosen.indexOf(k);
      if (at >= 0) chosen.splice(at, 1);
      else chosen.push(k);
      chosen.sort();
    } else if (b.classList.contains('estimate__back')) {
      state.screen -= 1;
    } else if (b.classList.contains('estimate__next')) {
      state.screen += 1;
    } else if (b.classList.contains('estimate__copy')) {
      document.getElementById('copy-status').hidden = false;
      return;
    } else if (b.classList.contains('estimate__edit')) {
      state.screen = SCREENS - 2;
    }
    render();
  });

  restore();
  render();
})();
