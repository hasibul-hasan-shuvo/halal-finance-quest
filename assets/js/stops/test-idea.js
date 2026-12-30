import { h, area, pills, bar, stats, say, bubble } from '../core/ui.js';
import { L, R, money, num, pct } from '../core/lib.js';

const IDEAS = {
  tiffin: { name: { en: 'Home-style tiffin for mess students', bn: 'মেসের শিক্ষার্থীদের জন্য ঘরোয়া টিফিন' }, adv: 50, trial: 90 },
  tea: { name: { en: 'Tea delivered to offices', bn: 'অফিসে চা পৌঁছে দেওয়া' }, adv: 100, trial: 15 },
  baki: { name: { en: 'A simple baki record book for shops', bn: 'দোকানের জন্য সহজ বাকির খাতা' }, adv: 100, trial: 0 },
  batch: { name: { en: 'A coaching batch close to home', bn: 'বাসার কাছে কোচিং ব্যাচ' }, adv: 300, trial: 100 },
  ready: { name: { en: '"Your order is ready" texts for tailors', bn: 'দর্জিদের জন্য "অর্ডার তৈরি" মেসেজ' }, adv: 100, trial: 0 },
  pickup: { name: { en: 'A shared morning ride to offices', bn: 'সকালে অফিসে যাওয়ার শেয়ার্ড গাড়ি' }, adv: 500, trial: 80 },
  refill: { name: { en: 'Medicine refill reminders and delivery', bn: 'ওষুধ কেনার রিমাইন্ডার আর ডেলিভারি' }, adv: 50, trial: 30 },
  delivery: { name: { en: 'Shared grocery delivery for small shops', bn: 'ছোট দোকানগুলোর জন্য যৌথ বাজার-ডেলিভারি' }, adv: 50, trial: 30 }
};

const MOVES = [
  { id: 'talk', cheap: true, cost: 200, days: 2, ev: 20, name: { en: 'Talk to 10 possible customers', bn: '১০ জন সম্ভাব্য ক্রেতার সাথে কথা বলুন' }, note: { en: 'Tea and snacks for them', bn: 'তাদের চা-নাশতা' } },
  { id: 'page', cheap: true, cost: 500, days: 2, ev: 10, name: { en: 'Open a simple Facebook page', bn: 'সাধারণ একটা ফেসবুক পেজ খুলুন' }, note: { en: 'A small boost for 3 posts', bn: '৩টা পোস্টে অল্প বুস্ট' } },
  { id: 'samples', cheap: true, cost: 800, days: 2, ev: 15, name: { en: 'Give 10 people a free sample', bn: '১০ জনকে ফ্রি স্যাম্পল দিন' }, note: { en: 'Making a small batch', bn: 'অল্প কিছু বানানোর খরচ' } },
  { id: 'preorder', cheap: true, cost: 300, days: 3, ev: 35, name: { en: 'Take pre-orders with a small advance', bn: 'অল্প অগ্রিম নিয়ে প্রি-অর্ডার নিন' }, note: { en: 'Photos and a simple order form', bn: 'ছবি আর একটা সহজ অর্ডার ফর্ম' } },
  { id: 'stall', cheap: true, cost: 1200, days: 1, ev: 25, name: { en: 'Run a one-day trial stall', bn: 'এক দিনের ট্রায়াল স্টল চালান' }, note: { en: 'Table, stock and a banner', bn: 'টেবিল, মালপত্র আর একটা ব্যানার' } },
  { id: 'flyers', cost: 2500, days: 2, ev: 5, name: { en: 'Print 1,000 flyers', bn: '১,০০০ লিফলেট ছাপান' }, note: { en: 'Printing and handing out', bn: 'ছাপা আর বিলি' } },
  { id: 'shop', cost: 4500, days: 4, ev: 0, name: { en: 'Rent a shop now', bn: 'এখনই দোকান ভাড়া নিন' }, note: { en: 'First month\'s advance', bn: 'প্রথম মাসের অগ্রিম' } },
  { id: 'app', cost: 4000, days: 5, ev: 0, name: { en: 'Pay a developer to build an app first', bn: 'আগে টাকা দিয়ে একটা অ্যাপ বানান' }, note: { en: 'Deposit to a developer', bn: 'ডেভেলপারকে অগ্রিম' } }
];

const BUDGET = 5000, DAYS = 14;
const binom = (n, p) => { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; };

