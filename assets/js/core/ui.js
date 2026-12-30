// Small UI kit for stops. Everything returns plain DOM elements. Text can be a string or {en, bn}.
import { t, getLang } from './lib.js';

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = t(v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, typeof v === 'object' ? t(v) : v);
    }
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) add(el, k);
    else if (k instanceof Node) el.appendChild(k);
    else el.appendChild(document.createTextNode(t(k)));
  }
}

const P = {
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5H5V6h5"/>'
};
export function icon(name, size = 18) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', size); s.setAttribute('height', size);
  s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2');
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = P[name] || '';
  return s;
}

// A titled box: panel({en:'play'}, ...children)
export const panel = (kick, ...kids) => h('section', { class: 'panel' }, kick ? h('div', { class: 'kick' }, '// ', kick) : null, ...kids);

// Re-drawable area: const a = area(() => [...nodes]); a.draw();
export function area(render, cls = 'area') {
  const el = h('div', { class: cls });
  el.draw = () => { el.replaceChildren(); add(el, [render()]); return el; };
  return el.draw();
}

// Pill buttons for a single choice.
export function pills({ options, value, onChange, cols }) {
  const wrap = h('div', { class: 'pills', role: 'group', style: cols ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : null });
  const draw = () => {
    wrap.replaceChildren(...options.map((o) => h('button', {
      type: 'button', class: 'pill' + (o.value === value ? ' on' : ''), 'aria-pressed': String(o.value === value),
      onClick: () => { value = o.value; draw(); onChange && onChange(o.value); }
    }, o.label)));
  };
  draw();
  return wrap;
}

// Slider with a live value: range({label, min, max, step, value, fmt: v => text, onInput})
export function range({ label, min, max, step = 1, value, fmt = (v) => String(v), onInput }) {
  const out = h('span', { class: 'rv' });
  const id = 'r' + Math.random().toString(36).slice(2, 8);
  const inp = h('input', { type: 'range', id, min, max, step, value });
  const show = () => { out.textContent = t(fmt(+inp.value)); };
  inp.addEventListener('input', () => { show(); onInput && onInput(+inp.value); });
  show();
  return h('div', { class: 'range' }, h('label', { for: id }, h('span', null, label), out), inp);
}

// Horizontal bar: bar({label, value: text, frac: 0..1, tone: 'mint'|'sky'|'amber'|'coral'|'violet'})
export function bar({ label, value, frac, tone = 'mint' }) {
  const f = Math.max(0, Math.min(1, frac || 0));
  return h('div', { class: 'bar' },
    h('div', { class: 'bar-top' }, h('span', null, label), h('span', { class: 'm' }, value)),
    h('div', { class: 'bar-track' }, h('div', { class: 'bar-fill t-' + tone, style: { width: (f * 100) + '%' } })));
}

// Big number tiles: stats([{label, value, tone}])
export const stats = (items) => h('div', { class: 'stats' }, items.map((s) => h('div', { class: 'stat' + (s.tone ? ' t-' + s.tone : '') }, h('div', { class: 'stat-v' }, s.value), h('div', { class: 'stat-l' }, s.label))));

// Short feedback line under a game step.
export const say = (ok, text) => h('p', { class: 'say ' + (ok === true ? 'ok' : ok === false ? 'bad' : 'info'), role: 'status' }, text);

// A story line from a character.
export const bubble = (text, who) => h('div', { class: 'bubble' }, h('div', { class: 'ava' }, icon('user', 16)), h('p', null, who ? h('b', null, who, ': ') : null, text));

// Tap-to-sort game: tap an item, then tap a bin. sorter({items:[{label, bin, why}], bins:[{id, label}], onDone(right, total)})
export function sorter({ items, bins, onDone }) {
  let pick = null; const placed = new Map(); let finished = false;
  const el = h('div', { class: 'sorter' });
  const draw = () => {
    const left = items.filter((it) => !placed.has(it));
    const binsEl = h('div', { class: 'bins', style: { gridTemplateColumns: `repeat(${bins.length}, minmax(0, 1fr))` } }, bins.map((b) => h('button', {
      type: 'button', class: 'bin' + (pick ? ' ready' : ''), disabled: !pick,
      onClick: () => { if (!pick) return; placed.set(pick, b.id); pick = null; draw(); }
    }, h('span', { class: 'bin-l' }, b.label),
      h('span', { class: 'bin-items' }, items.filter((it) => placed.get(it) === b.id).map((it) => h('span', { class: 'chipx ' + (it.bin === b.id ? 'ok' : 'bad') }, it.bin === b.id ? icon('check', 12) : icon('x', 12), it.label))))));
    const pool = h('div', { class: 'pool' }, left.length ? left.map((it) => h('button', {
      type: 'button', class: 'token' + (pick === it ? ' on' : ''), 'aria-pressed': String(pick === it), onClick: () => { pick = pick === it ? null : it; draw(); }
    }, it.label)) : null);
    const last = [...placed.keys()].pop();
    const msg = last && last.why ? say(placed.get(last) === last.bin, last.why) : (left.length ? say(null, pick ? { en: 'Now tap a box.', bn: 'এবার একটা বাক্সে চাপুন।' } : { en: 'Tap an item, then tap the box it belongs in.', bn: 'একটা জিনিসে চাপুন, তারপর যে বাক্সে যাবে সেখানে চাপুন।' }) : null);
    el.replaceChildren(pool, binsEl, msg || '');
    if (!left.length && !finished) {
      finished = true;
      const right = items.filter((it) => placed.get(it) === it.bin).length;
      onDone && onDone(right, items.length);
    }
  };
  draw();
  return el;
}

// Number input with a check button: ask({label, answer, tolerance, unit, onAnswer(ok)})
export function numberAsk({ label, answer, tolerance = 0, onAnswer, prefix }) {
  const id = 'n' + Math.random().toString(36).slice(2, 8);
  const inp = h('input', { type: 'text', inputmode: 'decimal', id, autocomplete: 'off', class: 'num-in' });
  const out = h('div');
  const go = () => {
    const v = parseFloat(String(inp.value).replace(/[,\s৳]/g, '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)));
    if (isNaN(v)) return;
    const ok = Math.abs(v - answer) <= tolerance;
    inp.disabled = true; btn.disabled = true;
    onAnswer && onAnswer(ok, v);
  };
  const btn = h('button', { type: 'button', class: 'btn', onClick: go }, { en: 'Check', bn: 'যাচাই করুন' });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  return h('div', { class: 'num-ask' }, h('label', { for: id }, label), h('div', { class: 'num-row' }, prefix ? h('span', { class: 'm pre' }, prefix) : null, inp, btn), out);
}

export function confetti(n = 70) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  const colors = ['#6EE7B7', '#7DD3FC', '#F9C784', '#C4B5FD', '#F8A1A1'];
  for (let i = 0; i < n; i++) {
    box.appendChild(h('i', { style: { left: Math.random() * 100 + '%', background: colors[i % colors.length], animationDelay: Math.random() * 0.4 + 's', animationDuration: 1.6 + Math.random() * 1.4 + 's', transform: `rotate(${Math.random() * 360}deg)` } }));
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3400);
}

export const isBn = () => getLang() === 'bn';
