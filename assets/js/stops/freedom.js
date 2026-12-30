import { h, area, pills, range, bar, stats, say, bubble, confetti } from '../core/ui.js';
import { L, R, t, money, num, pct } from '../core/lib.js';
import { STOPS, LEVELS, zonesOnRoad } from '../data/zones.js';

const CREEP = 0.05; // "always upgrading": costs grow 5% a year faster than prices
const MAX_Y = 60;

// Yearly steps. Returns the path and the first year savings + reinvested profit cover the costs.
function plan({ costs, rate, save, start, creep }) {
  const r = rate / 100; let bal = start, put = start; const path = []; let hit = null;
  for (let y = 1; y <= MAX_Y; y++) {
    bal = bal * (1 + r) + save * 12; put += save * 12;
    const target = costs * Math.pow(1 + (creep ? CREEP : 0), y) * 12 / r;
    path.push({ y, bal, put, target });
    if (hit == null && bal >= target) hit = y;
  }
  return { path, hit, target0: costs * 12 / r };
}

const COLORS = { mint: '#6EE7B7', sky: '#7DD3FC', amber: '#F9C784', violet: '#C4B5FD', coral: '#F8A1A1', gold: '#FCD34D' };

function progress() {
  let S = {};
  try { S = JSON.parse(localStorage.getItem('hfq:v1') || '{}') || {}; } catch (e) { S = {}; }
  const stars = S.stars && typeof S.stars === 'object' ? S.stars : {};
  const cleared = S.cleared && typeof S.cleared === 'object' ? S.cleared : {};
  const total = Object.values(stars).reduce((a, b) => a + (Number(b) || 0), 0);
  const zones = zonesOnRoad().filter((z) => z.id !== 'gate').map((z) => {
    const own = STOPS.filter((s) => s.zone === z.id && s.kind !== 'boss');
    return { z, done: !!cleared[z.id] || (own.length > 0 && own.every((s) => (stars[s.id] || 0) > 0)) };
  });
  let level = LEVELS[0];
  for (const l of LEVELS) if (total >= l.at) level = l;
  return { total, zones, level };
}

