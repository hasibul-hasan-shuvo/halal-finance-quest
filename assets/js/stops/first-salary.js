import { h, area, pills, range, bar, stats, say, bubble } from '../core/ui.js';
import { L, R, t, money, pct } from '../core/lib.js';

const BUCKETS = [
  { k: 'family', tone: 'amber', label: { en: 'Family support', bn: 'পরিবারের জন্য' } },
  { k: 'living', tone: 'sky', label: { en: 'Rent and food', bn: 'থাকা-খাওয়া' } },
  { k: 'emergency', tone: 'mint', label: { en: 'Emergency fund', bn: 'জরুরি তহবিল' } },
  { k: 'giving', tone: 'violet', label: { en: 'Giving (sadaqah)', bn: 'দান (সদকা)' } },
  { k: 'learning', tone: 'sky', label: { en: 'Learning', bn: 'শেখা' } },
  { k: 'wants', tone: 'coral', label: { en: 'Wants and fun', bn: 'শখ আর আনন্দ' } }
];
const STEP = 500;
const LIVING_MIN = 9000; // a shared room in a mess and simple meals in Dhaka

function makeEvents() {
  const fam = R.int(2, 5) * 1000, gift = R.int(1, 3) * 1000, screen = R.int(2, 4) * 1000;
  const phone = R.int(25, 40) * 1000, inst = Math.round(phone * 1.2 / 12 / 100) * 100;
  const pool = [
    { id: 'family', text: L({ en: 'Your mother calls. Your younger sibling\'s coaching fee of {a} is due this week.', bn: 'মা ফোন করলেন। ছোট ভাইবোনের কোচিংয়ের {a} ফি এ সপ্তাহেই দিতে হবে।' }, { a: money(fam) }),
      choices: [
        { value: 'help', label: L({ en: 'Send {a}', bn: '{a} পাঠিয়ে দিই' }, { a: money(fam) }), cost: fam, from: ['family', 'emergency', 'wants'] },
        { value: 'later', label: { en: 'Promise it next month', bn: 'আগামী মাসে দেব বলি' }, meter: -5, note: { en: 'The fee was late, and your family had to borrow.', bn: 'ফি দেরিতে গেল, পরিবারকে ধার করতে হলো।' } }
      ] },
    { id: 'wedding', text: L({ en: 'A colleague is getting married. Most people are giving around {a}.', bn: 'এক সহকর্মীর বিয়ে। বেশিরভাগ মানুষ উপহার দিচ্ছেন {a}-এর মতো।' }, { a: money(gift) }),
      choices: [
        { value: 'modest', label: L({ en: 'A modest gift of {a}', bn: '{a}-এর ছোট একটা উপহার' }, { a: money(gift) }), cost: gift, from: ['wants', 'living'] },
        { value: 'borrow', label: { en: 'Borrow ৳5,000 for a gift to impress', bn: 'নজর কাড়তে ৳৫,০০০ ধার করে উপহার' }, meter: -12, note: { en: 'You borrowed to impress. Next month starts with a debt.', bn: 'লোক দেখাতে ধার করলেন। পরের মাস শুরু হবে দেনা নিয়ে।' } },
        { value: 'dua', label: { en: 'A warm card and dua this time', bn: 'এবার আন্তরিক একটা কার্ড আর দোয়া' }, meter: 0, note: { en: 'A kind card is enough when money is tight. Nobody should borrow for a gift.', bn: 'টাকা টানাটানি থাকলে আন্তরিক কার্ডই যথেষ্ট। উপহারের জন্য ধার করা ঠিক নয়।' } }
      ] },
    { id: 'screen', text: L({ en: 'Your phone slips and the screen cracks. A repair costs {a}.', bn: 'হাত ফসকে ফোনের স্ক্রিন ফেটে গেল। সারাতে লাগবে {a}।' }, { a: money(screen) }),
      choices: [
        { value: 'fix', label: { en: 'Repair it now', bn: 'এখনই সারাই' }, cost: screen, from: ['emergency', 'wants', 'living'] },
        { value: 'wait', label: { en: 'Use it cracked and save for it', bn: 'ফাটা অবস্থায় চালাই, টাকা জমাই' }, meter: 0, note: { en: 'Fair choice if the phone still works. Fix it once the money is there.', bn: 'ফোন চললে ঠিক আছে। টাকা জমলে সারিয়ে নেবেন।' } }
      ] },
    { id: 'buffet', text: { en: 'Friends from the office plan a ৳1,500 buffet this Friday.', bn: 'অফিসের বন্ধুরা এই শুক্রবার ৳১,৫০০-এর বুফের প্ল্যান করেছে।' },
      choices: [
        { value: 'go', label: { en: 'Go, it is from my fun money', bn: 'যাব, শখের টাকা থেকে' }, cost: 1500, from: ['wants', 'living'] },
        { value: 'tea', label: { en: 'Suggest tea and singara instead', bn: 'বরং চা-সিঙাড়ার প্রস্তাব দিই' }, cost: 100, from: ['wants', 'living'] }
      ] },
    { id: 'flat', text: { en: 'Two colleagues invite you to share a nicer flat. Your rent would go up by ৳4,000 every month.', bn: 'দুই সহকর্মী একটা ভালো ফ্ল্যাট শেয়ার করতে ডাকছেন। প্রতি মাসে ভাড়া বাড়বে ৳৪,০০০।' },
      choices: [
        { value: 'move', label: { en: 'Move, I earn now', bn: 'যাব, এখন তো আয় করি' }, meter: -10, note: { en: 'That is lifestyle inflation: ৳48,000 a year that could have built your future.', bn: 'এটাই লাইফস্টাইল ইনফ্লেশন: বছরে ৳৪৮,০০০, যা দিয়ে ভবিষ্যৎ গড়া যেত।' } },
        { value: 'stay', label: { en: 'Stay for now, move after the fund is full', bn: 'আপাতত থাকি, তহবিল পূরণ হলে ভাবব' }, meter: 6, note: { en: 'Your costs stay the same while your salary grows. That gap is your freedom.', bn: 'বেতন বাড়ছে, খরচ আগের মতো। এই ফাঁকটাই আপনার স্বাধীনতা।' } }
      ] }
  ];
  const bnpl = { id: 'bnpl', text: L({ en: 'An ad pops up: a new {p} phone, "only {m} a month for 12 months!" A fee, late charges and interest are in the small print.', bn: 'একটা বিজ্ঞাপন: নতুন {p}-এর ফোন, "মাত্র {m} মাসে, ১২ মাস!" ছোট অক্ষরে ফি, লেট চার্জ আর সুদের কথা লেখা।' }, { p: money(phone), m: money(inst) }),
    choices: [
      { value: 'take', label: { en: 'Buy now, pay later', bn: 'এখন কিনি, পরে দিই' }, meter: -20, note: L({ en: 'You will pay {t}, that is {x} more than the price, plus extra for any late month. It is interest-based debt.', bn: 'মোট দেবেন {t}, দামের চেয়ে {x} বেশি, আর কোনো মাস দেরি হলে আরও। এটা সুদভিত্তিক দেনা।' }, { t: money(inst * 12), x: money(inst * 12 - phone) }) },
      { value: 'skip', label: { en: 'Skip it, keep my phone', bn: 'বাদ দিই, পুরনো ফোনই চলুক' }, meter: 10, note: { en: 'You kept your freedom. If you truly need a phone, save for it and buy it outright.', bn: 'স্বাধীনতা ধরে রাখলেন। সত্যিই ফোন দরকার হলে জমিয়ে নগদে কিনুন।' } }
    ] };
  return R.shuffle([bnpl, ...R.shuffle(pool).slice(0, 2)]);
}

