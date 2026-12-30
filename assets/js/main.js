// Halal Finance Quest: map, stops, zone challenges and the sources page. Static, no server.
import { t, L, num, getLang, setLang, R } from './core/lib.js';
import { h, icon, confetti, say, bubble } from './core/ui.js';
import { makeCheck, renderCheck } from './core/checks.js';
import { state } from './core/state.js';
import { track } from './core/stats.js';
import { ZONES, STOPS, LEVELS, INFO, setRoad, zonesOnRoad } from './data/zones.js';
import { SOURCES } from './data/sources.js';

const app = document.getElementById('app');
const ZONE = Object.fromEntries(ZONES.map((z) => [z.id, z]));
const max = () => STOPS.length * 3;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => matchMedia('(max-width: 900px)').matches;

// The road depends on who is playing: a student or someone with a job. setRoad() numbers the stops.
setRoad(state.get().profile);
function chooseRoad(p) {
  state.setProfile(p); setRoad(p); selected = null;
  track('road', { road: p });
  location.hash = '#/'; route();
}
const indexOf = (id) => STOPS.findIndex((s) => s.id === id);

const T = {
  title: { en: 'Halal Finance Quest', bn: 'হালাল ফাইন্যান্স কোয়েস্ট' },
  stop: { en: 'Stop', bn: 'স্টপ' },
  start: { en: 'Start', bn: 'শুরু করুন' },
  again: { en: 'Play again', bn: 'আবার খেলুন' },
  skip: { en: 'Skip ahead', bn: 'এগিয়ে যান' },
  map: { en: 'Back to the map', bn: 'ম্যাপে ফিরুন' },
  min: { en: '{m} min', bn: '{m} মিনিট' },
  stars: { en: '{s} of 3 stars', bn: '৩টির মধ্যে {s}টি তারা' }
};

/* ---------- language ---------- */
function initLang() {
  const saved = state.get().lang;
  const guess = (navigator.language || '').toLowerCase().startsWith('bn') ? 'bn' : 'en';
  setLang(saved || guess);
}
function switchLang(l) {
  if (l === getLang()) return;
  setLang(l); state.setLang(l); track('language', { to: l });
  route();
}

/* ---------- top bar ---------- */
function levelOf(total) { let lv = LEVELS[0]; for (const l of LEVELS) if (total >= l.at) lv = l; return lv; }
function nextLevel(total) { return LEVELS.find((l) => l.at > total); }
function topBar() {
  const total = state.total(); const lv = levelOf(total); const nx = nextLevel(total);
  const done = STOPS.filter((s) => state.get().played[s.id]).length;
  return h('header', { class: 'top' }, h('div', { class: 'top-in' },
    h('a', { class: 'brand', href: 'https://hasibulshuvo.com/learn/' }, '~/hasibul/learn/', h('b', null, 'halal-finance-quest')),
    h('a', { class: 'hud', href: '#/', 'aria-label': t({ en: 'Your progress. Open the map', bn: 'আপনার অগ্রগতি। ম্যাপ খুলুন' }), style: { color: 'inherit', textDecoration: 'none' } },
      h('span', { class: 'hud-star' }, icon('star', 20)),
      h('span', { class: 'hud-txt' },
        h('span', { class: 'hud-row' }, h('b', null, L({ en: 'Level: {l}', bn: 'লেভেল: {l}' }, { l: lv.name })), h('span', null, L({ en: '{s} stars', bn: '{s}টি তারা' }, { s: total }))),
        h('span', { class: 'hud-bar' }, h('i', { style: { width: Math.round(total / max() * 100) + '%' } })),
        h('span', { class: 'hud-row' }, h('span', null, L({ en: '{d} of {all} done', bn: '{all}টির মধ্যে {d}টি শেষ' }, { d: done, all: STOPS.length })), nx ? h('span', null, L({ en: 'next level at {n}', bn: 'পরের লেভেল {n}-এ' }, { n: nx.at })) : null))),
    h('div', { class: 'top-actions' },
      h('div', { class: 'lang', role: 'group', 'aria-label': 'Language / ভাষা' },
        h('button', { type: 'button', lang: 'en', class: getLang() === 'en' ? 'on' : '', 'aria-pressed': String(getLang() === 'en'), onClick: () => switchLang('en') }, 'EN'),
        h('button', { type: 'button', lang: 'bn', class: getLang() === 'bn' ? 'on' : '', 'aria-pressed': String(getLang() === 'bn'), onClick: () => switchLang('bn') }, 'বাংলা')))));
}

/* ---------- which stop is next ---------- */
function currentIndex() {
  const p = state.get().played;
  const i = STOPS.findIndex((s) => !p[s.id]);
  return i === -1 ? STOPS.length - 1 : i;
}
// Soft lock: stops after the next uncleared zone challenge are "ahead". You can still skip ahead.
function aheadFrom() {
  const c = state.get().cleared;
  const i = STOPS.findIndex((s) => s.kind === 'boss' && !c[s.zone]);
  return i === -1 ? STOPS.length : i + 1;
}