function drawBadge(cv, info) {
  let ctx = null;
  try { ctx = cv.getContext && cv.getContext('2d'); } catch (e) { ctx = null; }
  if (!ctx) return false;
  const W = cv.width, H = cv.height;
  const font = (w, s) => `${w} ${s}px system-ui, "Noto Sans Bengali", "Hind Siliguri", sans-serif`;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0F172A'); g.addColorStop(1, '#1E293B');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // The road with one dot per zone.
  const pts = [[140, 1180], [380, 1060], [700, 1110], [900, 950], [620, 840], [300, 760]];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 56; ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach((p) => ctx.lineTo(...p)); ctx.stroke();
  ctx.strokeStyle = '#F9C784'; ctx.lineWidth = 6; ctx.setLineDash([22, 22]); ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach((p) => ctx.lineTo(...p)); ctx.stroke(); ctx.setLineDash([]);
  zonesOnRoad().forEach((z, i) => {
    const [x, y] = pts[i] || pts[pts.length - 1]; const done = z.id === 'gate' ? true : (info.zones.find((q) => q.z.id === z.id) || {}).done;
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fillStyle = done ? COLORS[z.color] || '#FCD34D' : '#0F172A'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = COLORS[z.color] || '#FCD34D'; ctx.stroke();
    ctx.fillStyle = '#E2E8F0'; ctx.font = font(600, 24); ctx.textAlign = 'center'; ctx.fillText(t(z.name), x, y + 70);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FCD34D'; ctx.font = font(700, 30); ctx.fillText(t({ en: 'HALAL FINANCE QUEST', bn: 'হালাল ফাইন্যান্স কোয়েস্ট' }), W / 2, 110);
  ctx.fillStyle = '#F8FAFC'; ctx.font = font(800, 64); ctx.fillText(t({ en: 'Freedom gate reached', bn: 'স্বাধীনতার দরজায় পৌঁছেছি' }), W / 2, 200);
  if (info.name) { ctx.fillStyle = '#7DD3FC'; ctx.font = font(700, 48); ctx.fillText(info.name, W / 2, 285); }
  ctx.fillStyle = '#FCD34D'; ctx.font = font(800, 150); ctx.fillText('★ ' + t(num(info.total)), W / 2, 470);
  ctx.fillStyle = '#CBD5E1'; ctx.font = font(500, 36); ctx.fillText(t({ en: 'stars earned', bn: 'তারা অর্জন' }), W / 2, 525);
  ctx.fillStyle = '#6EE7B7'; ctx.font = font(700, 44);
  ctx.fillText(t(L({ en: 'Level: {l} · Zones cleared: {z} of {a}', bn: 'লেভেল: {l} · জোন পার: {a}-এর {z}' }, { l: info.level.name, z: info.zones.filter((q) => q.done).length, a: info.zones.length })), W / 2, 610);
  ctx.fillStyle = '#E2E8F0'; ctx.font = font(500, 34); ctx.fillText(t(info.planLine), W / 2, 680);
  ctx.fillStyle = '#94A3B8'; ctx.font = font(500, 28); ctx.fillText(t({ en: 'Learn halal personal finance by playing', bn: 'খেলতে খেলতে শিখুন হালাল ব্যক্তিগত অর্থব্যবস্থাপনা' }), W / 2, H - 50);
  return true;
}

export default {
  id: 'freedom',
  sources: ['contentment', 'secure_day'],
  scholar: false,
  story: {
    en: 'The last stop. Here, freedom does not mean never working. It means your needs are met by halal income from what you own, so your time is free for family, worship and good work. Let\'s find your number.',
    bn: 'শেষ স্টপ। এখানে স্বাধীনতা মানে কখনো কাজ না করা নয়। মানে হলো, আপনার সম্পদের হালাল আয়েই প্রয়োজন মিটে যায়, ফলে সময়টা থাকে পরিবার, ইবাদত আর ভালো কাজের জন্য। চলুন আপনার সংখ্যাটা বের করি।'
  },
  play(root, api) {
    const P = { costs: R.int(20, 40) * 1000, rate: 6, save: R.int(5, 15) * 1000, start: 0, creep: false };
    const touched = new Set(); let gave = false;
    const touch = (k) => { touched.add(k); if (!gave && touched.size >= 2) { gave = true; api.done(); } out.draw(); };

    const yearsText = (y) => (y == null ? L({ en: 'over {n} years', bn: '{n} বছরের বেশি' }, { n: MAX_Y }) : L({ en: '{n} years', bn: '{n} বছর' }, { n: y }));

    const out = area(() => {
      const res = plan(P);
      const hit = res.hit; const last = res.path[(hit || MAX_Y) - 1];
      const marks = [...new Set((hit ? [1, 2, 3, 4, 5, 6].map((k) => Math.max(1, Math.round(hit * k / 6))) : [5, 10, 20, 30, 45, 60]))];
      const nodes = [
        stats([
          { label: { en: 'Freedom number (today\'s costs)', bn: 'স্বাধীনতার সংখ্যা (আজকের খরচে)' }, value: money(Math.round(res.target0)), tone: 'amber' },
          { label: { en: 'Time to get there', bn: 'পৌঁছাতে লাগবে' }, value: yearsText(hit), tone: hit && hit <= 25 ? 'mint' : hit ? 'sky' : 'coral' },
          { label: { en: 'Halal income it gives, a month', bn: 'এতে মাসিক হালাল আয়' }, value: money(Math.round(last.bal * P.rate / 100 / 12)), tone: 'violet' }
        ]),
        h('p', { class: 'muted' }, L({ en: 'Formula: monthly costs × 12 ÷ {r} = what you need to own.', bn: 'সূত্র: মাসিক খরচ × ১২ ÷ {r} = যতটুকু সম্পদ লাগবে।' }, { r: pct(P.rate) })),
        marks.map((y) => {
          const p = res.path[y - 1]; const ok = p.bal >= p.target;
          return bar({
            label: P.creep ? L({ en: 'Year {y} (target {t})', bn: '{y} বছর (লক্ষ্য {t})' }, { y, t: money(Math.round(p.target)) }) : L({ en: 'Year {y}', bn: '{y} বছর' }, { y }),
            value: money(Math.round(p.bal)), frac: p.bal / p.target, tone: ok ? 'mint' : 'violet'
          });
        })
      ];
      if (hit) {
        const profit = Math.max(0, Math.round(last.bal - last.put));
        nodes.push(say(true, L({ en: 'In year {y} what you own crosses the line. You put in {a}; reinvested halal profit added {b}.', bn: '{y} বছরে আপনার সম্পদ লক্ষ্য ছুঁয়ে ফেলে। আপনি রেখেছেন {a}; পুনর্বিনিয়োগ করা হালাল লাভ যোগ করেছে {b}।' }, { y: hit, a: money(Math.round(last.put)), b: money(profit) })));
      } else {
        nodes.push(say(false, P.creep
          ? { en: 'The target keeps running away. When costs climb every year, no saving plan can catch them.', bn: 'লক্ষ্যটা কেবল দূরে সরে যাচ্ছে। খরচ যদি প্রতি বছর বাড়তেই থাকে, কোনো সঞ্চয় পরিকল্পনাই তার নাগাল পায় না।' }
          : { en: 'Not within 60 years with these numbers. Try saving more or living on a little less.', bn: 'এই সংখ্যায় ৬০ বছরেও হচ্ছে না। একটু বেশি জমিয়ে বা একটু কম খরচে চলে দেখুন।' }));
      }
      if (P.costs > 15000) {
        const alt = plan({ ...P, costs: P.costs - 5000, save: P.save + 5000 });
        nodes.push(say(null, L({ en: 'Lever: live on ৳5,000 less a month and save it, and it takes {a} instead of {b}. Lower costs shrink the target and grow your saving at the same time.', bn: 'কৌশল: মাসে ৳৫,০০০ কম খরচ করে সেটা জমালে লাগবে {a}, যেখানে এখন লাগছে {b}। খরচ কমালে একসাথে লক্ষ্যও ছোট হয়, সঞ্চয়ও বাড়ে।' }, { a: yearsText(alt.hit), b: yearsText(hit) })));
      }
      if (P.creep) nodes.push(say(false, { en: 'With "always upgrading", your costs grow 5% a year on top of rising prices: a bigger phone, a bigger flat, a bigger everything. Watch the target in each bar.', bn: '"সবসময় আপগ্রেড" বাছায় দাম বাড়ার ওপরেও আপনার খরচ বছরে ৫% করে বাড়ছে: বড় ফোন, বড় ফ্ল্যাট, সব কিছু বড়। প্রতিটা বারে লক্ষ্যটা খেয়াল করুন।' }));
      nodes.push(h('p', { class: 'muted' }, { en: '4%, 6% and 8% are made-up assumptions to play with, not promises. Read them as growth above rising prices. Real halal investments go up and down, and some years lose. This is education, not personal financial advice.', bn: '৪%, ৬% আর ৮% খেলার জন্য বানানো অনুমান, কোনো প্রতিশ্রুতি নয়। এগুলোকে দাম বাড়ার পরের বাড়তি প্রবৃদ্ধি হিসেবে ধরুন। আসল হালাল বিনিয়োগ ওঠানামা করে, কোনো কোনো বছর লোকসানও হয়। এটি শিক্ষামূলক, ব্যক্তিগত আর্থিক পরামর্শ নয়।' }));
      return h('div', { class: 'stack' }, nodes);
    });

    // Badge
    let name = '';
    const nameId = 'bn' + Math.random().toString(36).slice(2, 8);
    const nameIn = h('input', { type: 'text', id: nameId, maxlength: 24, autocomplete: 'off', placeholder: t({ en: 'Optional', bn: 'ইচ্ছা হলে' }) });
    nameIn.addEventListener('input', () => { name = nameIn.value.trim().slice(0, 24); });
    const badge = area(() => null);
    const make = () => {
      const info = progress(); const res = plan(P);
      info.name = name;
      info.planLine = res.hit
        ? L({ en: 'My freedom number: {n} · about {y} years', bn: 'আমার স্বাধীনতার সংখ্যা: {n} · প্রায় {y} বছর' }, { n: money(Math.round(res.target0)), y: res.hit })
        : L({ en: 'My freedom number: {n}', bn: 'আমার স্বাধীনতার সংখ্যা: {n}' }, { n: money(Math.round(res.target0)) });
      const cv = h('canvas', { width: 1080, height: 1350, role: 'img', 'aria-label': t({ en: 'Your Halal Finance Quest badge', bn: 'আপনার হালাল ফাইন্যান্স কোয়েস্ট ব্যাজ' }), style: { width: '100%', maxWidth: '360px', height: 'auto' } });
      const drawn = drawBadge(cv, info);
      let url = null;
      if (drawn) { try { url = cv.toDataURL('image/png'); } catch (e) { url = null; } }
      const summary = stats([
        { label: { en: 'Stars', bn: 'তারা' }, value: num(info.total), tone: 'amber' },
        { label: { en: 'Zones cleared', bn: 'জোন পার' }, value: L({ en: '{z} of {a}', bn: '{a}-এর {z}' }, { z: info.zones.filter((q) => q.done).length, a: info.zones.length }), tone: 'mint' },
        { label: { en: 'Level', bn: 'লেভেল' }, value: info.level.name, tone: 'violet' }
      ]);
      badge.draw = () => { badge.replaceChildren(h('div', { class: 'stack' }, summary,
        drawn ? cv : say(null, { en: 'This browser can\'t draw the badge picture, but your progress above is saved here.', bn: 'এই ব্রাউজারে ব্যাজের ছবি আঁকা যাচ্ছে না, তবে ওপরের অগ্রগতি এখানেই সংরক্ষিত আছে।' }),
        url ? h('a', { class: 'btn primary', href: url, download: 'halal-finance-quest-badge.png' }, { en: 'Download your badge', bn: 'ব্যাজ ডাউনলোড করুন' }) : null,
        h('p', { class: 'muted' }, { en: 'The badge is made in your browser. Nothing is uploaded anywhere.', bn: 'ব্যাজটা আপনার ব্রাউজারেই তৈরি হয়। কোথাও কিছু আপলোড হয় না।' }))); return badge; };
      badge.draw();
      if (drawn) confetti();
      if (!gave) { gave = true; api.done(); }
    };

    root.append(
      bubble({ en: 'Rich is not a number. But a number helps you plan, and contentment keeps the number from running away.', bn: 'ধনী হওয়া কোনো সংখ্যা নয়। তবে একটা সংখ্যা পরিকল্পনায় সাহায্য করে, আর অল্পে তুষ্টি সেই সংখ্যাকে দূরে সরতে দেয় না।' }, { en: 'Coach', bn: 'কোচ' }),
      h('p', { class: 'step' }, { en: '1. Your monthly living costs (family, rent, food, everything)', bn: '১. আপনার মাসিক জীবনযাপনের খরচ (পরিবার, ভাড়া, খাবার, সব মিলিয়ে)' }),
      range({ label: { en: 'Costs a month', bn: 'মাসিক খরচ' }, min: 10000, max: 100000, step: 1000, value: P.costs, fmt: money, onInput: (v) => { P.costs = v; touch('costs'); } }),
      h('p', { class: 'step' }, { en: '2. How much you save and invest each month', bn: '২. প্রতি মাসে কত জমিয়ে বিনিয়োগ করবেন' }),
      range({ label: { en: 'Saving a month', bn: 'মাসিক সঞ্চয়' }, min: 1000, max: 50000, step: 500, value: P.save, fmt: money, onInput: (v) => { P.save = v; touch('save'); } }),
      range({ label: { en: 'Already saved', bn: 'এখন পর্যন্ত জমানো' }, min: 0, max: 2000000, step: 10000, value: P.start, fmt: money, onInput: (v) => { P.start = v; touch('start'); } }),
      h('p', { class: 'step' }, { en: '3. Assumed yearly halal profit on what you own (made up, not a promise)', bn: '৩. সম্পদের ওপর বছরে ধরে নেওয়া হালাল লাভ (অনুমান, প্রতিশ্রুতি নয়)' }),
      pills({ cols: 3, value: P.rate, options: [4, 6, 8].map((v) => ({ value: v, label: pct(v) })), onChange: (v) => { P.rate = v; touch('rate'); } }),
      h('p', { class: 'step' }, { en: '4. Your lifestyle over the years', bn: '৪. সময়ের সাথে আপনার জীবনযাপন' }),
      pills({ cols: 2, value: P.creep, options: [{ value: false, label: { en: 'Content: costs stay steady', bn: 'অল্পে তুষ্ট: খরচ স্থির' } }, { value: true, label: { en: 'Always upgrading: +5% a year', bn: 'সবসময় আপগ্রেড: বছরে +৫%' } }], onChange: (v) => { P.creep = v; touch('creep'); } }),
      out,
      h('p', { class: 'step' }, { en: '5. Take your badge', bn: '৫. আপনার ব্যাজ নিন' }),
      h('div', { class: 'range' }, h('label', { for: nameId }, h('span', null, { en: 'Name on the badge', bn: 'ব্যাজে আপনার নাম' })), nameIn),
      h('button', { type: 'button', class: 'btn primary', onClick: make }, { en: 'Make my badge', bn: 'আমার ব্যাজ বানান' }),
      badge
    );
  },
  learn: {
    en: '<p><b>Financial freedom</b> here means your family\'s needs are met by halal income from what you own: shares in good businesses, a share in a partnership, a shop or a room you rent out. Your <b>freedom number</b> is roughly your yearly costs divided by the yearly profit you expect, and <b>reinvesting profit</b> is what makes the line curve upward. You still work, but by choice, with time for family, worship and good work.</p><p>The biggest lever is not the return, it is your costs. <b>Lifestyle creep</b>, spending more every time you earn more, moves the target away faster than you can save. That is why <b>contentment</b> matters as much as the number. The two hadiths below are about what real wealth is, and about the blessing of an ordinary safe, healthy day.</p>',
    bn: '<p>এখানে <b>আর্থিক স্বাধীনতা</b> মানে, আপনার সম্পদের হালাল আয়েই পরিবারের প্রয়োজন মিটে যাওয়া: ভালো ব্যবসার শেয়ার, কোনো অংশীদারিতে ভাগ, একটা দোকান বা ভাড়া দেওয়া একটা ঘর। আপনার <b>স্বাধীনতার সংখ্যা</b> মোটামুটি হলো বছরের খরচকে বছরে প্রত্যাশিত লাভের হার দিয়ে ভাগ করলে যা দাঁড়ায়, আর <b>লাভ আবার বিনিয়োগ</b> করলেই রেখাটা ওপরের দিকে বাঁক নেয়। কাজ তখনো করবেন, তবে নিজের ইচ্ছায়, পরিবার, ইবাদত আর ভালো কাজের জন্য সময় রেখে।</p><p>সবচেয়ে বড় চাবিকাঠি মুনাফার হার নয়, আপনার খরচ। আয় বাড়লেই খরচ বাড়িয়ে ফেলাকে বলে <b>লাইফস্টাইল ক্রিপ</b>, যা আপনার জমানোর চেয়ে দ্রুত লক্ষ্যটাকে দূরে সরিয়ে দেয়। তাই সংখ্যার মতোই জরুরি <b>অল্পে তুষ্টি</b>। নিচের হাদিস দুটি আসল ঐশ্বর্য কী, আর নিরাপদ ও সুস্থ একটা সাধারণ দিনের নেয়ামত নিয়ে।</p>'
  },
  checks: [
    (R) => {
      const c = R.int(15, 60) * 1000; const r = R.pick([4, 5, 6, 8]); const ans = c * 1200 / r;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A family lives on {c} a month. Assume a {r} yearly halal profit on what they own.', bn: 'একটা পরিবারের মাসে খরচ {c}। ধরে নিন, সম্পদের ওপর বছরে হালাল লাভ {r}।' }, { c: money(c), r: pct(r) }),
        ask: { en: 'What is their freedom number, in taka?', bn: 'তাদের স্বাধীনতার সংখ্যা কত টাকা?' },
        answer: ans, tolerance: 1,
        why: L({ en: '{c} × 12 = {y} a year. {y} ÷ {r} = {a}. At {r}, that much would earn about {y} a year.', bn: '{c} × ১২ = বছরে {y}। {y} ÷ {r} = {a}। {r} হারে এই সম্পদ বছরে মোটামুটি {y} আয় দেবে।' }, { c: money(c), y: money(c * 12), r: pct(r), a: money(ans) })
      };
    },
    (R) => {
      const a = R.person();
      return {
        kind: { en: 'Which lever is strongest?', bn: 'কোন কৌশল সবচেয়ে শক্তিশালী?' },
        story: L({ en: '{a} wants to reach freedom sooner and has four ideas.', bn: '{a} আরও আগে স্বাধীনতায় পৌঁছাতে চান, আর তার মাথায় চারটা আইডিয়া।' }, { a }),
        ask: { en: 'Which one helps the most?', bn: 'কোনটা সবচেয়ে বেশি কাজে দেবে?' },
        options: [
          { text: { en: 'Live on ৳5,000 less a month and invest it', bn: 'মাসে ৳৫,০০০ কম খরচে চলে সেটা বিনিয়োগ করা' }, ok: true },
          { text: { en: 'Earn ৳5,000 more and spend it on upgrades', bn: '৳৫,০০০ বেশি আয় করে আপগ্রেডে খরচ করা' } },
          { text: { en: 'Keep everything the same and hope for a lucky year', bn: 'সব আগের মতো রেখে ভাগ্যের বছরের আশায় থাকা' } },
          { text: { en: 'Stop saving for a year to enjoy life first', bn: 'আগে জীবন উপভোগ করতে এক বছর সঞ্চয় বন্ধ রাখা' } }
        ],
        why: { en: 'Lower costs work twice: the target gets smaller and your monthly saving gets bigger.', bn: 'খরচ কমালে দুইভাবে কাজ হয়: লক্ষ্য ছোট হয়, আর মাসিক সঞ্চয় বড় হয়।' }
      };
    },
    (R) => {
      const a = R.person(); const m = R.pick([3, 4, 5]);
      return {
        kind: { en: 'Spot the red flag', bn: 'বিপদসংকেত ধরুন' },
        story: L({ en: 'Someone tells {a}: "Why wait 20 years? Give me your savings and I guarantee {m}% profit every month. You\'ll be free in two years."', bn: 'কেউ একজন {a}-কে বললেন, "২০ বছর অপেক্ষা কেন? আপনার জমানো টাকা আমাকে দিন, প্রতি মাসে {m}% লাভের গ্যারান্টি। দুই বছরেই স্বাধীন।"' }, { a, m }),
        ask: { en: 'What is wrong with this offer?', bn: 'এই প্রস্তাবে সমস্যা কোথায়?' },
        options: [
          { text: { en: 'A guaranteed fixed return on money is riba, and offers like this are usually scams', bn: 'টাকার ওপর নির্দিষ্ট নিশ্চিত মুনাফা সুদ, আর এমন প্রস্তাব সাধারণত প্রতারণা' }, ok: true },
          { text: { en: 'Nothing, as long as the profit is paid on time', bn: 'কিছু না, লাভ সময়মতো দিলেই হলো' } },
          { text: L({ en: 'Only that {m}% is too low', bn: 'শুধু এটুকুই যে {m}% খুব কম' }, { m }) },
          { text: { en: 'It would be fine if a friend recommended it', bn: 'কোনো বন্ধু সুপারিশ করলে ঠিক আছে' } }
        ],
        why: { en: 'Real businesses have good and bad months. A promise of fixed monthly profit is riba in a halal costume, and often the money simply disappears.', bn: 'আসল ব্যবসায় ভালো-খারাপ মাস থাকে। নির্দিষ্ট মাসিক লাভের প্রতিশ্রুতি হালালের পোশাকে সুদ, আর প্রায়ই টাকাটাই উধাও হয়ে যায়।' }
      };
    },
    (R) => {
      const a = R.person();
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{a} is close to the freedom number. Every time income rises, {a} moves to a bigger flat and buys a newer phone.', bn: '{a} স্বাধীনতার সংখ্যার কাছাকাছি। কিন্তু আয় বাড়লেই {a} বড় ফ্ল্যাটে ওঠেন আর নতুন ফোন কেনেন।' }, { a }),
        ask: { en: 'What happens to the freedom number?', bn: 'স্বাধীনতার সংখ্যার কী হবে?' },
        options: [
          { text: { en: 'It keeps moving further away, because costs keep rising', bn: 'খরচ বাড়তে থাকায় সংখ্যাটা আরও দূরে সরে যেতে থাকবে' }, ok: true },
          { text: { en: 'It stays the same, since income went up too', bn: 'একই থাকবে, কারণ আয়ও তো বেড়েছে' } },
          { text: { en: 'It gets smaller, because nicer things last longer', bn: 'ছোট হবে, কারণ ভালো জিনিস বেশি দিন টেকে' } },
          { text: { en: 'It disappears once the phone is paid off', bn: 'ফোনের দাম শোধ হলেই এটা আর থাকবে না' } }
        ],
        why: { en: 'The number is built from your costs. Lifestyle creep raises it every year, so contentment is part of the plan, not an extra.', bn: 'সংখ্যাটা তৈরি হয় আপনার খরচ দিয়ে। লাইফস্টাইল ক্রিপ প্রতি বছর তা বাড়িয়ে দেয়, তাই অল্পে তুষ্টি পরিকল্পনারই অংশ, বাড়তি কিছু নয়।' }
      };
    },
    (R) => {
      const need = R.int(6, 20) * 100000; const have = R.int(1, 5) * 100000; const s = R.pick([10000, 20000, 25000, 50000]);
      const months = Math.ceil((need - have) / s);
      return {
        type: 'number',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A goal needs {n}. You already have {h} and add {s} every month. Ignore profit for now.', bn: 'একটা লক্ষ্যে লাগবে {n}। আপনার আছে {h}, আর প্রতি মাসে যোগ করছেন {s}। আপাতত লাভের হিসাব বাদ দিন।' }, { n: money(need), h: money(have), s: money(s) }),
        ask: { en: 'How many months until you reach it?', bn: 'পৌঁছাতে কত মাস লাগবে?' },
        answer: months, tolerance: 0,
        why: L({ en: '({n} − {h}) ÷ {s} = {m} months, rounded up. Reinvested halal profit would make it a bit shorter, but never count on it as certain.', bn: '({n} − {h}) ÷ {s} = {m} মাস (ওপরের দিকে রাউন্ড করে)। পুনর্বিনিয়োগ করা হালাল লাভ সময়টা কিছু কমাবে, তবে তা নিশ্চিত ধরে নেবেন না।' }, { n: money(need), h: money(have), s: money(s), m: months })
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a); const ca = R.int(20, 30) * 1000; const cb = ca + R.int(5, 20) * 1000;
      const diff = (cb - ca) * 12 * 100 / 6;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{a} and {b} earn the same. {a} lives on {x} a month, {b} on {y}. Both assume a 6% yearly halal profit.', bn: '{a} আর {b}-এর আয় সমান। {a}-এর মাসিক খরচ {x}, {b}-এর {y}। দুজনেই বছরে ৬% হালাল লাভ ধরে নিয়েছেন।' }, { a, b, x: money(ca), y: money(cb) }),
        ask: L({ en: 'How much smaller is {a}\'s freedom number, in taka?', bn: '{a}-এর স্বাধীনতার সংখ্যা কত টাকা ছোট?' }, { a }),
        answer: diff, tolerance: 1,
        why: L({ en: 'The gap is {d} a month. {d} × 12 ÷ 6% = {v}. And {a} also saves that {d} every month, so the gap in years is even bigger.', bn: 'মাসে পার্থক্য {d}। {d} × ১২ ÷ ৬% = {v}। তার ওপর {a} প্রতি মাসে ওই {d} জমাতেও পারছেন, তাই বছরের হিসাবে পার্থক্য আরও বড়।' }, { a, d: money(cb - ca), v: money(diff) })
      };
    },
    (R) => {
      const a = R.person();
      return {
        kind: { en: 'What is it for?', bn: 'এটা কীসের জন্য?' },
        story: L({ en: 'Rent from a small shop {a} owns, plus profit from halal shares, now covers the family\'s needs.', bn: '{a}-এর নিজের ছোট একটা দোকানের ভাড়া আর হালাল শেয়ারের লাভ মিলে এখন পরিবারের প্রয়োজন মিটে যায়।' }, { a }),
        ask: { en: 'Which plan fits the idea of freedom in this game best?', bn: 'এই খেলার স্বাধীনতার ধারণার সাথে কোন পরিকল্পনা সবচেয়ে বেশি মেলে?' },
        options: [
          { text: { en: 'Choose work that matters, with time for family, worship and helping others', bn: 'অর্থবহ কাজ বেছে নেওয়া, পরিবার, ইবাদত আর মানুষের উপকারের জন্য সময় রেখে' }, ok: true },
          { text: { en: 'Stop giving zakat and sadaqah to grow faster', bn: 'দ্রুত বাড়াতে যাকাত আর সদকা বন্ধ করা' } },
          { text: { en: 'Borrow on interest to buy a second flat', bn: 'সুদে ঋণ নিয়ে দ্বিতীয় ফ্ল্যাট কেনা' } },
          { text: { en: 'Spend every month\'s profit on upgrades', bn: 'প্রতি মাসের লাভ আপগ্রেডে খরচ করে ফেলা' } }
        ],
        why: { en: 'The point of the number is freedom of time and heart. Zakat stays due on wealth, interest stays closed, and spending all the profit would slowly eat the base.', bn: 'সংখ্যাটার উদ্দেশ্য সময় আর মনের স্বাধীনতা। সম্পদে যাকাত ফরজই থাকে, সুদের দরজা বন্ধই থাকে, আর সব লাভ খরচ করলে ধীরে ধীরে মূল সম্পদই ক্ষয়ে যায়।' }
      };
    }
  ]
};