export default {
  id: 'first-salary',
  sources: ['family_dinar', 'upper_hand'],
  scholar: false,
  story: {
    en: 'Your first salary just landed. You share a room in a Dhaka mess, your parents could use some help, and your phone is full of offers. Plan every taka, then live the month.',
    bn: 'প্রথম বেতন এইমাত্র এল। ঢাকার একটা মেসে রুম শেয়ার করে থাকেন, বাবা-মায়ের কিছু সাহায্য দরকার, আর ফোনভর্তি অফারের মেসেজ। প্রতিটা টাকার পরিকল্পনা করুন, তারপর মাসটা কাটিয়ে দেখুন।'
  },
  play(root, api) {
    let S = R.int(25, 40) * 1000, phase = 'plan', events = [], answers = {}, gave = false, months = 0;
    const plan = { family: 0, living: 0, emergency: 0, giving: 0, learning: 0, wants: 0 };
    const used = () => Object.values(plan).reduce((a, b) => a + b, 0);

    const summary = area(() => {
      const left = S - used();
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Salary', bn: 'বেতন' }, value: money(S), tone: 'mint' },
          { label: { en: 'Left to plan', bn: 'পরিকল্পনা বাকি' }, value: money(left), tone: left ? 'amber' : 'sky' }
        ]),
        plan.living > 0 && plan.living < LIVING_MIN ? say(false, L({ en: 'Rent and food under {m} is hard in Dhaka, even in a mess.', bn: 'ঢাকায় মেসে থাকলেও {m}-এর কমে থাকা-খাওয়া কঠিন।' }, { m: money(LIVING_MIN) })) : null,
        left > 0 ? say(null, { en: 'Money with no plan usually ends up as wants. It will count as wants.', bn: 'পরিকল্পনাহীন টাকা সাধারণত শখেই খরচ হয়ে যায়। এটা শখের খাতেই ধরা হবে।' }) : say(true, { en: 'Every taka has a job. Ready to live the month?', bn: 'প্রতিটা টাকার কাজ ঠিক হয়েছে। মাসটা শুরু করবেন?' }));
    });

    const resolve = () => {
      const bal = { ...plan, wants: plan.wants + (S - used()) };
      let meter = 40, short = 0;
      const notes = [];
      const take = (amt, from) => { for (const k of from) { const x = Math.min(bal[k], amt); bal[k] -= x; amt -= x; if (!amt) break; } return amt; };
      for (const ev of events) {
        const ch = ev.choices.find((c) => c.value === answers[ev.id]);
        if (ch.cost) {
          const s = take(ch.cost, ch.from);
          if (s) { short += s; }
          else if (ev.id === 'family') { meter += 8; notes.push([true, { en: 'You helped at home on time. The first hadith below is about spending on family.', bn: 'সময়মতো বাসায় সাহায্য করলেন। পরিবারের জন্য খরচ নিয়ে নিচের প্রথম হাদিসটি দেখুন।' }]); }
          else if (ev.id === 'screen') notes.push([true, { en: 'The repair came out of savings, not a loan. That is what the fund is for.', bn: 'মেরামতের টাকা এল সঞ্চয় থেকে, ঋণ থেকে নয়। তহবিল তো এজন্যই।' }]);
        }
        if (ch.meter) meter += ch.meter;
        if (ch.note) notes.push([ch.meter > 0 ? true : ch.meter < 0 ? false : null, ch.note]);
      }
      if (short) { meter -= 12; notes.push([false, L({ en: 'You ran short by {s} and had to borrow from a friend.', bn: '{s} কম পড়ল, এক বন্ধুর কাছে ধার করতে হলো।' }, { s: money(short) })]); }
      const e = plan.emergency / S, w = (plan.wants + S - used()) / S;
      if (e >= 0.1) { meter += 15; notes.push([true, { en: 'At least 10% went to your emergency fund. Keep that up.', bn: 'অন্তত ১০% গেল জরুরি তহবিলে। এভাবেই চালিয়ে যান।' }]); }
      else if (e > 0) meter += 7;
      else { meter -= 8; notes.push([false, { en: 'No emergency fund yet. The next surprise will push you into debt.', bn: 'এখনো জরুরি তহবিল নেই। পরের হঠাৎ খরচটাই দেনায় ফেলবে।' }]); }
      if (plan.giving > 0) { meter += 10; notes.push([true, { en: 'You gave from your very first pay. Giving is part of the plan, not the leftovers.', bn: 'একেবারে প্রথম বেতন থেকেই দান করলেন। দান পরিকল্পনার অংশ, বেঁচে যাওয়া টাকা নয়।' }]); }
      if (plan.family > 0) meter += 10;
      if (plan.learning > 0) meter += 7;
      if (w <= 0.3) meter += 10;
      else if (w > 0.5) { meter -= 10; notes.push([false, L({ en: 'Wants took {p} of your pay. That habit grows with every raise.', bn: 'শখে গেল বেতনের {p}। প্রতিবার বেতন বাড়লে এই অভ্যাসও বাড়ে।' }, { p: pct(Math.round(w * 100)) })]); }
      if (plan.living < LIVING_MIN) { meter -= 10; notes.push([false, { en: 'Food money ran out around the 20th. Plan real costs first.', bn: '২০ তারিখের দিকেই খাবারের টাকা শেষ। আগে আসল খরচগুলো ধরুন।' }]); }
      return { bal, meter: Math.max(0, Math.min(100, meter)), notes };
    };

    const main = area(() => {
      if (phase === 'plan') {
        const sliders = BUCKETS.map((b) => {
          let w = null;
          const fmt = (v) => L({ en: '{v} ({p})', bn: '{v} ({p})' }, { v: money(v), p: pct(Math.round(v / S * 100)) });
          w = range({ label: b.label, min: 0, max: S, step: STEP, value: plan[b.k], fmt, onInput: (v) => {
            v = Math.round(v / STEP) * STEP;
            const cap = S - (used() - plan[b.k]);
            if (v > cap) v = cap;
            const inp = w.querySelector('input'); if (+inp.value !== v) inp.value = v;
            w.querySelector('.rv').textContent = t(fmt(v));
            plan[b.k] = v; summary.draw();
          } });
          return w;
        });
        return h('div', { class: 'stack' },
          h('p', { class: 'step' }, { en: '1. Give every taka a job', bn: '১. প্রতিটা টাকার কাজ ঠিক করুন' }),
          h('div', { class: 'grid2' }, h('div', { class: 'stack' }, sliders), summary),
          h('div', { class: 'row' },
            h('button', { type: 'button', class: 'btn primary', onClick: () => { events = makeEvents(); answers = {}; phase = 'month'; main.draw(); } }, { en: 'Live the month', bn: 'মাসটা কাটান' }),
            h('button', { type: 'button', class: 'btn', onClick: () => { for (const k in plan) plan[k] = 0; main.draw(); } }, { en: 'Clear', bn: 'মুছে দিন' })));
      }
      if (phase === 'month') {
        const open = events.filter((e) => !answers[e.id]);
        return h('div', { class: 'stack' },
          h('p', { class: 'step' }, L({ en: '2. The month happens: {n} things to decide', bn: '২. মাস চলছে: {n}টা সিদ্ধান্ত বাকি' }, { n: open.length })),
          events.map((ev) => h('div', { class: 'tile stack' },
            bubble(ev.text),
            pills({ cols: ev.choices.length, value: answers[ev.id] || null, options: ev.choices.map((c) => ({ value: c.value, label: c.label })), onChange: (v) => {
              answers[ev.id] = v;
              if (events.every((e) => answers[e.id])) { phase = 'result'; months++; main.draw(); if (!gave) { gave = true; api.done(); } }
              else main.draw();
            } }))));
      }
      const r = resolve();
      const word = r.meter >= 75 ? { en: 'Strong start', bn: 'দারুণ শুরু' } : r.meter >= 50 ? { en: 'On the way', bn: 'ঠিক পথে' } : { en: 'Shaky', bn: 'নড়বড়ে' };
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, L({ en: '3. Month {n} is done', bn: '৩. {n} নম্বর মাস শেষ' }, { n: months })),
        h('p', { class: 'muted' }, { en: 'What is left in each pot after the surprises of the month:', bn: 'মাসের হঠাৎ খরচগুলোর পরে কোন খাতে কত রইল:' }),
        h('div', { class: 'grid2' },
          h('div', { class: 'stack' }, BUCKETS.map((b) => {
            const start = b.k === 'wants' ? plan.wants + S - used() : plan[b.k];
            return bar({ label: b.label, value: L({ en: '{a} / {b}', bn: '{a} / {b}' }, { a: money(r.bal[b.k]), b: money(start) }), frac: start ? r.bal[b.k] / start : 0, tone: b.tone });
          })),
          h('div', { class: 'stack' },
            bar({ label: { en: 'Future you meter', bn: 'ভবিষ্যতের আপনি মিটার' }, value: L({ en: '{m} / 100 · {w}', bn: '{m} / ১০০ · {w}' }, { m: r.meter, w: word }), frac: r.meter / 100, tone: r.meter >= 75 ? 'mint' : r.meter >= 50 ? 'amber' : 'coral' }),
            bubble(r.meter >= 75 ? { en: 'Thank you. Because of this month, I have a cushion, no debt, and a habit of giving.', bn: 'ধন্যবাদ। এই মাসের জন্যই আমার হাতে সঞ্চয় আছে, দেনা নেই, আর দানের অভ্যাসও আছে।' }
              : r.meter >= 50 ? { en: 'Not bad. A little more to the emergency fund and I will sleep better.', bn: 'খারাপ না। জরুরি তহবিলে আরেকটু দিলে আমি নিশ্চিন্তে ঘুমাতে পারব।' }
                : { en: 'I am still paying for this month. Next time, plan needs and the fund first.', bn: 'এই মাসের ধাক্কা আমি এখনো টানছি। এরপর আগে প্রয়োজন আর তহবিলের কথা ভাবুন।' }, { en: 'Future you', bn: 'ভবিষ্যতের আপনি' }))),
        h('div', { class: 'stack' }, r.notes.map(([ok, n]) => say(ok, n))),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn primary', onClick: () => { phase = 'plan'; main.draw(); } }, { en: 'Plan next month', bn: 'পরের মাসের পরিকল্পনা' }),
          h('button', { type: 'button', class: 'btn', onClick: () => { S = R.int(25, 40) * 1000; for (const k in plan) plan[k] = 0; phase = 'plan'; main.draw(); } }, { en: 'Try a different salary', bn: 'অন্য বেতনে চেষ্টা করুন' })));
    });
    root.append(main);
  },
  learn: {
    en: '<p>A plan that gives every taka a job before the month starts is a <b>budget</b>. Start with the people who depend on you and with real needs like rent and food. Then pay your future self: put something, even 10%, into an <b>emergency fund</b>. Give a little from the very first salary, because <b>sadaqah</b> is part of the plan, not what is left over. The hadiths below are about spending on family and about starting with your dependents.</p><p>The quiet trap of a first job is <b>lifestyle inflation</b>: every raise turns into a bigger flat, a newer phone, more eating out. The loud trap is <b>buy now, pay later</b> with fees and interest. It feels small each month, but it is debt with riba, and the price only grows if you are late. If you want something, save for it and buy it outright.</p>',
    bn: '<p>মাস শুরুর আগেই প্রতিটা টাকার কাজ ঠিক করে দেওয়ার পরিকল্পনাকে বলে <b>বাজেট</b>। শুরু করুন যারা আপনার ওপর নির্ভর করেন তাদের দিয়ে, আর থাকা-খাওয়ার মতো আসল প্রয়োজন দিয়ে। তারপর ভবিষ্যতের নিজেকে দিন: <b>জরুরি তহবিলে</b> কিছু রাখুন, অন্তত ১০%। প্রথম বেতন থেকেই অল্প হলেও দান করুন, কারণ <b>সদকা</b> পরিকল্পনারই অংশ, বেঁচে যাওয়া টাকা নয়। নিচের হাদিসগুলো পরিবারের জন্য খরচ আর নির্ভরশীলদের দিয়ে শুরু করা নিয়ে।</p><p>প্রথম চাকরির নিঃশব্দ ফাঁদ হলো <b>লাইফস্টাইল ইনফ্লেশন</b>: প্রতিবার বেতন বাড়লেই বড় ফ্ল্যাট, নতুন ফোন, বেশি বাইরে খাওয়া। আর জোরালো ফাঁদ হলো ফি আর সুদওয়ালা <b>এখন কিনুন, পরে দিন</b> অফার। মাসে মাসে অল্প মনে হয়, কিন্তু এটা সুদের দেনা, আর দেরি করলে দাম শুধু বাড়েই। কিছু চাইলে জমিয়ে নগদে কিনুন।</p>'
  },
  checks: [
    (R) => {
      const who = R.person(); const S = R.int(25, 45) * 1000; const p = R.pick([5, 10, 15]); const ans = S * p / 100;
      return {
        type: 'number', prefix: '৳', kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{who}\'s first salary is {s}. {who} decides to put {p} into the emergency fund every month.', bn: '{who}-এর প্রথম বেতন {s}। {who} ঠিক করলেন প্রতি মাসে {p} রাখবেন জরুরি তহবিলে।' }, { who, s: money(S), p: pct(p) }),
        ask: { en: 'How much goes to the fund each month?', bn: 'প্রতি মাসে তহবিলে কত যাবে?' },
        answer: ans, tolerance: 1,
        why: L({ en: '{p} of {s} is {a}. Paying the fund first, on salary day, is what makes it happen.', bn: '{s}-এর {p} হলো {a}। বেতনের দিনেই আগে তহবিলে রাখলে তবেই এটা হয়।' }, { p: pct(p), s: money(S), a: money(ans) })
      };
    },
    (R) => {
      const price = R.int(20, 40) * 1000; const m = Math.round(price * R.pick([1.15, 1.2, 1.25]) / 12 / 100) * 100; const extra = m * 12 - price;
      return {
        type: 'number', prefix: '৳', kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A phone costs {p}. The "buy now, pay later" plan is {m} a month for 12 months.', bn: 'একটা ফোনের দাম {p}। "এখন কিনুন, পরে দিন" প্ল্যানে মাসে {m}, ১২ মাস।' }, { p: money(price), m: money(m) }),
        ask: { en: 'How much more than the price would you pay, in taka?', bn: 'দামের চেয়ে কত টাকা বেশি দিতে হবে?' },
        answer: extra, tolerance: 1,
        why: L({ en: '12 × {m} = {t}, so {x} extra, before any late charges. That extra on a debt is interest. Saving {s} a month for the same phone costs nothing extra.', bn: '১২ × {m} = {t}, মানে {x} বেশি, লেট চার্জ ছাড়াই। দেনার ওপর এই বাড়তিটাই সুদ। একই ফোনের জন্য মাসে {s} জমালে বাড়তি কিছুই লাগে না।' }, { m: money(m), t: money(m * 12), x: money(extra), s: money(Math.round(price / 12 / 100) * 100) })
      };
    },
    (R) => {
      const who = R.person(); const S = R.int(28, 40) * 1000;
      return {
        kind: { en: 'Which comes first?', bn: 'কোনটা আগে?' },
        story: L({ en: '{who} gets a {s} salary. On the same day: the mess rent is due, {who}\'s father needs medicine, a sale on sneakers ends tonight, and a friend wants to plan a trip.', bn: '{who} বেতন পেলেন {s}। একই দিনে: মেসের ভাড়া দিতে হবে, বাবার ওষুধ লাগবে, আজ রাতেই জুতার সেল শেষ, আর এক বন্ধু ট্যুরের প্ল্যান করতে চায়।' }, { who, s: money(S) }),
        ask: L({ en: 'What should {who} pay for first?', bn: '{who}-এর আগে কোনটার টাকা দেওয়া উচিত?' }, { who }),
        options: [
          { text: { en: 'Rent and the father\'s medicine', bn: 'ভাড়া আর বাবার ওষুধ' }, ok: true },
          { text: { en: 'The sneakers, since the sale ends tonight', bn: 'জুতা, কারণ সেল আজ রাতেই শেষ' } },
          { text: { en: 'The trip, since friends matter', bn: 'ট্যুর, কারণ বন্ধুত্ব জরুরি' } }
        ],
        why: { en: 'Needs and the people who depend on you come first. A sale that "ends tonight" is built to rush you. Wants can wait for what is left.', bn: 'আগে প্রয়োজন, আর যারা আপনার ওপর নির্ভরশীল তারা। "আজ রাতেই শেষ" সেল বানানোই হয় তাড়াহুড়ো করাতে। শখ অপেক্ষা করতে পারে বাকি টাকার জন্য।' }
      };
    },
    (R) => {
      const who = R.person(); const raise = R.int(3, 8) * 1000;
      return {
        kind: { en: 'Which is the better choice?', bn: 'কোনটা ভালো সিদ্ধান্ত?' },
        story: L({ en: 'After a year, {who} gets a raise of {r} a month.', bn: 'এক বছর পর {who}-এর বেতন মাসে {r} বাড়ল।' }, { who, r: money(raise) }),
        ask: L({ en: 'What is the wisest use of the raise?', bn: 'বাড়তি টাকার সবচেয়ে বুদ্ধিমান ব্যবহার কোনটা?' }, { who }),
        options: [
          { text: { en: 'Send most of it to savings, family and giving, and enjoy a small part', bn: 'বেশিরভাগ সঞ্চয়, পরিবার আর দানে, ছোট একটা অংশ উপভোগে' }, ok: true },
          { text: { en: 'Move to a bigger flat that uses all of it', bn: 'পুরোটা দিয়ে বড় ফ্ল্যাটে ওঠা' } },
          { text: { en: 'Take a phone on monthly instalments with interest', bn: 'সুদসহ মাসিক কিস্তিতে ফোন নেওয়া' } }
        ],
        why: { en: 'If your costs rise as fast as your pay, you never get ahead. That is lifestyle inflation. Keeping most of a raise for the future is how freedom grows.', bn: 'বেতনের সাথে সাথে খরচও সমান তালে বাড়লে কখনো এগোনো যায় না। এটাই লাইফস্টাইল ইনফ্লেশন। বাড়তি বেতনের বেশিরভাগ ভবিষ্যতের জন্য রাখলেই স্বাধীনতা বাড়ে।' }
      };
    },
    (R) => {
      const who = R.person(); const S = 30000;
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{who}\'s plan for a {s} salary: family {f}, rent and food {l}, wants {w}, emergency fund {e}.', bn: '{s} বেতনে {who}-এর পরিকল্পনা: পরিবার {f}, থাকা-খাওয়া {l}, শখ {w}, জরুরি তহবিল {e}।' }, { who, s: money(S), f: money(5000), l: money(10000), w: money(15000), e: money(0) }),
        ask: { en: 'What is the biggest problem?', bn: 'সবচেয়ে বড় সমস্যা কোনটা?' },
        options: [
          { text: { en: 'Half the pay goes to wants, and nothing to the emergency fund or giving', bn: 'বেতনের অর্ধেক শখে, অথচ জরুরি তহবিল আর দানে কিছুই নেই' }, ok: true },
          { text: { en: 'Sending ৳5,000 to family is too much', bn: 'পরিবারকে ৳৫,০০০ পাঠানো বেশি হয়ে যাচ্ছে' } },
          { text: { en: '৳10,000 for rent and food is too much for Dhaka', bn: 'ঢাকায় থাকা-খাওয়ায় ৳১০,০০০ অনেক বেশি' } }
        ],
        why: { en: 'Family and living costs here are reasonable. Moving some of the wants into an emergency fund and a little giving makes the plan strong.', bn: 'পরিবার আর থাকা-খাওয়ার খরচ এখানে যুক্তিসংগত। শখের কিছু অংশ জরুরি তহবিল আর অল্প দানে সরালেই পরিকল্পনাটা মজবুত হয়।' }
      };
    },
    (R) => {
      const who = R.person(); const cost = R.int(3, 6) * 1000;
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{who} spends the whole salary every month and keeps no emergency fund. Mid-month, the laptop charger and a tooth both need fixing: {c}.', bn: '{who} প্রতি মাসে পুরো বেতনই খরচ করে ফেলেন, কোনো জরুরি তহবিল নেই। মাসের মাঝে ল্যাপটপের চার্জার আর দাঁতের চিকিৎসায় একসাথে লাগবে {c}।' }, { who, c: money(cost) }),
        ask: { en: 'What is most likely to happen?', bn: 'সবচেয়ে সম্ভাব্য কী ঘটবে?' },
        options: [
          { text: { en: 'Borrowing, or skipping something important like food money', bn: 'ধার করতে হবে, বা খাবারের টাকার মতো জরুরি কিছু বাদ দিতে হবে' }, ok: true },
          { text: { en: 'Nothing, since the next salary is coming', bn: 'কিছুই না, পরের বেতন তো আসছেই' } },
          { text: { en: 'The shop will fix it for free', bn: 'দোকান বিনা পয়সায় ঠিক করে দেবে' } }
        ],
        why: { en: 'Surprises come every month for most people. A small emergency fund turns them from a crisis into a normal bill.', bn: 'বেশিরভাগ মানুষের জীবনে প্রায় প্রতি মাসেই হঠাৎ খরচ আসে। ছোট একটা জরুরি তহবিল সেটাকে বিপদ থেকে সাধারণ একটা বিলে পরিণত করে।' }
      };
    },
    (R) => {
      const who = R.person(); const S = R.int(25, 40) * 1000; const g = R.pick([1, 2, 2.5, 5]); const ans = Math.round(S * g / 100);
      return {
        type: 'number', prefix: '৳', kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{who} wants giving to be part of the plan from the first salary of {s}, and sets aside {p} for sadaqah.', bn: '{who} চান প্রথম বেতন {s} থেকেই দান পরিকল্পনার অংশ হোক, তাই সদকার জন্য রাখলেন {p}।' }, { who, s: money(S), p: pct(g) }),
        ask: { en: 'How much is that, in taka?', bn: 'টাকায় কত?' },
        answer: ans, tolerance: 1,
        why: L({ en: '{p} of {s} is {a}. A small, regular amount you never skip beats a big gift you keep postponing.', bn: '{s}-এর {p} হলো {a}। বড় দানের জন্য অপেক্ষা করে পিছিয়ে দেওয়ার চেয়ে নিয়মিত ছোট দান ভালো, যা কখনো বাদ পড়ে না।' }, { p: pct(g), s: money(S), a: money(ans) })
      };
    }
  ]
};
