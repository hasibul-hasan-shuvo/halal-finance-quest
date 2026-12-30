import { h, area, bar, stats, say, bubble } from '../core/ui.js';
import { L, money, num, R } from '../core/lib.js';

// A tea stall worth ৳1,00,000, split into 100 shares. Every number here is made up to show how shares work.
const START_CASH = 15000;
const MAX_OWN = 30; // the owner keeps the rest
const MONTHS = 6;

// d: change to the stall's monthly profit (lasting), once: this month only, mood: how excited or scared buyers are.
const NEWS = [
  { d: 500, once: 0, mood: 0.05, en: 'Exam season. Students crowd the stall late at night.', bn: 'পরীক্ষার মৌসুম। রাত জেগে পড়া ছাত্রছাত্রীরা দোকানে ভিড় করছে।' },
  { d: -600, once: 0, mood: -0.05, en: 'A rainy week. Hardly anyone stops for tea.', bn: 'সারা সপ্তাহ বৃষ্টি। চা খেতে প্রায় কেউই থামছে না।' },
  { d: -400, once: 0, mood: -0.05, en: 'Sugar and milk prices go up. Each cup earns less.', bn: 'চিনি আর দুধের দাম বেড়েছে। প্রতি কাপে লাভ কমে গেল।' },
  { d: 700, once: 0, mood: 0.05, en: 'The stall starts selling singara and puri too. A hit!', bn: 'দোকানে এখন সিঙাড়া-পুরিও পাওয়া যায়। দারুণ চলছে!' },
  { d: 0, once: 0, mood: -0.3, en: 'A false rumour on Facebook says the stall will be shut down. Nothing changes at the stall itself.', bn: 'ফেসবুকে গুজব ছড়াল, দোকানটা নাকি বন্ধ হয়ে যাবে। আসলে দোকানে কিছুই বদলায়নি।' },
  { d: 200, once: 0, mood: 0.3, en: 'A food vlogger posts a video. Suddenly everyone wants a share of the stall.', bn: 'এক ফুড ভ্লগার ভিডিও দিলেন। হঠাৎ সবাই এই দোকানের শেয়ার চায়।' },
  { d: -500, once: 0, mood: -0.1, en: 'A new tea stall opens right next door.', bn: 'ঠিক পাশেই নতুন একটা চায়ের দোকান খুলেছে।' },
  { d: 0, once: 1200, mood: 0.05, en: 'Cricket final on the stall\'s TV. One huge night of sales.', bn: 'দোকানের টিভিতে ক্রিকেটের ফাইনাল। এক রাতেই বিশাল বিক্রি।' }
];