/* ---------- the map ---------- */
let selected = null;
function layout(W) {
  const cols = Math.max(2, Math.min(6, Math.floor(W / 150)));
  const padX = W < 420 ? 52 : 70, rowH = W < 520 ? 120 : 132, top = 74;
  const gap = (W - padX * 2) / (cols - 1);
  const pts = STOPS.map((s, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const cc = r % 2 === 0 ? c : cols - 1 - c;
    return { x: padX + cc * gap, y: top + r * rowH + (c % 2 ? 16 : -10), r };
  });
  const rows = Math.ceil(STOPS.length / cols);
  return { pts, H: top + (rows - 1) * rowH + 80, bulge: Math.min(padX - 8, 56) };
}
function seg(a, b, bulge, W) {
  if (a.r === b.r) { const mx = (a.x + b.x) / 2; return `C ${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`; }
  const k = a.x > W / 2 ? bulge : -bulge;
  return `C ${a.x + k} ${a.y + 10} ${b.x + k} ${b.y - 10} ${b.x} ${b.y}`;
}

function mapView(box, side) {
  const W = Math.max(300, box.clientWidth || 800);
  const { pts, H, bulge } = layout(W);
  const cur = currentIndex(), ahead = aheadFrom();
  const played = state.get().played;
  let d = `M ${pts[0].x} ${pts[0].y}`, dOn = d;
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const s = seg(pts[i - 1], pts[i], bulge, W);
    segs.push(s); d += ' ' + s;
    if (i <= cur) dOn += ' ' + s;
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'map-svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('aria-hidden', 'true');
  const path = (cls, dd, w) => { const p = document.createElementNS(svgNS, 'path'); p.setAttribute('class', cls); p.setAttribute('d', dd); if (w) p.setAttribute('stroke-width', w); svg.appendChild(p); return p; };
  path('road-edge', d, W < 520 ? 38 : 44); path('road', d, W < 520 ? 32 : 38); path('lane', d); if (cur > 0) path('lane on', dOn);

  const kids = [svg];
  // zone labels above each zone's first stop
  ZONES.forEach((z) => {
    const i = STOPS.findIndex((s) => s.zone === z.id); if (i < 0) return;
    const p = pts[i];
    kids.push(h('span', { class: 'zone-label z-' + z.color, style: { left: Math.min(Math.max(p.x, 80), W - 80) + 'px', top: (p.y - 62) + 'px', color: 'var(--zc)', borderColor: 'var(--zc)' } }, t(z.name)));
  });
  STOPS.forEach((s, i) => {
    const z = ZONE[s.zone]; const st = state.stars(s.id);
    const cls = ['node', 'z-' + z.color, s.kind !== 'stop' ? s.kind : '', played[s.id] ? 'done' : i === cur ? 'next' : '', selected === s.id ? 'sel' : ''].join(' ');
    const label = s.kind === 'boss' ? icon('shield', 20) : s.kind === 'final' ? icon('flag', 22) : (getLang() === 'bn' ? num(s.n).bn : String(s.n));
    const status = played[s.id] ? t(L(T.stars, { s: st })) : i === cur ? t({ en: 'next stop', bn: 'পরের স্টপ' }) : i >= ahead ? t({ en: 'ahead', bn: 'সামনে' }) : '';
    kids.push(h('button', {
      type: 'button', class: cls, style: { left: pts[i].x + 'px', top: pts[i].y + 'px', opacity: i >= ahead && !played[s.id] ? '.72' : null },
      'aria-label': `${s.kind === 'stop' ? t(T.stop) + ' ' + s.n + ': ' : ''}${t(s.title)}. ${status}`,
      onClick: () => { selected = s.id; renderSide(side, s); box.querySelectorAll('.node.sel').forEach((e) => e.classList.remove('sel')); box.querySelector(`[data-id="${s.id}"]`)?.classList.add('sel'); side.classList.remove('closed'); sessionStorage.removeItem('hfq:sheet'); },
      'data-id': s.id
    }, label, played[s.id] ? h('span', { class: 'stars', 'aria-hidden': 'true' }, [0, 1, 2].map((k) => { const ic = icon('star', 10); if (k >= st) ic.classList.add('off'); return ic; })) : null));
  });
  const av = h('span', { class: 'avatar' + (reduce() ? '' : ' bob') }, icon('user', 15));
  kids.push(av);
  box.style.height = H + 'px';
  box.replaceChildren(...kids);

  // walk the avatar from where it stood last time to the current stop
  const from = state.get().at ? indexOf(state.get().at) : cur;
  const place = (p) => { av.style.left = p.x + 'px'; av.style.top = p.y + 'px'; };
  place(pts[cur]);
  if (from >= 0 && from < cur && !reduce()) {
    let dd = `M ${pts[from].x} ${pts[from].y}`; for (let i = from + 1; i <= cur; i++) dd += ' ' + segs[i - 1];
    const walk = document.createElementNS(svgNS, 'path'); walk.setAttribute('d', dd); walk.setAttribute('fill', 'none'); svg.appendChild(walk);
    if (walk.getTotalLength) {
      const len = walk.getTotalLength(); const dur = Math.min(2400, 700 + (cur - from) * 450); const t0 = performance.now();
      av.classList.remove('bob');
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const p = walk.getPointAtLength(len * e); place({ x: p.x, y: p.y });
        if (k < 1) requestAnimationFrame(step); else { place(pts[cur]); av.classList.add('bob'); }
      };
      place(pts[from]); requestAnimationFrame(step);
    }
  }
  state.setAt(STOPS[cur].id);
}