const FUNDS = [
  { value: 'self', label: { en: 'Start small with your own savings and takings', bn: 'নিজের সঞ্চয় আর আয় দিয়ে ছোট করে শুরু' } },
  { value: 'musharaka', label: { en: 'A friend invests too, sharing profit and loss (musharaka)', bn: 'বন্ধুও টাকা দেবেন, লাভ-ক্ষতি ভাগ (মুশারাকা)' } },
  { value: 'mudaraba', label: { en: 'An uncle funds it, you run it, profit shared by ratio (mudaraba)', bn: 'চাচা টাকা দেবেন, আপনি চালাবেন, লাভ অনুপাতে ভাগ (মুদারাবা)' } },
  { value: 'qard', label: { en: 'Borrow from family, repay with nothing extra (qard hasan)', bn: 'পরিবার থেকে ধার, বাড়তি ছাড়া শোধ (কর্জে হাসানা)' } },
  { value: 'interest', label: { en: 'A lender offers ৳20,000 at 3% a month', bn: 'এক মহাজন ৳২০,০০০ দিতে চান, মাসে ৩% সুদে' } }
];

export default {
  id: 'test-idea',
  sources: ['tie_camel'],
  scholar: true,
  story: {
    en: 'You have an idea, ৳5,000 saved and two weeks before classes get busy again. Spend it to find out if people will really pay, before you spend big.',
    bn: 'হাতে একটা আইডিয়া, জমানো ৳৫,০০০, আর ক্লাসের চাপ শুরুর আগে দুই সপ্তাহ। বড় খরচের আগে এই টাকায় যাচাই করে নিন, মানুষ সত্যিই টাকা দেবে কি না।'
  },
  play(root, api) {
    let stored = null;
    try { stored = localStorage.getItem('hfq:city-idea'); } catch (e) { /* private mode */ }
    const keys = ['tiffin', 'tea', 'baki', 'batch'];
    if (stored && IDEAS[stored] && !keys.includes(stored)) keys.unshift(stored);
    let idea = stored && IDEAS[stored] ? stored : 'tiffin';
    let S, gave = false;
    const reset = () => {
      S = { cash: BUDGET, days: DAYS, used: new Set(), log: [], ev: 0, held: 0, takings: 0, orders: null, buys: null, d: R.int(15, 65) / 100, over: false, fund: null };
    };
    reset();

    const pickIdea = area(() => S.used.size
      ? h('p', null, h('b', null, { en: 'Testing: ', bn: 'যাচাই চলছে: ' }), IDEAS[idea].name)
      : h('div', { class: 'stack' },
        stored && IDEAS[stored] ? say(null, { en: 'Your pick from the street is selected. You can change it.', bn: 'রাস্তা থেকে বাছা আইডিয়াটাই নেওয়া আছে। চাইলে বদলাতে পারেন।' }) : null,
        pills({ cols: 2, value: idea, options: keys.map((k) => ({ value: k, label: IDEAS[k].name })), onChange: (v) => { idea = v; } })));

    function run(m) {
      const I = IDEAS[idea], d = S.d;
      S.cash -= m.cost; S.days -= m.days; S.used.add(m.id); S.ev = Math.min(100, S.ev + m.ev);
      let out, ok = null;
      if (m.id === 'talk') {
        const n = binom(10, Math.min(0.95, d + 0.25)), y = binom(n, Math.min(0.95, d + 0.3));
        out = L({ en: '{n} of 10 said they have this problem. {y} said they would pay. Saying is not paying, but now you know who to ask next.', bn: '১০ জনের {n} জন বললেন সমস্যাটা তাদের আছে। {y} জন বললেন টাকা দেবেন। মুখে বলা আর টাকা দেওয়া এক নয়, তবে এখন জানেন এরপর কাকে ধরতে হবে।' }, { n, y });
        ok = n >= 5;
      } else if (m.id === 'page') {
        const q = Math.max(0, Math.round(d * 30) + R.int(-4, 4)), likes = q * R.int(3, 6) + R.int(5, 20);
        out = L({ en: '{l} likes and {q} messages asking the price. Likes are cheap. A question about price means much more.', bn: '{l}টা লাইক আর {q}টা মেসেজে দাম জানতে চাওয়া। লাইক সস্তা। দাম জানতে চাওয়ার মূল্য অনেক বেশি।' }, { l: likes, q });
        ok = q >= 8;
      } else if (m.id === 'samples') {
        const y = binom(10, Math.min(0.9, d + 0.2));
        out = L({ en: '{y} of 10 who tried it liked it. The others told you what to fix: price, timing or taste.', bn: 'যে ১০ জন চেখে দেখলেন, তাদের {y} জনের ভালো লেগেছে। বাকিরা বলে দিলেন কী ঠিক করতে হবে: দাম, সময় বা স্বাদ।' }, { y });
        ok = y >= 6;
      } else if (m.id === 'preorder') {
        const o = binom(15, d); S.orders = o; S.held += o * I.adv;
        out = L({ en: '{o} of 15 people paid a {a} advance. You hold {t}. It is theirs until you deliver, and you return it if you can\'t.', bn: '১৫ জনের {o} জন {a} করে অগ্রিম দিলেন। আপনার কাছে জমা {t}। পণ্য পৌঁছানো পর্যন্ত টাকাটা তাদের, দিতে না পারলে ফেরত দেবেন।' }, { o, a: money(I.adv), t: money(o * I.adv) });
        ok = o >= 5;
      } else if (m.id === 'stall') {
        const b = binom(30, d); S.buys = b; const r = b * I.trial; S.cash += r; S.takings += r;
        out = I.trial
          ? L({ en: '{b} of 30 people who stopped by bought a trial. Takings: {r}, back into your cash.', bn: 'যে ৩০ জন থামলেন, তাদের {b} জন ট্রায়াল কিনলেন। বিক্রি {r}, ফিরে এলো আপনার হাতে।' }, { b, r: money(r) })
          : L({ en: '{b} of 30 people signed up after your free demo.', bn: 'ফ্রি ডেমো দেখে ৩০ জনের {b} জন নাম লেখালেন।' }, { b });
        ok = b >= 12;
      } else if (m.id === 'flyers') {
        const c = binom(1000, d * 0.004);
        out = L({ en: '{c} calls from 1,000 flyers. Most flyers end up wrapping jhalmuri.', bn: '১,০০০ লিফলেটে ফোন এলো {c}টা। বেশিরভাগ লিফলেট শেষে ঝালমুড়ির ঠোঙা হয়।' }, { c });
        ok = false;
      } else if (m.id === 'shop') {
        out = { en: 'You have the keys to a shop for a month. Nobody has bought anything, and you still don\'t know if they will.', bn: 'এক মাসের জন্য দোকানের চাবি হাতে। কেউ কিছু কেনেননি, আর কিনবেন কি না, এখনো জানেন না।' };
        ok = false;
      } else {
        out = { en: 'The developer says the app is "almost ready". Nobody has used it yet, so you have learned nothing about customers.', bn: 'ডেভেলপার বলছেন অ্যাপ "প্রায় তৈরি"। এখনো কেউ ব্যবহার করেননি, তাই ক্রেতাদের ব্যাপারে কিছুই জানা হলো না।' };
        ok = false;
      }
      S.log.push({ m, out, ok });
      const left = MOVES.filter((x) => !S.used.has(x.id) && x.cost <= S.cash && x.days <= S.days);
      if (!left.length) end();
      pickIdea.draw(); board.draw();
    }
    function end() {
      S.over = true;
      if (!gave) { gave = true; api.done(); }
    }

    const board = area(() => {
      const top = h('div', { class: 'stack' },
        bar({ label: { en: 'Cash', bn: 'হাতে টাকা' }, value: money(S.cash), frac: S.cash / BUDGET, tone: S.cash < 1000 ? 'coral' : 'mint' }),
        bar({ label: { en: 'Days left', bn: 'বাকি দিন' }, value: L({ en: '{d} of 14', bn: '১৪-র {d}' }, { d: S.days }), frac: S.days / DAYS, tone: 'sky' }),
        bar({ label: { en: 'What you know about customers', bn: 'ক্রেতাদের সম্পর্কে যা জানলেন' }, value: pct(S.ev), frac: S.ev / 100, tone: 'violet' }));
      const log = S.log.map((x) => h('div', { class: 'tile stack' }, h('b', null, x.m.name), say(x.ok, x.out)));
      if (!S.over) {
        const btns = h('div', { class: 'grid2' }, MOVES.map((m) => {
          const used = S.used.has(m.id), broke = m.cost > S.cash, late = m.days > S.days;
          return h('button', { type: 'button', class: 'tile stack', disabled: used || broke || late, onClick: () => run(m) },
            h('b', null, m.name),
            h('span', { class: 'm' }, L({ en: '{c} · {d} days', bn: '{c} · {d} দিন' }, { c: money(m.cost), d: m.days })),
            h('span', { class: 'muted' }, used ? { en: 'Done', bn: 'করা হয়েছে' } : broke ? { en: 'Not enough cash', bn: 'টাকা যথেষ্ট নেই' } : late ? { en: 'Not enough days', bn: 'সময় যথেষ্ট নেই' } : m.note));
        }));
        return h('div', { class: 'stack' }, top, btns, log,
          h('button', { type: 'button', class: 'btn primary', onClick: () => { end(); board.draw(); } }, { en: 'End the two weeks', bn: 'দুই সপ্তাহ শেষ করুন' }));
      }
      return h('div', { class: 'stack' }, top, log, report());
    });

    function report() {
      const spentLearn = S.log.filter((x) => x.m.cheap).reduce((a, x) => a + x.m.cost, 0);
      const wasted = S.log.filter((x) => !x.m.cheap).reduce((a, x) => a + x.m.cost, 0);
      const strong = (S.orders != null && S.orders >= 5) || (S.buys != null && S.buys >= 12);
      const verdict = strong
        ? say(true, { en: 'Strong signal: real people paid or signed up. Next step is a small, steady start, and maybe a partner.', bn: 'জোরালো সংকেত: সত্যিকারের মানুষ টাকা দিয়েছেন বা নাম লিখিয়েছেন। এবার ছোট আর স্থির শুরু, দরকার হলে একজন অংশীদার।' })
        : S.ev >= 40
          ? say(null, { en: 'Weak signal: not many would pay. That is a win too. You found out cheaply. Change the offer, the price or the customer, and test again.', bn: 'দুর্বল সংকেত: বেশি মানুষ টাকা দিতে রাজি নন। এটাও একটা জয়, কারণ কম খরচে জেনে গেলেন। অফার, দাম বা ক্রেতা বদলে আবার যাচাই করুন।' })
          : say(false, { en: 'You still don\'t know if people will pay. Most of the time and money went into things that teach nothing about customers.', bn: 'মানুষ টাকা দেবে কি না, এখনো অজানা। বেশিরভাগ সময় আর টাকা গেছে এমন কাজে, যা থেকে ক্রেতার ব্যাপারে কিছুই শেখা যায় না।' });
      const truth = Math.round(S.d * 10);
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Cash left', bn: 'হাতে বাকি' }, value: money(S.cash), tone: S.cash >= 2500 ? 'mint' : 'amber' },
          { label: { en: 'Spent on learning', bn: 'শেখার পেছনে খরচ' }, value: money(spentLearn), tone: 'sky' },
          { label: { en: 'Spent before knowing', bn: 'না জেনেই খরচ' }, value: money(wasted), tone: wasted ? 'coral' : 'mint' }
        ]),
        S.held ? say(null, L({ en: 'You also hold {h} in advances. That is not profit. It belongs to your customers until you deliver.', bn: 'অগ্রিম হিসেবে আরও {h} আপনার কাছে আছে। এটা লাভ নয়। পণ্য না পৌঁছানো পর্যন্ত টাকাটা ক্রেতাদের।' }, { h: money(S.held) })) : null,
        verdict,
        h('p', { class: 'muted' }, L({ en: 'The hidden truth in this round: about {t} in 10 of your target customers would really buy. Cheap tests get you close to that number. Shops and apps don\'t.', bn: 'এই রাউন্ডের লুকানো সত্য: আপনার লক্ষ্য ক্রেতাদের প্রতি ১০ জনে মোটামুটি {t} জন সত্যিই কিনতেন। কম খরচের যাচাই আপনাকে এই সংখ্যার কাছে নিয়ে যায়। দোকান ভাড়া বা অ্যাপ নয়।' }, { t: truth })),
        h('p', { class: 'step' }, { en: 'Now you need more money to grow. How will you raise it?', bn: 'বড় হতে এবার আরও টাকা লাগবে। কীভাবে জোগাড় করবেন?' }),
        pills({ cols: 1, value: S.fund, options: FUNDS, onChange: (v) => { S.fund = v; fund.draw(); } }),
        fund.draw(),
        h('button', { type: 'button', class: 'btn', onClick: () => { reset(); pickIdea.draw(); board.draw(); } }, { en: 'Try another two weeks', bn: 'আরেকবার দুই সপ্তাহ চালান' }));
    }

    const fund = area(() => {
      const strong = (S.orders != null && S.orders >= 5) || (S.buys != null && S.buys >= 12);
      switch (S.fund) {
        case 'self': return say(true, { en: 'Safest start. Grow from what customers pay you, one step at a time.', bn: 'সবচেয়ে নিরাপদ শুরু। ক্রেতারা যা দেন, তা দিয়ে ধাপে ধাপে বাড়ুন।' });
        case 'musharaka': return strong
          ? say(true, { en: 'Your proof convinced your friend. Write down who puts in what and the profit ratio. A loss is shared by how much money each of you put in.', bn: 'আপনার প্রমাণ দেখে বন্ধু রাজি। কে কত দিলেন আর লাভের অনুপাত কত, লিখে রাখুন। লোকসান হলে যার যত টাকা, সেই অনুপাতে ভাগ হবে।' })
          : say(null, { en: 'A halal way, but a careful partner wants proof first. Pre-orders and real sales are what convince them.', bn: 'হালাল পথ, তবে সতর্ক অংশীদার আগে প্রমাণ চাইবেন। প্রি-অর্ডার আর সত্যিকারের বিক্রিই তাদের রাজি করায়।' });
        case 'mudaraba': return strong
          ? say(true, { en: 'Your proof convinced your uncle. Write down the profit ratio. If there is a loss without carelessness, the money loss is his and you lose your work.', bn: 'আপনার প্রমাণ দেখে চাচা রাজি। লাভের অনুপাত লিখে রাখুন। অবহেলা ছাড়া লোকসান হলে টাকার ক্ষতি তার, আর আপনি হারাবেন আপনার শ্রম।' })
          : say(null, { en: 'A halal way, but your uncle wants to see proof first. Pre-orders and real sales are what convince an investor.', bn: 'হালাল পথ, তবে চাচা আগে প্রমাণ দেখতে চান। প্রি-অর্ডার আর সত্যিকারের বিক্রিই বিনিয়োগকারীকে রাজি করায়।' });
        case 'qard': return say(true, { en: 'Halal, and kind of them. But it is still a debt. Write it down, set a date, and borrow only what you could repay even if the idea fails.', bn: 'হালাল, আর তাদের পক্ষ থেকে দয়াও। তবু এটা ঋণ। লিখে রাখুন, তারিখ ঠিক করুন, আর এতটুকুই নিন, যা আইডিয়া ব্যর্থ হলেও শোধ করতে পারবেন।' });
        case 'interest': return say(false, { en: 'Paying extra for a loan is riba, and that door is closed. The ৳600 a month would also be due in a bad month, when you can least pay.', bn: 'ঋণের ওপর বাড়তি দেওয়া মানেই সুদ, এই দরজা বন্ধ। তা ছাড়া মাসে ৳৬০০ খারাপ মাসেও দিতে হতো, ঠিক যখন দেওয়ার সামর্থ্য সবচেয়ে কম।' });
        default: return null;
      }
    });

    root.append(
      bubble({ en: 'Every taka you spend before a customer pays is a guess. Make your guesses small.', bn: 'কোনো ক্রেতা টাকা দেওয়ার আগে যত টাকা খরচ করবেন, সবই আন্দাজ। আন্দাজগুলো ছোট রাখুন।' }, { en: 'Coach', bn: 'কোচ' }),
      h('p', { class: 'step' }, { en: '1. Pick the idea to test', bn: '১. কোন আইডিয়া যাচাই করবেন, বেছে নিন' }),
      pickIdea,
      h('p', { class: 'step' }, { en: '2. Spend your ৳5,000 and 14 days. Each move can be used once.', bn: '২. ৳৫,০০০ আর ১৪ দিন খরচ করুন। প্রতিটা কাজ একবারই করা যাবে।' }),
      board
    );
  },
  learn: {
    en: '<p>Before spending big, <b>validate</b> the idea: find cheap ways to learn if people will really pay. Talk to possible customers, give samples, run a one-day stall, or take <b>pre-orders</b> with a small advance. A smallest version that real people can use and pay for is called a <b>minimum viable product</b>. Renting a shop, printing a mountain of flyers or building an app first spends your money before you know anything. Plan and test, then trust Allah. The hadith below is about this.</p><p>When you need more money, raise it the halal way: your own savings and takings, a partner who shares profit and loss (<b>musharaka</b>), an investor who funds while you run it (<b>mudaraba</b>), or a <b>qard hasan</b> from family that you repay with nothing extra. Never an interest loan. An advance taken for something you will make or deliver must have a clear item, price and date, and you give it back if you cannot deliver. Scholars set detailed conditions for advance sales (salam and istisna), so ask one for a real deal.</p>',
    bn: '<p>বড় খরচের আগে আইডিয়াটা <b>যাচাই</b> করুন, মানে কম খরচে জেনে নিন মানুষ সত্যিই টাকা দেবে কি না। সম্ভাব্য ক্রেতাদের সাথে কথা বলুন, স্যাম্পল দিন, এক দিনের স্টল দিন, কিংবা অল্প অগ্রিম নিয়ে <b>প্রি-অর্ডার</b> নিন। আসল মানুষ ব্যবহার করে টাকা দিতে পারেন, পণ্যের এমন সবচেয়ে ছোট রূপকে বলে <b>মিনিমাম ভায়াবল প্রোডাক্ট</b>। আগেই দোকান ভাড়া, পাহাড়সমান লিফলেট বা অ্যাপ বানানো মানে কিছু জানার আগেই টাকা শেষ। আগে পরিকল্পনা আর যাচাই, তারপর আল্লাহর ওপর ভরসা। নিচের হাদিসটি এ নিয়েই।</p><p>আরও টাকা লাগলে হালাল পথে জোগাড় করুন: নিজের সঞ্চয় আর আয়, লাভ-ক্ষতি ভাগ করা অংশীদার (<b>মুশারাকা</b>), যিনি টাকা দেবেন আর আপনি চালাবেন এমন বিনিয়োগকারী (<b>মুদারাবা</b>), কিংবা পরিবারের কাছ থেকে <b>কর্জে হাসানা</b>, যা বাড়তি ছাড়া শোধ করবেন। সুদের ঋণ কখনো নয়। যা বানিয়ে বা এনে দেবেন, তার জন্য অগ্রিম নিলে পণ্য, দাম আর তারিখ পরিষ্কার থাকতে হবে, আর দিতে না পারলে টাকা ফেরত দেবেন। অগ্রিম বিক্রির (সালাম ও ইস্তিসনা) বিস্তারিত শর্ত আলেমরা ঠিক করে দিয়েছেন, তাই বাস্তব চুক্তির আগে একজন আলেমকে জিজ্ঞেস করুন।</p>'
  },
  checks: [
    (R) => {
      const a = R.person(); const b = R.int(3, 8) * 1000;
      return {
        kind: { en: 'Which test first?', bn: 'আগে কোন যাচাই?' },
        story: L({ en: '{a} wants to sell homemade pitha to office workers and has {b} to start.', bn: '{a} অফিসকর্মীদের কাছে ঘরে বানানো পিঠা বিক্রি করতে চান, শুরু করার জন্য আছে {b}।' }, { a, b: money(b) }),
        ask: { en: 'What is the smartest first move?', bn: 'প্রথমে সবচেয়ে বুদ্ধিমানের কাজ কোনটা?' },
        options: [
          { text: { en: 'Take orders from 2 offices for Thursday, with a small advance', bn: 'দুটো অফিস থেকে বৃহস্পতিবারের অর্ডার নেওয়া, অল্প অগ্রিমসহ' }, ok: true },
          { text: { en: 'Rent a small shop near the offices', bn: 'অফিসগুলোর কাছে ছোট একটা দোকান ভাড়া নেওয়া' } },
          { text: { en: 'Buy a big oven and enough flour for a month', bn: 'বড় একটা ওভেন আর এক মাসের ময়দা কেনা' } },
          { text: { en: 'Pay someone to design a logo and packaging', bn: 'টাকা দিয়ে লোগো আর প্যাকেট ডিজাইন করানো' } }
        ],
        why: { en: 'Orders with a small advance show real demand for almost no cost. The shop, oven and logo can come after people have paid.', bn: 'অল্প অগ্রিমসহ অর্ডার প্রায় বিনা খরচে আসল চাহিদা দেখায়। দোকান, ওভেন আর লোগো আসবে মানুষ টাকা দেওয়ার পর।' }
      };
    },
    (R) => {
      const b = R.pick([4000, 5000, 6000]); const t = R.pick([100, 200, 300]); const p = R.pick([400, 500, 600]); const s = R.pick([1000, 1200, 1500]); const r = R.int(4, 12) * 100;
      const left = b - t - p - s + r;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'You start with {b}. You spend {t} on tea while talking to customers, {p} on a Facebook boost and {s} on a one-day stall. The stall brings in {r}.', bn: 'শুরুতে আছে {b}। ক্রেতাদের সাথে কথার ফাঁকে চায়ে খরচ {t}, ফেসবুক বুস্টে {p}, আর এক দিনের স্টলে {s}। স্টল থেকে বিক্রি হলো {r}।' }, { b: money(b), t: money(t), p: money(p), s: money(s), r: money(r) }),
        ask: { en: 'How much cash do you have now, in taka?', bn: 'এখন হাতে কত টাকা আছে?' },
        answer: left, tolerance: 0,
        why: L({ en: '{b} − {t} − {p} − {s} + {r} = {l}. Three tests and you still have most of your money.', bn: '{b} − {t} − {p} − {s} + {r} = {l}। তিনটা যাচাইয়ের পরও টাকার বেশিরভাগ হাতেই আছে।' }, { b: money(b), t: money(t), p: money(p), s: money(s), r: money(r), l: money(left) })
      };
    },
    (R) => {
      const a = R.person(); const n = R.int(10, 25); const need = R.int(2, 5) * 10000;
      return {
        kind: { en: 'Halal money?', bn: 'হালাল টাকা?' },
        story: L({ en: '{a} has {n} paid pre-orders for a tiffin service and needs {m} for pots, a stove and boxes.', bn: '{a}-এর টিফিন সার্ভিসে {n}টা অগ্রিম অর্ডার এসেছে, আর হাঁড়ি, চুলা আর বাক্সের জন্য লাগবে {m}।' }, { a, n, m: money(need) }),
        ask: { en: 'Which way of raising the money fits halal rules?', bn: 'কোন উপায়ে টাকা তোলা হালাল নিয়মের সাথে মেলে?' },
        options: [
          { text: { en: 'A friend invests and shares in the profit and the loss', bn: 'এক বন্ধু টাকা দেবেন, লাভ আর লোকসান দুটোরই ভাগ নেবেন' }, ok: true },
          { text: { en: 'A loan at 12% a year from a lender', bn: 'এক মহাজনের কাছ থেকে বছরে ১২% সুদে ঋণ' } },
          { text: { en: 'A friend lends it for ৳500 extra each month until repaid', bn: 'শোধ না হওয়া পর্যন্ত মাসে ৳৫০০ বাড়তি দেওয়ার শর্তে বন্ধুর ধার' } },
          { text: { en: 'Use a card and pay the interest later', bn: 'কার্ডে কেনা, সুদ পরে দেওয়া' } }
        ],
        why: { en: 'Sharing profit and loss is musharaka. Any fixed extra on a loan, even from a friend, is riba.', bn: 'লাভ-ক্ষতি ভাগ করে নেওয়া হলো মুশারাকা। ঋণের ওপর যেকোনো নির্দিষ্ট বাড়তি, বন্ধুর কাছ থেকে হলেও, সুদ।' }
      };
    },
    (R) => {
      const a = R.person(); const likes = R.int(150, 600, 10);
      return {
        kind: { en: 'What does it tell you?', bn: 'এ থেকে কী বোঝা গেল?' },
        story: L({ en: '{a}\'s new page for handmade bags got {l} likes in a week. When {a} asked for a ৳200 advance, nobody paid.', bn: 'হাতে বানানো ব্যাগের জন্য {a}-এর নতুন পেজে এক সপ্তাহে {l}টা লাইক। কিন্তু ৳২০০ অগ্রিম চাইতেই কেউ দিলেন না।' }, { a, l: likes }),
        ask: { en: 'What is the honest reading?', bn: 'সৎভাবে দেখলে এর মানে কী?' },
        options: [
          { text: { en: 'People like looking, but the offer is not yet worth paying for', bn: 'মানুষ দেখতে পছন্দ করেন, কিন্তু অফারটা এখনো টাকা দেওয়ার মতো হয়নি' }, ok: true },
          { text: { en: 'The bags will surely sell, so order 500 now', bn: 'ব্যাগ নিশ্চিত বিক্রি হবে, তাই এখনই ৫০০টা অর্ডার' } },
          { text: { en: 'Likes are the same as sales', bn: 'লাইক আর বিক্রি একই কথা' } },
          { text: { en: 'Nobody in Bangladesh buys bags online', bn: 'বাংলাদেশে কেউ অনলাইনে ব্যাগ কেনেন না' } }
        ],
        why: { en: 'Liking costs nothing. Paying is the real signal. Talk to the people who liked it and find out what would make them pay.', bn: 'লাইক দিতে কোনো খরচ নেই। টাকা দেওয়াই আসল সংকেত। যারা লাইক দিয়েছেন, তাদের সাথে কথা বলে জানুন কী হলে তারা টাকা দেবেন।' }
      };
    },
    (R) => {
      const a = R.person(); const n = R.int(8, 20); const adv = R.pick([100, 150, 200]);
      return {
        kind: { en: 'What is right?', bn: 'কোনটা ঠিক?' },
        story: L({ en: '{a} took a {v} advance from {n} people for t-shirts on Friday. The supplier let {a} down, and the shirts won\'t be ready.', bn: '{a} শুক্রবারে টি-শার্ট দেওয়ার কথা বলে {n} জনের কাছ থেকে {v} করে অগ্রিম নিয়েছেন। সাপ্লায়ার কথা রাখেননি, শার্ট সময়মতো হবে না।' }, { a, n, v: money(adv) }),
        ask: L({ en: 'What should {a} do?', bn: '{a}-এর কী করা উচিত?' }, { a }),
        options: [
          { text: { en: 'Tell them now, and refund anyone who doesn\'t want to wait', bn: 'এখনই সবাইকে জানানো, আর যারা অপেক্ষা করতে চান না তাদের টাকা ফেরত' }, ok: true },
          { text: { en: 'Keep quiet and hope they forget', bn: 'চুপ থেকে আশা করা যে তারা ভুলে যাবেন' } },
          { text: { en: 'Keep the advance, since they agreed to pay', bn: 'অগ্রিম রেখে দেওয়া, কারণ তারা তো দিতে রাজি হয়েছিলেন' } },
          { text: { en: 'Send cheaper shirts without saying anything', bn: 'কিছু না বলে সস্তা শার্ট পাঠিয়ে দেওয়া' } }
        ],
        why: { en: 'An advance is a trust. It belongs to the buyer until you deliver what you promised. Telling the truth early keeps the customer\'s trust.', bn: 'অগ্রিম একটা আমানত। কথামতো পণ্য না দেওয়া পর্যন্ত টাকাটা ক্রেতার। আগেভাগে সত্য বললে ক্রেতার ভরসা থাকে।' }
      };
    },
    (R) => {
      const asked = R.pick([20, 25, 40, 50]); const pc = R.pick([10, 20, 40]); const paid = asked * pc / 100;
      return {
        type: 'number',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'You offered a pre-order to {a} people and {p} of them paid the advance.', bn: 'আপনি {a} জনকে প্রি-অর্ডারের কথা বললেন, তাদের {p} জন অগ্রিম দিলেন।' }, { a: asked, p: paid }),
        ask: { en: 'What percent paid?', bn: 'কত শতাংশ টাকা দিলেন?' },
        answer: pc, tolerance: 0.5,
        why: L({ en: '{p} ÷ {a} × 100 = {c}. Track this number for every test. If you change the price or the offer, watch whether it goes up.', bn: '{p} ÷ {a} × ১০০ = {c}। প্রতিটা যাচাইয়ে এই সংখ্যাটা লিখে রাখুন। দাম বা অফার বদলালে দেখুন সংখ্যাটা বাড়ছে কি না।' }, { p: paid, a: asked, c: pct(pc) })
      };
    },
    (R) => {
      const a = R.person();
      return {
        kind: { en: 'Pick the smallest real version', bn: 'সবচেয়ে ছোট আসল রূপটা বাছুন' },
        story: L({ en: '{a} wants to start a home-cooked lunch delivery for nearby offices.', bn: '{a} আশপাশের অফিসে ঘরে রান্না দুপুরের খাবার পৌঁছে দেওয়ার ব্যবসা শুরু করতে চান।' }, { a }),
        ask: { en: 'Which is a good minimum viable product?', bn: 'ভালো মিনিমাম ভায়াবল প্রোডাক্ট কোনটা?' },
        options: [
          { text: { en: 'Cook 10 lunch boxes a day for one week for people who paid ahead', bn: 'যারা আগে টাকা দিয়েছেন, তাদের জন্য এক সপ্তাহ রোজ ১০টা লাঞ্চ বক্স রান্না' }, ok: true },
          { text: { en: 'Build an ordering app with a map and live tracking', bn: 'ম্যাপ আর লাইভ ট্র্যাকিংসহ অর্ডারের অ্যাপ বানানো' } },
          { text: { en: 'Buy a delivery van and hire two riders', bn: 'ডেলিভারি ভ্যান কিনে দুজন রাইডার রাখা' } },
          { text: { en: 'Open a small restaurant with 20 seats', bn: '২০ আসনের ছোট একটা রেস্টুরেন্ট খোলা' } }
        ],
        why: { en: 'Ten real boxes for paying customers tests taste, price, timing and delivery in a week, for very little money.', bn: 'টাকা দেওয়া ক্রেতাদের জন্য দশটা আসল বক্সেই এক সপ্তাহে স্বাদ, দাম, সময় আর ডেলিভারি সব যাচাই হয়ে যায়, খুব অল্প খরচে।' }
      };
    }
  ]
};