export default {
  id: 'shares',
  sources: ['planting'],
  scholar: false,
  story: {
    en: 'Moyna khala\'s tea stall near campus is worth ৳1,00,000. She splits it into 100 equal parts, called shares, at ৳1,000 each, to raise money for a bigger stove. You have ৳15,000.',
    bn: 'ক্যাম্পাসের পাশে ময়না খালার চায়ের দোকানের দাম ৳১,০০,০০০। বড় চুলা কেনার টাকা তুলতে তিনি দোকানটাকে ১০০টি সমান ভাগে ভাগ করলেন, প্রতিটির দাম ৳১,০০০। এই ভাগগুলোকেই বলে শেয়ার। আপনার কাছে আছে ৳১৫,০০০।'
  },
  play(root, api) {
    let s, gave = false;
    const reset = () => {
      s = { month: 0, cash: START_CASH, own: 0, profit: 2500, mood: 1, price: 1000, divs: 0, news: null, lastDiv: 0, deck: R.shuffle(NEWS), hist: [1000] };
    };
    reset();
    const value = () => Math.max(200, Math.round(s.profit * 0.4)); // a fair price for one share, from what the stall earns
    const wealth = () => s.cash + s.own * s.price;

    const buy = (n) => { for (let i = 0; i < n; i++) { if (s.month >= MONTHS || s.own >= MAX_OWN || s.cash < s.price) break; s.cash -= s.price; s.own++; } draw(); };
    const sell = () => { if (s.month >= MONTHS || s.own <= 0) return; s.cash += s.price; s.own--; draw(); };
    const next = () => {
      if (s.month >= MONTHS) return;
      const n = s.deck[s.month % s.deck.length];
      s.month++;
      s.profit = Math.max(800, Math.min(5000, s.profit + n.d));
      const monthProfit = s.profit + n.once;
      s.mood = 1 + (s.mood - 1) * 0.5 + n.mood; // fear and hype fade, news adds new
      s.mood = Math.max(0.6, Math.min(1.6, s.mood));
      s.price = Math.round(value() * s.mood / 10) * 10;
      const perShare = Math.round(monthProfit / 2 / 100); // half the profit is paid out, the rest stays to grow the stall
      s.lastDiv = perShare * s.own;
      s.cash += s.lastDiv; s.divs += s.lastDiv;
      s.news = { n, monthProfit, perShare };
      s.hist.push(s.price);
      draw();
      if (s.month >= MONTHS && !gave) { gave = true; api.done(); }
    };

    const board = area(() => {
      const v = value();
      const gap = s.price / v;
      const end = s.month >= MONTHS;
      const nodes = [];
      if (s.news) {
        nodes.push(bubble(s.news.n, L({ en: 'Month {m}', bn: 'মাস {m}' }, { m: s.month })));
        nodes.push(say(null, L({ en: 'The stall made {p} profit this month. Half is paid out: {d} for each share. You own {o}, so you got {y}.', bn: 'এ মাসে দোকানের লাভ {p}। অর্ধেক ভাগ করে দেওয়া হলো: প্রতি শেয়ারে {d}। আপনার শেয়ার {o}টি, তাই আপনি পেলেন {y}।' }, { p: money(s.news.monthProfit), d: money(s.news.perShare), o: num(s.own), y: money(s.lastDiv) })));
      } else {
        nodes.push(say(null, { en: 'Buy a few shares, then press "Next month". You can buy or sell at the price of the day.', bn: 'কয়েকটা শেয়ার কিনুন, তারপর "পরের মাস" চাপুন। দিনের দামে যখন খুশি কেনা-বেচা করতে পারবেন।' }));
      }
      nodes.push(stats([
        { label: { en: 'Price today', bn: 'আজকের দাম' }, value: money(s.price), tone: 'violet' },
        { label: { en: 'Fair value', bn: 'ন্যায্য মূল্য' }, value: money(v), tone: 'sky' },
        { label: { en: 'Your shares', bn: 'আপনার শেয়ার' }, value: L({ en: '{o} of 100', bn: '১০০-এর মধ্যে {o}টি' }, { o: num(s.own) }), tone: 'amber' },
        { label: { en: 'Cash', bn: 'নগদ' }, value: money(s.cash), tone: 'mint' }
      ]));
      if (s.month > 0) {
        if (gap > 1.15) nodes.push(say(false, { en: 'The price is well above the fair value that the stall\'s earnings support. That is hype. Buying now means paying extra for excitement.', bn: 'দোকানের আয়ের তুলনায় দাম অনেক বেশি। এটা হুজুগ। এখন কিনলে উত্তেজনার জন্য বাড়তি টাকা দিচ্ছেন।' }));
        else if (gap < 0.85) nodes.push(say(true, { en: 'The price is below the fair value that the stall\'s earnings support. Fear, not facts, pushed it down. The tea still sells.', bn: 'দোকানের আয়ের তুলনায় দাম কম। তথ্য নয়, ভয়ই দামটা নামিয়েছে। চা কিন্তু এখনো বিক্রি হচ্ছে।' }));
        else nodes.push(say(null, { en: 'Price and value are close. People are calm about the stall.', bn: 'দাম আর মূল্য কাছাকাছি। দোকানটা নিয়ে মানুষ শান্ত আছে।' }));
      }
      const top = Math.max(...s.hist, 1300);
      nodes.push(h('div', { class: 'stack' }, s.hist.map((p, i) => bar({
        label: i === 0 ? { en: 'Start', bn: 'শুরু' } : L({ en: 'Month {m}', bn: 'মাস {m}' }, { m: i }),
        value: money(p), frac: p / top, tone: p >= 1000 ? 'violet' : 'coral'
      }))));
      if (end) {
        const total = wealth();
        const gain = total - START_CASH - s.divs;
        nodes.push(h('p', { class: 'big ' + (total >= START_CASH ? 'ok' : 'bad') }, L({ en: 'After 6 months you have {t}', bn: '৬ মাস পর আপনার আছে {t}' }, { t: money(total) })));
        nodes.push(stats([
          { label: { en: 'Dividends received', bn: 'পাওয়া লভ্যাংশ' }, value: money(s.divs), tone: 'mint' },
          { label: { en: 'Gain or loss from price', bn: 'দামের কারণে লাভ বা ক্ষতি' }, value: gain >= 0 ? L({ en: '+{v}', bn: '+{v}' }, { v: money(gain) }) : L({ en: '−{v}', bn: '−{v}' }, { v: money(-gain) }), tone: gain >= 0 ? 'sky' : 'coral' }
        ]));
        nodes.push(say(null, s.own
          ? { en: 'Two ways a share pays: a dividend, your part of the profit, and a capital gain, when you sell for more than you paid. The dividend came from real tea. The price swings came from moods.', bn: 'শেয়ার দুইভাবে আয় দেয়: লভ্যাংশ, মানে লাভে আপনার ভাগ, আর মূলধনী লাভ, মানে কেনা দামের চেয়ে বেশিতে বেচা। লভ্যাংশ এসেছে আসল চা বিক্রি থেকে। দামের ওঠানামা এসেছে মানুষের মেজাজ থেকে।' }
          : { en: 'You ended with no shares, so you saw the swings without owning a slice. Try again and hold a few through the news.', bn: 'শেষে আপনার হাতে কোনো শেয়ার নেই, তাই ভাগ না নিয়েই ওঠানামা দেখলেন। আবার খেলুন, খবরের মধ্যেও কয়েকটা শেয়ার ধরে রাখুন।' }));
      }
      return h('div', { class: 'stack' }, nodes);
    });

    const controls = area(() => {
      const end = s.month >= MONTHS;
      if (end) return h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onClick: () => { reset(); draw(); } }, { en: 'Play again', bn: 'আবার খেলুন' }));
      return h('div', { class: 'row' },
        h('button', { type: 'button', class: 'btn', disabled: s.own >= MAX_OWN || s.cash < s.price, onClick: () => buy(1) }, L({ en: 'Buy 1 share ({p})', bn: '১টি শেয়ার কিনুন ({p})' }, { p: money(s.price) })),
        h('button', { type: 'button', class: 'btn', disabled: s.own > MAX_OWN - 5 || s.cash < s.price * 5, onClick: () => buy(5) }, { en: 'Buy 5', bn: '৫টি কিনুন' }),
        h('button', { type: 'button', class: 'btn', disabled: s.own <= 0, onClick: sell }, L({ en: 'Sell 1 share ({p})', bn: '১টি শেয়ার বেচুন ({p})' }, { p: money(s.price) })),
        h('button', { type: 'button', class: 'btn primary', onClick: next }, L({ en: 'Next month ({m} of 6)', bn: 'পরের মাস (৬-এর মধ্যে {m})' }, { m: s.month + 1 })));
    });

    const big = area(() => {
      if (s.month < MONTHS) return null;
      const pairs = [
        [{ en: 'Moyna khala\'s stall', bn: 'ময়না খালার দোকান' }, { en: 'A company listed on a stock exchange', bn: 'স্টক এক্সচেঞ্জে তালিকাভুক্ত কোম্পানি' }],
        [{ en: '100 shares', bn: '১০০টি শেয়ার' }, { en: 'Millions of shares, owned by thousands of people', bn: 'লাখ লাখ শেয়ার, হাজারো মানুষের হাতে' }],
        [{ en: 'Dividend every month', bn: 'প্রতি মাসে লভ্যাংশ' }, { en: 'Dividend usually once a year, if the board declares one', bn: 'সাধারণত বছরে একবার লভ্যাংশ, যদি পরিচালনা পর্ষদ ঘোষণা করে' }],
        [{ en: 'Price set by friends on campus', bn: 'দাম ঠিক করে ক্যাম্পাসের বন্ধুরা' }, { en: 'Price set every second by buyers and sellers through a broker', bn: 'ব্রোকারের মাধ্যমে ক্রেতা-বিক্রেতারা প্রতি মুহূর্তে দাম ঠিক করেন' }]
      ];
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, { en: 'The same idea, much bigger', bn: 'একই ধারণা, অনেক বড় পরিসরে' }),
        h('p', null, { en: 'In Bangladesh, companies list their shares on the Dhaka Stock Exchange. Buying one is exactly what you just did: owning a small slice of a real business.', bn: 'বাংলাদেশে কোম্পানিগুলো ঢাকা স্টক এক্সচেঞ্জে তাদের শেয়ার তালিকাভুক্ত করে। একটা শেয়ার কেনা ঠিক তা-ই, যা আপনি এইমাত্র করলেন: একটা আসল ব্যবসার ছোট্ট একটা অংশের মালিক হওয়া।' }),
        h('div', { class: 'grid2' }, pairs.map(([a, b]) => h('div', { class: 'tile stack' }, h('span', { class: 'muted' }, a), h('b', null, b)))),
        say(null, { en: 'Whether a listed share is halal depends on the business and its finances. That is the next stop.', bn: 'তালিকাভুক্ত কোনো শেয়ার হালাল কি না, তা নির্ভর করে ব্যবসাটা আর তার আর্থিক অবস্থার ওপর। সেটাই পরের স্টপ।' }));
    });

    const draw = () => { board.draw(); controls.draw(); big.draw(); };
    root.append(
      bubble({ en: 'Each share is one hundredth of my stall. Own some, and you own part of every cup sold.', bn: 'প্রতিটা শেয়ার আমার দোকানের একশো ভাগের এক ভাগ। কয়েকটা কিনলে প্রতিটা কাপ চায়ের একটা অংশ আপনার।' }, { en: 'Moyna khala', bn: 'ময়না খালা' }),
      controls, board, big
    );
  },
  learn: {
    en: '<p>A <b>share</b> is part-ownership of a real business. If a company has 100 shares and you hold 5, you own 5% of it: its stove, its customers, its profit and its risk. When the business pays out part of its profit, your slice is a <b>dividend</b>. If you later sell your shares for more than you paid, the difference is a <b>capital gain</b>. Neither is promised. A bad year can mean no dividend and a lower price.</p><p>Keep two numbers apart. The <b>price</b> is what someone will pay for a share today, and it moves with news, rumours and moods. The <b>value</b> is what the business is really worth, based on what it earns over years. Patient owners watch the business, not the daily price. Good things often grow slowly and keep giving. The hadith below is about planting. This is education, not personal financial advice.</p>',
    bn: '<p><b>শেয়ার</b> মানে একটা আসল ব্যবসার আংশিক মালিকানা। কোনো কোম্পানির ১০০টি শেয়ারের ৫টি আপনার হলে আপনি তার ৫%-এর মালিক: তার চুলা, তার ক্রেতা, তার লাভ আর তার ঝুঁকি, সবকিছুর। ব্যবসা লাভের একটা অংশ ভাগ করে দিলে আপনার ভাগটা হলো <b>লভ্যাংশ</b> (ডিভিডেন্ড)। পরে কেনা দামের চেয়ে বেশিতে শেয়ার বেচলে বাড়তি অংশটা <b>মূলধনী লাভ</b> (ক্যাপিটাল গেইন)। কোনোটাই নিশ্চিত নয়। খারাপ বছরে লভ্যাংশ না-ও আসতে পারে, দামও কমতে পারে।</p><p>দুটো সংখ্যা আলাদা করে ভাবুন। <b>দাম</b> হলো আজ কেউ একটা শেয়ারের জন্য যত দিতে রাজি, আর তা খবর, গুজব আর মানুষের মেজাজে ওঠানামা করে। <b>মূল্য</b> হলো ব্যবসাটার আসল দাম, যা বছরের পর বছর তার আয়ের ওপর দাঁড়িয়ে থাকে। ধৈর্যশীল মালিকেরা রোজকার দাম নয়, ব্যবসাটার দিকে নজর রাখেন। গাছ লাগানো নিয়ে ভালো জিনিস প্রায়ই ধীরে বাড়ে আর দীর্ঘদিন উপকার দেয়। নিচের হাদিসটি গাছ লাগানো নিয়ে। এটি শিক্ষামূলক, ব্যক্তিগত আর্থিক পরামর্শ নয়।</p>'
  },
  checks: [
    (R) => {
      const p = R.person(); const k = R.int(3, 20); const paid = R.int(4, 30) * 1000; const ans = paid / 100 * k;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A juice shop is split into 100 shares. This year it pays out {d} of its profit to the owners. {p} holds {k} shares.', bn: 'একটা জুসের দোকান ১০০টি শেয়ারে ভাগ করা। এ বছর লাভ থেকে মালিকদের মধ্যে {d} ভাগ করে দেওয়া হলো। {p}-এর আছে {k}টি শেয়ার।' }, { p, k, d: money(paid) }),
        ask: L({ en: 'How much dividend does {p} get, in taka?', bn: '{p} কত টাকা লভ্যাংশ পাবেন?' }, { p }),
        answer: ans, tolerance: 1,
        why: L({ en: 'Each share gets {e}. With {k} shares that is {a}. A dividend is simply your slice of the profit that is paid out.', bn: 'প্রতি শেয়ারে {e}। {k}টি শেয়ারে মোট {a}। লভ্যাংশ মানে ভাগ করে দেওয়া লাভে আপনার অংশ।' }, { e: money(paid / 100), k, a: money(ans) })
      };
    },
    (R) => {
      const n = R.int(10, 50, 5); const a = R.int(40, 90, 5); const b = a + R.int(5, 30, 5);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'You bought {n} shares of a listed company at {a} each. Two years later you sell all of them at {b} each.', bn: 'আপনি একটা তালিকাভুক্ত কোম্পানির {n}টি শেয়ার কিনেছিলেন, প্রতিটি {a} দামে। দুই বছর পর সবগুলো বেচলেন প্রতিটি {b} দামে।' }, { n, a: money(a), b: money(b) }),
        ask: { en: 'What is your capital gain, in taka?', bn: 'আপনার মূলধনী লাভ কত টাকা?' },
        answer: n * (b - a), tolerance: 1,
        why: L({ en: 'You gained {g} on each share, times {n} shares, so {t}. Any dividends you got along the way come on top.', bn: 'প্রতি শেয়ারে লাভ {g}, {n}টি শেয়ারে মোট {t}। মাঝে পাওয়া লভ্যাংশ এর বাইরে, বাড়তি।' }, { g: money(b - a), n, t: money(n * (b - a)) })
      };
    },
    (R) => {
      const from = R.int(60, 120, 5); const to = Math.round(from * R.pick([0.7, 0.75, 0.8]));
      return {
        kind: { en: 'Price or value?', bn: 'দাম না মূল্য?' },
        story: L({ en: 'A rumour spreads that a shoe maker\'s factory burned down. Its share price falls from {a} to {b} in a day. Next morning the company shows the factory is fine and orders are normal.', bn: 'গুজব ছড়াল, একটা জুতা কোম্পানির কারখানা পুড়ে গেছে। এক দিনেই শেয়ারের দাম {a} থেকে নেমে এল {b}-তে। পরদিন সকালে কোম্পানি দেখাল, কারখানা ঠিক আছে, অর্ডারও স্বাভাবিক।' }, { a: money(from), b: money(to) }),
        ask: { en: 'What is the best way to see this?', bn: 'বিষয়টা কীভাবে দেখা সবচেয়ে ঠিক?' },
        options: [
          { text: { en: 'The price fell, but the business itself did not change', bn: 'দাম পড়েছে, কিন্তু ব্যবসাটা নিজে বদলায়নি' }, ok: true },
          { text: { en: 'The business is now worth less, because the price fell', bn: 'দাম পড়েছে, তাই ব্যবসাটার মূল্যও এখন কম' } },
          { text: { en: 'Shares are random, so there is nothing to learn here', bn: 'শেয়ার তো এলোমেলো, এখান থেকে শেখার কিছু নেই' } }
        ],
        why: { en: 'Price is what people pay today, and fear can push it down. Value comes from what the business earns. Here the earnings did not change.', bn: 'দাম হলো আজ মানুষ যা দেয়, আর ভয় তা নামিয়ে দিতে পারে। মূল্য আসে ব্যবসার আয় থেকে। এখানে আয় বদলায়নি।' }
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Which is right?', bn: 'কোনটা ঠিক?' },
        story: L({ en: '{p}\'s cousin says, "A share is just a number on an app. You buy when it is green and sell when it is red."', bn: '{p}-এর কাজিন বলেন, "শেয়ার তো অ্যাপের একটা সংখ্যা মাত্র। সবুজ হলে কেনো, লাল হলে বেচো।"' }, { p }),
        ask: { en: 'What is a share, really?', bn: 'আসলে শেয়ার কী?' },
        options: [
          { text: { en: 'Part-ownership of a real business, with a share in its profit and loss', bn: 'একটা আসল ব্যবসার আংশিক মালিকানা, তার লাভ-ক্ষতিতে ভাগসহ' }, ok: true },
          { text: { en: 'A loan to the company that it repays with a fixed profit', bn: 'কোম্পানিকে দেওয়া ঋণ, যা সে নির্দিষ্ট মুনাফাসহ ফেরত দেয়' } },
          { text: { en: 'A ticket that wins if the price goes up', bn: 'একটা টিকিট, দাম বাড়লে যেটা জেতে' } },
          { text: { en: 'A promise from the exchange to buy it back at the same price', bn: 'এক্সচেঞ্জের একটা প্রতিশ্রুতি, একই দামে ফেরত কিনে নেবে' } }
        ],
        why: { en: 'A share makes you a part-owner. The app only shows the price. Behind it are real machines, workers, customers and profit.', bn: 'শেয়ার আপনাকে আংশিক মালিক বানায়। অ্যাপ শুধু দামটা দেখায়। এর পেছনে আছে আসল যন্ত্র, কর্মী, ক্রেতা আর লাভ।' }
      };
    },
    (R) => {
      const p = R.person(); const loss = R.int(2, 9) * 10;
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{p} owns shares in a bakery chain. This year the chain made a loss of {l} lakh taka after flour prices doubled.', bn: '{p}-এর একটা বেকারি চেইনের শেয়ার আছে। ময়দার দাম দ্বিগুণ হওয়ায় এ বছর চেইনটির লোকসান হয়েছে {l} লাখ টাকা।' }, { p, l: num(loss) }),
        ask: L({ en: 'What should {p} expect?', bn: '{p}-এর কী আশা করা উচিত?' }, { p }),
        options: [
          { text: { en: 'Probably no dividend this year, and maybe a lower share price', bn: 'সম্ভবত এ বছর লভ্যাংশ নেই, শেয়ারের দামও হয়তো কম' }, ok: true },
          { text: { en: 'The usual dividend, because dividends are guaranteed', bn: 'স্বাভাবিক লভ্যাংশ, কারণ লভ্যাংশ নিশ্চিত' } },
          { text: { en: 'The company must repay what each owner paid for the shares', bn: 'প্রত্যেক মালিক শেয়ারে যা দিয়েছেন, কোম্পানিকে তা ফেরত দিতে হবে' } }
        ],
        why: { en: 'Owners share the loss as well as the profit. A dividend comes only out of profit, so it is never promised.', bn: 'মালিকেরা লাভের মতো লোকসানেরও ভাগীদার। লভ্যাংশ আসে শুধু লাভ থেকে, তাই তা কখনো নিশ্চিত নয়।' }
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Which is the better choice?', bn: 'কোনটা ভালো সিদ্ধান্ত?' },
        story: L({ en: '{p} has money for 10 years and wants to buy shares. Two companies make the same thing. Company A\'s price jumped 40% this month after a viral video, though its profit is flat. Company B\'s price is steady and its profit grew for five years.', bn: '{p}-এর হাতে ১০ বছরের জন্য টাকা আছে, শেয়ার কিনতে চান। দুটো কোম্পানি একই জিনিস বানায়। ভাইরাল ভিডিওর পর এ মাসে A-এর দাম ৪০% লাফিয়েছে, যদিও লাভ একই আছে। B-এর দাম স্থির, আর পাঁচ বছর ধরে লাভ বেড়েছে।' }, { p }),
        ask: { en: 'Which is the more sensible way to think?', bn: 'কোন চিন্তাটা বেশি যুক্তিসঙ্গত?' },
        options: [
          { text: { en: 'Look at B first: growing profit matters more than a hyped price', bn: 'আগে B দেখা: হুজুগের দামের চেয়ে বাড়তে থাকা লাভ বেশি গুরুত্বপূর্ণ' }, ok: true },
          { text: { en: 'Buy A quickly before it rises more', bn: 'আরও বাড়ার আগে তাড়াতাড়ি A কেনা' } },
          { text: { en: 'Skip both, because a steady price means a dead company', bn: 'দুটোই বাদ, কারণ স্থির দাম মানে মরা কোম্পানি' } }
        ],
        why: { en: 'A\'s price rose on excitement, not on earnings, so you would pay extra for hype. B\'s value is backed by real profit. Still check that its business is halal.', bn: 'A-এর দাম বেড়েছে উত্তেজনায়, আয়ে নয়, তাই কিনলে হুজুগের জন্য বাড়তি দিতে হবে। B-এর মূল্যের পেছনে আছে আসল লাভ। তবু তার ব্যবসা হালাল কি না, যাচাই করে নিন।' }
      };
    }
  ]
};