function renderSide(side, s) {
  const z = ZONE[s.zone]; const i = indexOf(s.id); const played = state.get().played[s.id];
  const ahead = i >= aheadFrom() && !played; const st = state.stars(s.id);
  const kick = s.kind === 'boss' ? { en: 'Zone challenge', bn: 'জোন চ্যালেঞ্জ' } : s.kind === 'final' ? { en: 'The finish line', bn: 'শেষ গন্তব্য' } : L({ en: 'Stop {n}', bn: 'স্টপ {n}' }, { n: s.n });
  side.replaceChildren(h('div', { class: 'card z-' + z.color },
    h('button', { type: 'button', class: 'icon-btn sheet-close', 'aria-label': t({ en: 'Close', bn: 'বন্ধ করুন' }), onClick: () => { side.classList.add('closed'); sessionStorage.setItem('hfq:sheet', 'closed'); } }, icon('x', 16)),
    h('div', { class: 'kick' }, kick, ' · ', z.name),
    h('h2', null, s.title),
    h('p', { class: 'muted' }, s.game),
    h('div', { class: 'meta' },
      h('span', { class: 'chip' }, L(T.min, { m: s.min })),
      h('span', { class: 'chip' + (played ? ' g' : '') }, L(T.stars, { s: st })),
      ahead ? h('span', { class: 'chip' }, icon('lock', 12), ' ', { en: 'Ahead of you', bn: 'আপনার সামনে' }) : null),
    ahead ? h('p', { class: 'muted', style: { fontSize: '13.5px' } }, { en: 'The road opens zone by zone as you clear each zone challenge. You can still jump ahead.', bn: 'প্রতিটি জোন চ্যালেঞ্জ পার হলে পরের জোন খোলে। চাইলে এখনই এগিয়ে যেতে পারেন।' }) : null,
    h('a', { class: 'btn primary', href: '#/s/' + s.id }, played ? T.again : ahead ? T.skip : T.start, icon('next', 16))),
  zoneProgress());
}
function zoneProgress() {
  const c = state.get().cleared;
  return h('div', { class: 'card extra' }, h('div', { class: 'kick' }, { en: 'Your road', bn: 'আপনার পথ' }),
    zonesOnRoad().map((z) => {
      const ss = STOPS.filter((s) => s.zone === z.id); const got = ss.reduce((a, s) => a + state.stars(s.id), 0);
      return h('div', { class: 'bar z-' + z.color },
        h('div', { class: 'bar-top' }, h('span', null, z.name, c[z.id] ? ' ✓' : ''), h('span', { class: 'm' }, L({ en: '{a}/{b} stars', bn: '{a}/{b} তারা' }, { a: got, b: ss.length * 3 }))),
        h('div', { class: 'bar-track' }, h('div', { class: 'bar-fill', style: { width: (got / (ss.length * 3) * 100) + '%', background: 'var(--zc)' } })));
    }));
}

