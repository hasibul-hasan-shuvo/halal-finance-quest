// Challenge cards. A stop's `checks` is a list of template functions. Each call returns a fresh challenge
// with new names and numbers, so a player can't just remember answers.
//
// Choice:  { kind, story, ask, options: [{ text, ok: true }, { text }, ...], why }
// Number:  { type: 'number', kind, story, ask, answer, tolerance, prefix: '৳', why }
// kind, story, ask, text and why are {en, bn}. Options are shuffled unless keepOrder: true.
import { h, icon, numberAsk } from './ui.js';
import { R, t } from './lib.js';

export function makeCheck(tpl) {
  const c = tpl(R);
  if (c.options && !c.keepOrder) c.options = R.shuffle(c.options);
  return c;
}

const RIGHT = [{ en: 'Right.', bn: 'ঠিক।' }, { en: 'Spot on.', bn: 'একদম ঠিক।' }, { en: 'Yes.', bn: 'হ্যাঁ।' }, { en: 'Nicely done.', bn: 'চমৎকার।' }];
const WRONG = [{ en: 'Not quite.', bn: 'ঠিক হয়নি।' }, { en: 'Close, but no.', bn: 'কাছাকাছি, তবে না।' }, { en: 'Not this one.', bn: 'এটা নয়।' }];

// renderCheck(challenge, onAnswer(ok)) -> element
export function renderCheck(c, onAnswer) {
  const fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
  const answer = (ok) => {
    fb.replaceChildren(h('p', { class: 'say ' + (ok ? 'ok' : 'bad') }, h('b', null, R.pick(ok ? RIGHT : WRONG), ' '), c.why));
    onAnswer && onAnswer(ok);
  };
  let body;
  if (c.type === 'number') {
    body = numberAsk({ label: { en: 'Your answer', bn: 'আপনার উত্তর' }, answer: c.answer, tolerance: c.tolerance || 0, prefix: c.prefix, onAnswer: answer });
  } else {
    const btns = c.options.map((o) => h('button', {
      type: 'button', class: 'opt',
      onClick: () => {
        btns.forEach((b, i) => { b.disabled = true; if (c.options[i].ok) b.classList.add('ok'); });
        if (!o.ok) btn(o).classList.add('bad');
        answer(!!o.ok);
      }
    }, o.text));
    const btn = (o) => btns[c.options.indexOf(o)];
    body = h('div', { class: 'opts' }, btns);
  }
  return h('div', { class: 'check' },
    h('span', { class: 'tag' }, c.kind || { en: 'Challenge', bn: 'চ্যালেঞ্জ' }),
    c.story ? h('p', { class: 'c-story' }, c.story) : null,
    h('p', { class: 'c-ask' }, c.ask),
    body, fb);
}