function home() {
  document.title = t(T.title) + ' · ' + t({ en: 'a free halal money game', bn: 'হালাল অর্থের ফ্রি গেম' });
  const chosen = !!state.get().profile;
  const box = h('div', { class: 'map-box' });
  const side = h('aside', { class: 'side', 'aria-label': t({ en: 'Selected stop', bn: 'বাছাই করা স্টপ' }) });
  const cur = STOPS[currentIndex()];
  selected = selected || cur.id;
  const liked = state.get().liked;
  const likeBtn = h('button', { type: 'button', class: 'btn like' + (liked ? ' on' : ''), 'aria-pressed': String(liked), onClick: () => { const v = !state.get().liked; state.setLiked(v); if (v) track('like'); likeBtn.classList.toggle('on', v); likeBtn.setAttribute('aria-pressed', String(v)); likeBtn.replaceChildren(icon('heart', 16), t(v ? { en: 'Thank you', bn: 'ধন্যবাদ' } : { en: 'This helped', bn: 'কাজে লেগেছে' })); } }, icon('heart', 16), liked ? { en: 'Thank you', bn: 'ধন্যবাদ' } : { en: 'This helped', bn: 'কাজে লেগেছে' });
  app.replaceChildren(topBar(), h('main', { id: 'main', class: 'wrap' },
    h('section', { class: 'hero' },
      h('div', { class: 'crumb' }, { en: 'A free guide in English and Bangla', bn: 'ইংরেজি ও বাংলায় একটি ফ্রি গাইড' }),
      h('h1', { html: { en: 'Learn halal money <em>by playing</em>', bn: 'খেলতে খেলতে শিখুন <em>হালাল অর্থ</em>' } }),
      h('p', { class: 'lead' }, { en: 'A road for students and first jobbers: from knowing where your taka goes, to giving, halal deals, investing, building a business and financial freedom. No interest, no jargon.', bn: 'শিক্ষার্থী আর নতুন চাকরিজীবীদের জন্য একটি পথ: টাকা কোথায় যায় জানা থেকে শুরু করে দান, হালাল চুক্তি, বিনিয়োগ, ব্যবসা আর আর্থিক স্বাধীনতা পর্যন্ত। সুদ নেই, কঠিন শব্দ নেই।' }),
      h('div', { class: 'chips' },
        h('span', { class: 'chip g' }, L({ en: '{n} stops · {z} zones', bn: '{n}টি স্টপ · {z}টি জোন' }, { n: STOPS.filter((s) => s.kind !== 'boss').length, z: zonesOnRoad().length - 1 })),
        h('span', { class: 'chip' }, { en: 'Hadith and Quran from published translations', bn: 'প্রকাশিত অনুবাদ থেকে হাদিস ও কুরআন' }),
        h('span', { class: 'chip' }, { en: 'Progress saved on this device', bn: 'অগ্রগতি এই ডিভাইসেই থাকে' }))),
    chosen ? roadLine() : null,
    chosen ? h('div', { class: 'game' }, box, side) : chooser(),
    h('section', { class: 'how', 'aria-label': t({ en: 'How to play', bn: 'কীভাবে খেলবেন' }) },
      [[{ en: 'Walk the road', bn: 'পথ ধরে এগোন' }, { en: 'Tap a stop on the map. The glowing one is next.', bn: 'ম্যাপে একটা স্টপে চাপুন। জ্বলজ্বলে স্টপটাই পরেরটা।' }],
        [{ en: 'Play, then learn', bn: 'আগে খেলুন, তারপর শিখুন' }, { en: 'Every stop is a small game, then the proper name for what you just did.', bn: 'প্রতিটি স্টপ একটা ছোট গেম, তারপর যা করলেন তার আসল নাম।' }],
        [{ en: 'Earn stars', bn: 'তারা জিতুন' }, { en: 'One star for playing, one for each challenge you get right.', bn: 'খেললে একটি তারা, প্রতিটি ঠিক চ্যালেঞ্জে আরও একটি।' }],
        [{ en: 'Clear each zone', bn: 'জোন পার হন' }, { en: 'Five random challenges at the end of a zone. New ones every try.', bn: 'জোনের শেষে ৫টি এলোমেলো চ্যালেঞ্জ। প্রতিবার নতুন।' }]].map(([a, b]) => h('div', { class: 'tile stack' }, h('h3', null, a), h('p', { class: 'muted' }, b)))),
    footer(likeBtn)));
  if (!chosen) { window.onresize = null; return; }
  const draw = () => { mapView(box, side); };
  requestAnimationFrame(draw);
  renderSide(side, STOPS[indexOf(selected)] || cur);
  if (isPhone() && sessionStorage.getItem('hfq:sheet') === 'closed') side.classList.add('closed');
  let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (document.body.contains(box)) { const at = state.get().at; mapView(box, side); state.setAt(at); } }, 150); };
  window.onresize = onResize;
}

const ROAD_NAMES = {
  student: { en: 'Student road', bn: 'শিক্ষার্থীর পথ' },
  worker: { en: 'Job holder road', bn: 'চাকরিজীবীর পথ' }
};
function chooser() {
  const opt = (p, title, line, start) => h('button', { type: 'button', class: 'tile road-pick', onClick: () => chooseRoad(p) },
    h('span', { class: 'road-ic' }, icon(p === 'student' ? 'book' : 'coin', 26)),
    h('span', { class: 'stack', style: { gap: '4px' } }, h('b', null, title), h('span', { class: 'muted' }, line), h('span', { class: 'chip g', style: { alignSelf: 'flex-start' } }, start)));
  return h('section', { class: 'panel chooser', 'aria-labelledby': 'who-h' },
    h('div', { class: 'kick' }, '// ', { en: 'before you start', bn: 'শুরুর আগে' }),
    h('h2', { id: 'who-h' }, { en: 'Which road is yours?', bn: 'আপনার পথ কোনটা?' }),
    h('p', { class: 'muted' }, { en: 'Pick the one that fits your life today. You can switch any time, and your stars stay with you.', bn: 'আজকের জীবনের সাথে যেটা মেলে, সেটা বেছে নিন। যেকোনো সময় বদলাতে পারবেন, তারাগুলোও থেকে যাবে।' }),
    h('div', { class: 'grid2' },
      opt('student', { en: 'I am a student', bn: 'আমি শিক্ষার্থী' }, { en: 'Living on an allowance or tuition money. Learn to handle it well, then earn, give and grow.', bn: 'হাতখরচ বা টিউশনের টাকায় চলছেন। আগে সেটা ভালোভাবে সামলাতে শিখুন, তারপর আয়, দান আর সম্পদ বাড়ানো।' }, { en: 'Starts at Campus', bn: 'শুরু ক্যাম্পাস থেকে' }),
      opt('worker', { en: 'I have a job', bn: 'আমি চাকরি করি' }, { en: 'Earning a salary, maybe supporting family. Make the paycheck work, then invest and build on the side.', bn: 'বেতন পাচ্ছেন, হয়তো পরিবারও চালাচ্ছেন। আগে বেতনকে কাজে লাগান, তারপর বিনিয়োগ আর পাশাপাশি কিছু গড়া।' }, { en: 'Starts at Your paycheck', bn: 'শুরু আপনার বেতন থেকে' })));
}
function roadLine() {
  const p = state.profile(); const other = p === 'student' ? 'worker' : 'student';
  return h('div', { class: 'row road-line' },
    h('span', { class: 'chip g' }, icon(p === 'student' ? 'book' : 'coin', 13), ' ', ROAD_NAMES[p]),
    h('button', { type: 'button', class: 'linkish', onClick: () => chooseRoad(other) }, L({ en: 'Switch to the {r}', bn: '{r}-এ যান' }, { r: { en: ROAD_NAMES[other].en.toLowerCase(), bn: ROAD_NAMES[other].bn } })));
}

function footer(extra) {
  return h('footer', { class: 'foot' },
    h('div', { class: 'row' }, extra || null, h('a', { href: '#/sources' }, { en: 'Hadith and Quran sources', bn: 'হাদিস ও কুরআনের সূত্র' }), h('a', { href: 'https://hasibulshuvo.com/learn/' }, { en: 'More free guides', bn: 'আরও ফ্রি গাইড' }), h('a', { href: 'https://github.com/hasibul-hasan-shuvo/halal-finance-quest' }, { en: 'Open source on GitHub', bn: 'GitHub-এ ওপেন সোর্স' })),
    h('p', null, { en: 'This is education, not personal financial advice. For a ruling on your own situation, ask a qualified scholar. Hadith and Quran texts are shown word for word from published translations, with links.', bn: 'এটি শিক্ষামূলক, ব্যক্তিগত আর্থিক পরামর্শ নয়। নিজের বিষয়ে মাসআলা জানতে একজন যোগ্য আলেমকে জিজ্ঞেস করুন। হাদিস ও কুরআনের অনুবাদ প্রকাশিত উৎস থেকে হুবহু দেওয়া হয়েছে, লিংকসহ।' }),
    h('p', null, { en: 'Made by Hasibul Hasan as a free gift. Progress stays in your browser; visits are counted anonymously, with no cookies.', bn: 'হাসিবুল হাসানের পক্ষ থেকে একটি ফ্রি উপহার। আপনার অগ্রগতি ব্রাউজারেই থাকে; ভিজিট কুকি ছাড়া বেনামে গোনা হয়।' }));
}

/* ---------- source cards ---------- */
function sourceCard(id) {
  const s = SOURCES[id]; if (!s) return null;
  const bn = getLang() === 'bn' && s.bn;
  const text = bn ? s.bn : s.en; const part = bn ? s.bn_partial : s.partial;
  return h('figure', { class: 'src ' + s.kind, style: { margin: 0 } },
    h('div', { class: 'src-head' }, h('span', null, getLang() === 'bn' ? s.ref_bn : s.ref_en), s.grade ? h('span', null, s.grade) : null),
    !bn && s.narrator_en ? h('div', { class: 'src-narr' }, s.narrator_en) : null,
    h('blockquote', { class: 'src-text', style: { margin: 0 } }, part ? '… ' : '', text, part ? ' …' : ''),
    h('figcaption', { class: 'src-foot' },
      h('a', { href: bn ? s.bn_url : s.en_url, target: '_blank', rel: 'noopener' }, { en: 'Read the source', bn: 'মূল উৎস পড়ুন' }, ' ', icon('ext', 12)),
      h('span', null, bn ? s.bn_source : s.en_source)));
}

/* ---------- a stop ---------- */
function stopHeader(s, stars) {
  const z = ZONE[s.zone];
  const kick = s.kind === 'boss' ? { en: 'Zone challenge', bn: 'জোন চ্যালেঞ্জ' } : s.kind === 'final' ? { en: 'The finish line', bn: 'শেষ গন্তব্য' } : L({ en: 'Stop {n}', bn: 'স্টপ {n}' }, { n: s.n });
  return h('div', { class: 'stop-head' },
    h('a', { class: 'icon-btn', href: '#/', 'aria-label': t(T.map) }, icon('back', 18)),
    h('div', { class: 't' }, h('span', { class: 'kick' }, kick, ' · ', z.name), h('h1', null, s.title)),
    h('div', { class: 'stop-stars', 'aria-label': t(L(T.stars, { s: stars })) }, [0, 1, 2].map((k) => { const ic = icon('star', 18); if (k >= stars) ic.classList.add('off'); return ic; })));
}

async function stopPage(id) {
  const s = STOPS[indexOf(id)];
  if (!s) return home();
  if (s.kind === 'boss') return bossPage(s);
  document.title = t(s.title) + ' · ' + t(T.title);
  const z = ZONE[s.zone];
  app.replaceChildren(topBar(), h('main', { id: 'main', class: 'stop z-' + z.color }, stopHeader(s, state.stars(id)), h('p', { class: 'muted' }, { en: 'Loading…', bn: 'লোড হচ্ছে…' })));
  let m;
  try { m = (await import(`./stops/${id}.js`)).default; } catch (e) {
    console.error(e);
    app.querySelector('main').replaceChildren(stopHeader(s, 0), say(false, { en: 'This stop could not load. Check your connection and try again.', bn: 'স্টপটি লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।' }));
    return;
  }
  if (location.hash !== '#/s/' + id) return; // moved on while loading

  let played = false, right = 0, answered = 0;
  const playBox = h('div', { class: 'stack' });
  const finish = h('div');
  const api = { done: () => { if (!played) { played = true; drawFinish(); } }, lang: getLang(), t, profile: state.profile() };

  const checks = R.shuffle(m.checks).slice(0, 2).map(makeCheck);
  const checkEls = checks.map((c) => renderCheck(c, (ok) => { answered++; if (ok) right++; drawFinish(); }));

  function drawFinish() {
    const stars = (played ? 1 : 0) + right;
    const ready = answered === checks.length;
    finish.replaceChildren(h('section', { class: 'panel result' },
      ready ? h('div', { class: 'big-stars', 'aria-hidden': 'true' }, [0, 1, 2].map((k) => { const ic = icon('star', 38); if (k >= stars) ic.classList.add('off'); return ic; })) : null,
      h('p', { class: 'big' }, ready ? L({ en: '{s} of 3 stars', bn: '৩টির মধ্যে {s}টি তারা' }, { s: stars }) : !played ? { en: 'Play the game above to earn your first star.', bn: 'প্রথম তারার জন্য ওপরের গেমটা খেলুন।' } : { en: 'Now try the two challenges.', bn: 'এবার দুটো চ্যালেঞ্জ চেষ্টা করুন।' }),
      ready ? h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { type: 'button', class: 'btn primary', onClick: () => complete(stars, true) }, { en: 'Next stop', bn: 'পরের স্টপ' }, icon('next', 16)),
        h('button', { type: 'button', class: 'btn', onClick: () => complete(stars, false) }, icon('map', 16), T.map),
        h('button', { type: 'button', class: 'btn', onClick: () => stopPage(id) }, icon('refresh', 16), { en: 'Try again', bn: 'আবার চেষ্টা' })) : null));
  }
  function complete(stars, next) {
    const first = !state.get().played[id];
    state.setStars(id, stars);
    track('stop', { stop: id, stars, first: first ? 'yes' : 'no' });
    if (s.kind === 'final') { track('finished'); confetti(); try { localStorage.setItem('learn:done:halal-finance-quest', '1'); } catch (e) { /* ignore */ } }
    if (stars === 3 && !reduce()) confetti(40);
    const i = indexOf(id);
    if (next && i < STOPS.length - 1) location.hash = '#/s/' + STOPS[i + 1].id;
    else { selected = null; location.hash = '#/'; }
  }

  const learn = h('section', { class: 'panel learn' }, h('div', { class: 'kick' }, '// ', { en: 'learn', bn: 'শিখুন' }),
    h('div', { class: 'learn-body', html: m.learn }),
    (m.sources || []).length ? h('div', { class: 'srcs' }, m.sources.map(sourceCard)) : null,
    m.scholar ? h('p', { class: 'note' }, icon('book', 16), h('span', null, { en: 'Scholars agree on the basics here, and some details differ. For your own situation, ask a qualified scholar.', bn: 'এখানের মূল বিষয়ে আলেমরা একমত, কিছু খুঁটিনাটিতে মতভেদ আছে। নিজের বিষয়ে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।' })) : null);

  app.querySelector('main').replaceChildren(
    stopHeader(s, state.stars(id)),
    bubble(typeof m.story === 'function' ? m.story(state.profile()) : m.story),
    h('section', { class: 'panel play' }, h('div', { class: 'kick' }, '// ', { en: 'play', bn: 'খেলুন' }), playBox),
    learn,
    h('section', { class: 'panel check-panel' }, h('div', { class: 'kick' }, '// ', { en: 'challenge: 2 drawn at random', bn: 'চ্যালেঞ্জ: এলোমেলোভাবে ২টি' }), ...checkEls),
    finish);
  try { m.play(playBox, api); } catch (e) { console.error(e); playBox.appendChild(say(false, { en: 'Something went wrong in this game. You can still read and try the challenges.', bn: 'গেমটিতে সমস্যা হয়েছে। তবু পড়তে আর চ্যালেঞ্জ দিতে পারবেন।' })); api.done(); }
  drawFinish();
  window.scrollTo(0, 0);
}

/* ---------- zone challenge ---------- */
async function bossPage(s) {
  document.title = t(s.title) + ' · ' + t(T.title);
  const z = ZONE[s.zone];
  const main = h('main', { id: 'main', class: 'stop z-' + z.color }, stopHeader(s, state.stars(s.id)), h('p', { class: 'muted' }, { en: 'Shuffling challenges…', bn: 'চ্যালেঞ্জ সাজানো হচ্ছে…' }));
  app.replaceChildren(topBar(), main);
  const ids = STOPS.filter((x) => x.zone === s.zone && x.kind === 'stop').map((x) => x.id);
  let mods;
  try { mods = await Promise.all(ids.map((id) => import(`./stops/${id}.js`).then((m) => m.default))); } catch (e) {
    main.replaceChildren(stopHeader(s, 0), say(false, { en: 'The challenges could not load. Check your connection and try again.', bn: 'চ্যালেঞ্জগুলো লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।' })); return;
  }
  if (location.hash !== '#/s/' + s.id) return;
  // one from each stop first, then fill up to 5 from the rest
  const pools = mods.map((m) => R.shuffle(m.checks));
  const picked = [];
  pools.forEach((p) => { if (picked.length < 5 && p.length) picked.push(p.shift()); });
  const rest = R.shuffle(pools.flat());
  while (picked.length < 5 && rest.length) picked.push(rest.shift());
  const list = R.shuffle(picked).map(makeCheck);
  const results = [];
  let i = 0;
  const box = h('div', { class: 'stack' });
  const dots = () => h('div', { class: 'dots', style: { gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }, 'aria-hidden': 'true' }, list.map((_, k) => h('i', { class: k < results.length ? (results[k] ? 'ok' : 'bad') : k === i ? 'cur' : '' })));
  const draw = () => {
    if (i >= list.length) return end();
    let next;
    const card = renderCheck(list[i], (ok) => { results.push(ok); next.disabled = false; next.focus({ preventScroll: true }); box.querySelector('.dots').replaceWith(dots()); });
    next = h('button', { type: 'button', class: 'btn primary', disabled: true, onClick: () => { i++; draw(); window.scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' }); } }, i === list.length - 1 ? { en: 'See my score', bn: 'স্কোর দেখুন' } : { en: 'Next challenge', bn: 'পরের চ্যালেঞ্জ' }, icon('next', 16));
    box.replaceChildren(dots(), h('p', { class: 'kick' }, L({ en: 'Challenge {a} of {b}', bn: '{b}টির মধ্যে {a} নম্বর চ্যালেঞ্জ' }, { a: i + 1, b: list.length })), card, h('div', { class: 'row' }, next));
  };
  const end = () => {
    const score = results.filter(Boolean).length;
    const stars = score >= 5 ? 3 : score === 4 ? 2 : score === 3 ? 1 : 0;
    const pass = score >= 4;
    const first = !state.get().played[s.id];
    if (stars > 0 || first) state.setStars(s.id, stars);
    if (pass) { state.clear(s.zone); confetti(); }
    track('zone', { zone: s.zone, score });
    const i0 = indexOf(s.id);
    box.replaceChildren(dots(), h('section', { class: 'panel result' },
      h('div', { class: 'big-stars', 'aria-hidden': 'true' }, [0, 1, 2].map((k) => { const ic = icon('star', 38); if (k >= stars) ic.classList.add('off'); return ic; })),
      h('p', { class: 'big ' + (pass ? 'ok' : '') }, L({ en: '{s} of 5 right', bn: '৫টির মধ্যে {s}টি ঠিক' }, { s: score })),
      h('p', { class: 'muted' }, pass ? L({ en: 'Zone cleared. {z} is behind you, and the road ahead is open.', bn: 'জোন পার! {z} পেছনে ফেলে এলেন, সামনের পথ খুলে গেছে।' }, { z: z.name }) : { en: 'You need 4 of 5 to clear the zone. Each try brings new challenges, so go again when you are ready.', bn: 'জোন পার হতে ৫টির মধ্যে ৪টি ঠিক লাগবে। প্রতিবার নতুন চ্যালেঞ্জ আসে, তৈরি হলে আবার চেষ্টা করুন।' }),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        pass && i0 < STOPS.length - 1 ? h('a', { class: 'btn primary', href: '#/s/' + STOPS[i0 + 1].id }, { en: 'Next zone', bn: 'পরের জোন' }, icon('next', 16)) : null,
        h('button', { type: 'button', class: 'btn' + (pass ? '' : ' primary'), onClick: () => bossPage(s) }, icon('refresh', 16), { en: 'New challenges', bn: 'নতুন চ্যালেঞ্জ' }),
        h('a', { class: 'btn', href: '#/' }, icon('map', 16), T.map))));
  };
  main.replaceChildren(stopHeader(s, state.stars(s.id)),
    bubble(L({ en: 'Five challenges from all of {z}, drawn at random. New names and numbers every time. Get 4 right to clear the zone.', bn: '{z}-এর সব স্টপ থেকে এলোমেলোভাবে ৫টি চ্যালেঞ্জ। প্রতিবার নতুন নাম, নতুন সংখ্যা। ৪টি ঠিক হলে জোন পার।' }, { z: z.name })),
    h('section', { class: 'panel check-panel' }, box));
  draw();
  window.scrollTo(0, 0);
}

/* ---------- sources page ---------- */
async function sourcesPage() {
  document.title = t({ en: 'Sources', bn: 'সূত্র' }) + ' · ' + t(T.title);
  const used = {};
  await Promise.all(Object.values(INFO).filter((s) => s.kind !== 'boss').map((s) => import(`./stops/${s.id}.js`).then((m) => (m.default.sources || []).forEach((id) => { (used[id] = used[id] || []).push(s); })).catch(() => {})));
  const group = (kind) => Object.keys(SOURCES).filter((id) => SOURCES[id].kind === kind && used[id]).map((id) => h('div', { class: 'stack' }, sourceCard(id),
    h('p', { class: 'muted', style: { fontSize: '13px' } }, { en: 'Used in: ', bn: 'যেখানে আছে: ' }, used[id].map((s, k) => [k ? ', ' : '', h('a', { href: '#/s/' + s.id }, s.title)]))));
  app.replaceChildren(topBar(), h('main', { id: 'main', class: 'page' },
    h('a', { class: 'btn', href: '#/', style: { alignSelf: 'flex-start' } }, icon('back', 16), T.map),
    h('h1', null, { en: 'Hadith and Quran sources', bn: 'হাদিস ও কুরআনের সূত্র' }),
    h('div', { class: 'learn-body', html: {
      en: '<p>Every hadith and verse in this game is copied word for word from a published translation, with a link so you can read it in full. Nothing here is written or reworded by the author or by AI.</p><p>English hadith are from <b>sunnah.com</b>; grades are shown for books other than Sahih al-Bukhari and Sahih Muslim, and only hadith graded sahih or hasan are used. Bangla hadith are from <b>hadithbd.com</b> and <b>hadeethenc.com</b>. Quran: Saheeh International (English) and Taisirul Quran (Bangla) on <b>quran.com</b>. A "…" means the card shows the relevant part of a longer text.</p><p>If you spot a mistake, please open an issue on GitHub.</p>',
      bn: '<p>এই গেমের প্রতিটি হাদিস ও আয়াত প্রকাশিত অনুবাদ থেকে হুবহু নেওয়া, সাথে লিংক আছে যাতে পুরোটা পড়তে পারেন। লেখক বা এআই এখানে কিছুই নিজে লেখেনি বা বদলায়নি।</p><p>ইংরেজি হাদিস <b>sunnah.com</b> থেকে; সহীহ বুখারী ও সহীহ মুসলিম ছাড়া অন্য কিতাবের মান (গ্রেড) দেখানো হয়েছে, আর শুধু সহীহ বা হাসান হাদিসই নেওয়া হয়েছে। বাংলা হাদিস <b>hadithbd.com</b> ও <b>hadeethenc.com</b> থেকে। কুরআন: <b>quran.com</b>-এর Saheeh International (ইংরেজি) ও তাইসিরুল কুরআন (বাংলা)। "…" মানে কার্ডে বড় লেখার প্রাসঙ্গিক অংশটুকু দেখানো হয়েছে।</p><p>কোনো ভুল চোখে পড়লে GitHub-এ একটি issue খুলে জানান।</p>' } }),
    h('h2', null, { en: 'Hadith', bn: 'হাদিস' }), group('hadith'),
    h('h2', null, { en: 'Quran', bn: 'কুরআন' }), group('quran'),
    footer()));
  window.scrollTo(0, 0);
}

/* ---------- router ---------- */
function route() {
  window.onresize = null;
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/s\/([\w-]+)$/);
  if (m) return stopPage(m[1]);
  if (hash === '#/sources') return sourcesPage();
  home();
}
initLang();
window.addEventListener('hashchange', route);
route();
