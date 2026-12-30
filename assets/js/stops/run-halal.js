import { h, area, bar, stats, say, bubble } from '../core/ui.js';
import { L, R, money, num, pct } from '../core/lib.js';

// Customer moments. d = changes to trust (0-100), sales (taka) and records (0-100). good: true, false or null (allowed, but not the best).
const CARDS = (p) => [
  { id: 'scale', title: { en: 'The scale', bn: 'দাঁড়িপাল্লা' },
    scene: L({ en: 'Your digital scale reads 50 g heavy on every kilo. Nobody has noticed. {p} wants 2 kg of rice.', bn: 'আপনার ডিজিটাল পাল্লা প্রতি কেজিতে ৫০ গ্রাম বেশি দেখাচ্ছে। কেউ খেয়াল করেনি। {p} ২ কেজি চাল চাইছেন।' }, { p }),
    opts: [
      { label: { en: 'Reset it to zero now, then weigh', bn: 'এখনই শূন্যে ঠিক করে তারপর মাপা' }, d: [10, 160, 0], good: true, out: { en: 'Full weight, full price. Honest weight is part of the deal, not a favour.', bn: 'পুরো ওজন, পুরো দাম। সঠিক মাপ চুক্তিরই অংশ, দয়া নয়।' } },
      { label: { en: 'Keep using it, it\'s only 50 g', bn: 'চালিয়ে যাওয়া, মাত্র ৫০ গ্রামই তো' }, d: [-18, 160, -5], good: false, out: L({ en: '{p} weighs the rice at home and tells the whole street. 50 g on every kilo quietly takes kilos from people each month.', bn: '{p} বাসায় চাল মেপে পুরো গলিকে জানিয়ে দিলেন। প্রতি কেজিতে ৫০ গ্রাম মানে মাসে মাসে চুপচাপ মানুষের কয়েক কেজি নিয়ে নেওয়া।' }, { p }) },
      { label: { en: 'Use it today, fix it tomorrow', bn: 'আজ চালিয়ে কাল ঠিক করা' }, d: [-8, 160, 0], good: false, out: { en: 'Every sale today is short. A known fault gets fixed before the next sale, not after.', bn: 'আজকের প্রতিটা বিক্রিতেই মাপ কম। জানা ত্রুটি ঠিক করতে হয় পরের বিক্রির আগে, পরে নয়।' } }] },
  { id: 'defect', title: { en: 'The hidden crack', bn: 'লুকানো ফাটল' },
    scene: L({ en: 'A rice cooker in stock has a small crack inside the lid. The box hides it. {p} is ready to pay the full ৳2,400.', bn: 'স্টকের একটা রাইস কুকারের ঢাকনার ভেতরে ছোট্ট ফাটল। বাক্সের ভেতর বলে দেখা যায় না। {p} পুরো ৳২,৪০০ দিতে প্রস্তুত।' }, { p }),
    opts: [
      { label: { en: 'Show the crack and offer it for less', bn: 'ফাটলটা দেখিয়ে কম দামে দেওয়ার প্রস্তাব' }, d: [12, 2000, 0], good: true, out: L({ en: '{p} takes it for ৳2,000 and thanks you for telling. Showing the defect keeps the sale clean.', bn: '{p} ৳২,০০০-এ নিলেন, আর বলে দেওয়ার জন্য ধন্যবাদ দিলেন। দোষ দেখিয়ে বেচলে বিক্রিটা পরিষ্কার থাকে।' }, { p }) },
      { label: { en: 'Say nothing and sell at full price', bn: 'কিছু না বলে পুরো দামে বেচা' }, d: [-20, 0, 0], good: false, out: L({ en: '{p} finds the crack at home and comes back angry. You refund the ৳2,400, lose the sale and a customer.', bn: '{p} বাসায় গিয়ে ফাটল দেখে রেগে ফিরে এলেন। ৳২,৪০০ ফেরত দিলেন, বিক্রিও গেল, ক্রেতাও গেলেন।' }, { p }) },
      { label: { en: 'Take it off the shelf and return it to the supplier', bn: 'তাক থেকে সরিয়ে সাপ্লায়ারকে ফেরত' }, d: [5, 0, 0], good: true, out: { en: 'Also honest. You lose this sale, but nobody is fooled.', bn: 'এটাও সৎ পথ। এই বিক্রিটা গেল, কিন্তু কেউ ঠকলেন না।' } }] },
  { id: 'cantpay', title: { en: 'Pay next week?', bn: 'পরের সপ্তাহে দেবেন?' },
    scene: L({ en: '{p}, a regular, needs ৳650 of groceries. The family\'s pay comes next week.', bn: 'নিয়মিত ক্রেতা {p}-এর ৳৬৫০-এর বাজার দরকার। পরিবারের বেতন আসবে পরের সপ্তাহে।' }, { p }),
    opts: [
      { label: { en: 'Give it, and write it in the baki book with the date', bn: 'দেওয়া, আর তারিখসহ বাকির খাতায় লিখে রাখা' }, d: [12, 650, 5], good: true, out: L({ en: '{p} pays next week, exactly ৳650. Giving time to someone in hardship is a kindness, and the written line keeps it clear for both of you.', bn: '{p} পরের সপ্তাহে ঠিক ৳৬৫০ দিলেন। কষ্টে থাকা মানুষকে সময় দেওয়া একটা দয়া, আর লেখা থাকায় দুজনের কাছেই হিসাব পরিষ্কার।' }, { p }) },
      { label: { en: 'Give it, but add ৳50 for the wait', bn: 'দেওয়া, তবে অপেক্ষার জন্য ৳৫০ বাড়তি' }, d: [-12, 650, 0], good: false, out: { en: 'Charging extra for waiting on a debt is riba, even when it is only ৳50.', bn: 'দেনার অপেক্ষার জন্য বাড়তি নেওয়া সুদ, মাত্র ৳৫০ হলেও।' } },
      { label: { en: 'Give it, no need to write anything', bn: 'দেওয়া, কিছু লেখার দরকার নেই' }, d: [4, 650, -20], good: false, out: { en: 'Kind, but next week one of you remembers ৳650 and the other ৳560. Write every debt down.', bn: 'দয়া ঠিকই, কিন্তু পরের সপ্তাহে একজনের মনে থাকে ৳৬৫০, আরেকজনের ৳৫৬০। প্রতিটা দেনা লিখে রাখুন।' } },
      { label: { en: 'Say no, cash only', bn: 'না বলা, শুধু নগদ' }, d: [-6, 0, 0], good: null, out: { en: 'Allowed, but a regular feels shut out. Being easy on people who are struggling builds loyalty.', bn: 'অনুমোদিত, কিন্তু নিয়মিত ক্রেতা কষ্ট পান। কষ্টে থাকা মানুষের প্রতি নরম হলে ভরসা বাড়ে।' } }] },
  { id: 'kickback', title: { en: 'A gift from the supplier', bn: 'সাপ্লায়ারের "উপহার"' },
    scene: { en: 'You run this shop for your uncle. An oil supplier quietly offers you ৳500 for yourself if you order his oil for the shop.', bn: 'দোকানটা আপনি চাচার হয়ে চালান। এক তেলের সাপ্লায়ার চুপিচুপি বললেন, তার তেল নিলে আপনাকে আলাদা ৳৫০০ দেবেন।' },
    opts: [
      { label: { en: 'Say no, and ask for a lower price for the shop instead', bn: 'না বলা, বরং দোকানের জন্য কম দাম চাওয়া' }, d: [10, 0, 5], good: true, out: { en: 'He drops the price by ৳500 on the order. The saving goes where it belongs: to the shop.', bn: 'তিনি অর্ডারে ৳৫০০ কমিয়ে দিলেন। সাশ্রয়টা গেল যেখানে যাওয়ার কথা, দোকানের হিসাবে।' } },
      { label: { en: 'Take the ৳500, the shop still gets oil', bn: '৳৫০০ নেওয়া, দোকান তো তেল পাচ্ছেই' }, d: [-20, 0, -10], good: false, out: { en: 'That money should have lowered the shop\'s price. Taking it is a bribe and a betrayal of your uncle\'s trust.', bn: 'ওই টাকায় দোকানের দাম কমার কথা ছিল। নিজে নেওয়া মানে ঘুষ, আর চাচার বিশ্বাসের খেয়ানত।' } },
      { label: { en: 'Order his oil without comparing, to keep it simple', bn: 'তুলনা না করেই তার তেল নেওয়া, ঝামেলা এড়াতে' }, d: [-2, -100, 0], good: null, out: { en: 'Not dishonest, but you manage someone else\'s money. Compare prices and quality before you order.', bn: 'অসৎ নয়, কিন্তু আপনি অন্যের টাকা সামলান। অর্ডারের আগে দাম আর মান তুলনা করুন।' } }] },
  { id: 'receipt', title: { en: 'A "small favour"', bn: 'ছোট্ট একটা "অনুরোধ"' },
    scene: L({ en: '{p} asks for a receipt with last month\'s date and ৳1,500 instead of ৳900, so the office pays back more.', bn: '{p} চাইছেন রসিদে গত মাসের তারিখ আর ৳৯০০-র জায়গায় ৳১,৫০০ লিখে দিতে, যাতে অফিস বেশি টাকা ফেরত দেয়।' }, { p }),
    opts: [
      { label: { en: 'Politely refuse and write a correct receipt', bn: 'ভদ্রভাবে না বলে সঠিক রসিদ দেওয়া' }, d: [8, 900, 5], good: true, out: { en: 'A little grumbling, but your receipts are worth something because they are always true.', bn: 'একটু মন খারাপ হলো, কিন্তু আপনার রসিদের দাম আছে, কারণ তা সবসময় সত্য।' } },
      { label: { en: 'Write it, that\'s the office\'s problem', bn: 'লিখে দেওয়া, ওটা অফিসের ব্যাপার' }, d: [-12, 900, -25], good: false, out: { en: 'A false receipt is a lie that helps cheat an office. If it is caught, your shop\'s name is on it.', bn: 'মিথ্যা রসিদ মানে অফিসকে ঠকাতে সাহায্য করা একটা মিথ্যা। ধরা পড়লে নাম আসবে আপনার দোকানের।' } },
      { label: { en: 'Write the right amount, but last month\'s date', bn: 'টাকা ঠিক, তবে তারিখ গত মাসের' }, d: [-5, 900, -15], good: false, out: { en: 'Half false is still false. A receipt shows what happened and when.', bn: 'অর্ধেক মিথ্যাও মিথ্যা। রসিদ বলে কী হয়েছে আর কবে।' } }] },
  { id: 'refund', title: { en: 'Wrong size', bn: 'সাইজ মেলেনি' },
    scene: L({ en: '{p} brings back a ৳350 T-shirt the same day, unworn, tag still on. It\'s the wrong size.', bn: '{p} একই দিনে ৳৩৫০-এর একটা টি-শার্ট ফেরত আনলেন, না পরা, ট্যাগও লাগানো। সাইজ মেলেনি।' }, { p }),
    opts: [
      { label: { en: 'Swap it or refund it with a smile', bn: 'হাসিমুখে বদলে দেওয়া বা টাকা ফেরত' }, d: [12, -350, 0], good: true, out: { en: 'You give back one sale and win a customer who tells friends you are fair. Easy returns bring people back.', bn: 'একটা বিক্রি ফেরত গেল, কিন্তু পেলেন এমন ক্রেতা, যিনি বন্ধুদের বলবেন আপনি ন্যায্য। সহজে ফেরত নিলে মানুষ বারবার ফিরে আসে।' } },
      { label: { en: 'Refuse: no returns once you leave the shop', bn: 'না বলা: দোকান থেকে বেরোলে আর ফেরত নয়' }, d: [-10, 0, 0], good: null, out: { en: 'Your rule, if you said it before the sale. Still harsh for an unworn shirt the same day. Leniency brings people back.', bn: 'বিক্রির আগে বলে থাকলে এটা আপনার নিয়ম। তবু একই দিনের না পরা শার্টে কড়া হয়ে গেল। নরম ব্যবহারেই মানুষ ফিরে আসে।' } },
      { label: { en: 'Offer store credit for later', bn: 'পরে কেনার জন্য ক্রেডিট নোট দেওয়া' }, d: [4, 0, 0], good: null, out: { en: 'A fair middle way, as long as the customer agrees to it.', bn: 'ক্রেতা রাজি থাকলে এটা ন্যায্য একটা মাঝামাঝি পথ।' } }] },
  { id: 'cash', title: { en: 'The cash box', bn: 'ক্যাশবাক্স' },
    scene: { en: 'At closing, the cash box has ৳300 less than your sales book says.', bn: 'দোকান বন্ধের সময় দেখলেন, বিক্রির খাতার চেয়ে ক্যাশবাক্সে ৳৩০০ কম।' },
    opts: [
      { label: { en: 'Write the real number and look for the gap tomorrow', bn: 'আসল অঙ্কটাই লেখা, কাল ফাঁকটা খোঁজা' }, d: [2, 0, 10], good: true, out: { en: 'Records that show the truth, even bad news, are how you find a leak: a wrong price, a missed baki, or a mistake in change.', bn: 'যে হিসাব সত্যটা দেখায়, খারাপ খবর হলেও, তা দিয়েই ফাঁক খোঁজা যায়: ভুল দাম, লিখতে ভুলে যাওয়া বাকি, বা খুচরা ফেরতে গোলমাল।' } },
      { label: { en: 'Change the sales book so it matches', bn: 'খাতা বদলে মিলিয়ে দেওয়া' }, d: [-4, 0, -30], good: false, out: { en: 'Now your book lies. Next month you can\'t tell whether a price, a person or a habit is the leak.', bn: 'এখন খাতাটাই মিথ্যা বলছে। পরের মাসে বুঝতেই পারবেন না ফাঁকটা দামে, মানুষে, নাকি অভ্যাসে।' } },
      { label: { en: 'Put in ৳300 from your pocket and say nothing', bn: 'পকেট থেকে ৳৩০০ দিয়ে চুপ থাকা' }, d: [0, 0, -10], good: null, out: { en: 'Generous, but the leak stays hidden and will happen again.', bn: 'উদারতা, কিন্তু ফাঁকটা লুকানোই রইল, আবার হবে।' } }] },
  { id: 'deal', title: { en: 'A deal with a friend', bn: 'বন্ধুর সাথে চুক্তি' },
    scene: L({ en: 'Your friend {p} offers to supply 30 eggs a day. You pay every Friday. "A handshake is enough between friends," says {p}.', bn: 'বন্ধু {p} রোজ ৩০টা ডিম দিতে চান। টাকা দেবেন প্রতি শুক্রবার। {p} বলছেন, "বন্ধুদের মধ্যে হাত মেলানোই যথেষ্ট।"' }, { p }),
    opts: [
      { label: { en: 'Write it down: price, quantity, pay day, bad eggs', bn: 'লিখে রাখা: দাম, পরিমাণ, টাকা দেওয়ার দিন, নষ্ট ডিম হলে কী' }, d: [8, 0, 10], good: true, out: { en: 'Two minutes of writing. A written deal protects the friendship as much as the money.', bn: 'লিখতে লাগল দুই মিনিট। লিখিত চুক্তি টাকার মতোই বন্ধুত্বটাকেও রক্ষা করে।' } },
      { label: { en: 'A handshake is fine', bn: 'হাত মেলানোই যথেষ্ট' }, d: [0, 0, -15], good: false, out: { en: 'Three weeks later you remember ৳12 an egg and your friend remembers ৳13. Friends argue most when nothing is written.', bn: 'তিন সপ্তাহ পর আপনার মনে আছে প্রতি ডিম ৳১২, বন্ধুর মনে ৳১৩। কিছু লেখা না থাকলেই বন্ধুদের মধ্যে ঝগড়া বেশি হয়।' } }] }
];

const clamp = (x) => Math.max(0, Math.min(100, x));

export default {
  id: 'run-halal',
  sources: ['truthful_sale', 'cheats', 'generous_trade', 'quran_2_280'],
  scholar: false,
  story: {
    en: 'Your little shop is open. Today six customer moments will test you. Watch three meters: trust, today\'s sales and your records.',
    bn: 'আপনার ছোট্ট দোকানটা খোলা। আজ ছয়টা মুহূর্ত আপনাকে পরীক্ষায় ফেলবে। তিনটা মিটারে চোখ রাখুন: বিশ্বাস, আজকের বিক্রি আর হিসাবের খাতা।'
  },
  play(root, api) {
    let S, gave = false, days = 0;
    const start = () => {
      const names = []; for (let i = 0; i < 8; i++) names.push(R.person(names));
      const all = names.map((n, i) => CARDS(n)[i]);
      S = { deck: R.shuffle(all).slice(0, 6), i: 0, pick: null, trust: 50, sales: 0, rec: 100, good: 0 };
    };
    start();

    const meters = area(() => h('div', { class: 'stack' },
      bar({ label: { en: 'Trust', bn: 'বিশ্বাস' }, value: pct(S.trust), frac: S.trust / 100, tone: S.trust >= 60 ? 'mint' : S.trust >= 40 ? 'amber' : 'coral' }),
      bar({ label: { en: 'Records you can trust', bn: 'বিশ্বাসযোগ্য হিসাব' }, value: pct(S.rec), frac: S.rec / 100, tone: S.rec >= 80 ? 'sky' : S.rec >= 50 ? 'amber' : 'coral' }),
      stats([{ label: { en: 'Sales today', bn: 'আজকের বিক্রি' }, value: money(S.sales), tone: 'violet' }, { label: { en: 'Moment', bn: 'মুহূর্ত' }, value: L({ en: '{a} of 6', bn: '৬-এর {a}' }, { a: Math.min(S.i + 1, 6) }), tone: 'sky' }])));

    const stage = area(() => {
      if (S.i >= S.deck.length) return summary();
      const c = S.deck[S.i];
      const nodes = [h('p', { class: 'step' }, c.title), bubble(c.scene)];
      if (S.pick == null) {
        nodes.push(h('div', { class: 'stack' }, c.opts.map((o, k) => h('button', { type: 'button', class: 'btn', onClick: () => choose(k) }, o.label))));
      } else {
        const o = c.opts[S.pick];
        nodes.push(h('p', null, h('b', null, { en: 'You: ', bn: 'আপনি: ' }), o.label));
        nodes.push(say(o.good, o.out));
        nodes.push(h('p', { class: 'muted m' }, L({ en: 'Trust {t} · Sales {s} · Records {r}', bn: 'বিশ্বাস {t} · বিক্রি {s} · হিসাব {r}' }, { t: sign(o.d[0]), s: o.d[1] < 0 ? L({ en: '−{v}', bn: '−{v}' }, { v: money(-o.d[1]) }) : L({ en: '+{v}', bn: '+{v}' }, { v: money(o.d[1]) }), r: sign(o.d[2]) })));
        nodes.push(h('button', { type: 'button', class: 'btn primary', onClick: () => { S.i++; S.pick = null; stage.draw(); meters.draw(); } }, S.i === S.deck.length - 1 ? { en: 'Close the shop for today', bn: 'আজকের মতো দোকান বন্ধ' } : { en: 'Next customer', bn: 'পরের ক্রেতা' }));
      }
      return h('div', { class: 'stack' }, nodes);
    });
    const sign = (n) => (n > 0 ? L({ en: '+{n}', bn: '+{n}' }, { n }) : n < 0 ? L({ en: '−{n}', bn: '−{n}' }, { n: -n }) : num(0));

    function choose(k) {
      const o = S.deck[S.i].opts[k];
      S.pick = k; S.trust = clamp(S.trust + o.d[0]); S.sales += o.d[1]; S.rec = clamp(S.rec + o.d[2]); if (o.good) S.good++;
      stage.draw(); meters.draw();
    }

    function summary() {
      if (!gave) { gave = true; api.done(); }
      days++;
      const back = Math.round(S.trust / 10);
      const verdict = S.trust >= 70 && S.rec >= 80
        ? say(true, { en: 'A shop people trust, with books that tell the truth. Some honest choices may have cut today\'s sales. Trust is what fills the shop tomorrow.', bn: 'মানুষ ভরসা করে এমন দোকান, আর খাতা বলে সত্যি কথা। কিছু সৎ সিদ্ধান্তে হয়তো আজ বিক্রি কমেছে। কিন্তু কালকের দোকান ভরে বিশ্বাস দিয়েই।' })
        : S.trust < 45
          ? say(false, { en: 'Some quick wins today, but word travels fast on a market street. Fewer regulars will come back.', bn: 'আজ কিছু তাৎক্ষণিক লাভ হলো, কিন্তু বাজারে কথা দ্রুত ছড়ায়। নিয়মিত ক্রেতা কম ফিরবেন।' })
          : say(null, { en: 'A mixed day. Look at the red moments above and think about what you would do differently tomorrow.', bn: 'মিশ্র একটা দিন। ওপরের লাল মুহূর্তগুলো দেখুন, আর ভাবুন কাল কী অন্যভাবে করবেন।' });
      return h('div', { class: 'stack' },
        h('p', { class: 'big ' + (S.trust >= 60 ? 'ok' : 'bad') }, L({ en: '{g} of 6 moments handled the best way', bn: '৬টি মুহূর্তের {g}টি সবচেয়ে ভালোভাবে সামলেছেন' }, { g: S.good })),
        stats([
          { label: { en: 'Sales today', bn: 'আজকের বিক্রি' }, value: money(S.sales), tone: 'violet' },
          { label: { en: 'Regulars back tomorrow', bn: 'কাল ফিরবেন নিয়মিত ক্রেতা' }, value: L({ en: '{n} of 10', bn: '১০-এর {n}' }, { n: back }), tone: back >= 7 ? 'mint' : back >= 5 ? 'amber' : 'coral' },
          { label: { en: 'Records', bn: 'হিসাব' }, value: pct(S.rec), tone: S.rec >= 80 ? 'sky' : 'coral' }
        ]),
        verdict,
        h('button', { type: 'button', class: 'btn', onClick: () => { start(); stage.draw(); meters.draw(); } }, days > 1 ? { en: 'Open another day', bn: 'আরেকটা দিন দোকান খুলুন' } : { en: 'Open the shop again tomorrow', bn: 'কাল আবার দোকান খুলুন' }));
    }

    root.append(
      bubble({ en: 'In a market, your name is your capital. Every weight, receipt and promise either adds to it or spends it.', bn: 'বাজারে আপনার নামই আপনার পুঁজি। প্রতিটা মাপ, রসিদ আর কথা হয় সেই পুঁজি বাড়ায়, নয়তো খরচ করে।' }, { en: 'Coach', bn: 'কোচ' }),
      meters, stage
    );
  },
  learn: {
    en: '<p>A halal business is not only about what you sell, but how. Give <b>full weight and measure</b>, and tell buyers about any <b>defect</b> before they pay. Hiding a fault, however small, is cheating. The hadiths below are about exactly this. No bribes or secret kickbacks when you manage someone else\'s money, and no false or backdated receipts, even as a favour.</p><p>Keep <b>clear records</b>: write every sale, every baki and every deal with a supplier or partner, with the price, the amount and the date. Then be <b>lenient</b>: give time to a customer who is struggling, without any extra charge, which would be riba. Make returns easy. The verse and hadith below are about this kind of softness. Over time, it is also what keeps a shop full.</p>',
    bn: '<p>হালাল ব্যবসা শুধু কী বেচছেন তা নয়, কীভাবে বেচছেন তা-ও। <b>পুরো মাপ আর ওজন</b> দিন, আর টাকা নেওয়ার আগে পণ্যের <b>দোষ</b> থাকলে ক্রেতাকে জানান। দোষ লুকানো, তা যত ছোটই হোক, প্রতারণা। নিচের হাদিসগুলো ঠিক এই নিয়েই। অন্যের টাকা সামলালে কোনো ঘুষ বা গোপন কমিশন নয়, আর অনুরোধে হলেও মিথ্যা বা পেছনের তারিখের রসিদ নয়।</p><p><b>পরিষ্কার হিসাব</b> রাখুন: প্রতিটা বিক্রি, প্রতিটা বাকি, আর সাপ্লায়ার বা অংশীদারের সাথে প্রতিটা চুক্তি দাম, পরিমাণ আর তারিখসহ লিখে রাখুন। আর হোন <b>নরম</b>: কষ্টে থাকা ক্রেতাকে সময় দিন, কোনো বাড়তি ছাড়া, কারণ বাড়তি নিলে তা সুদ। ফেরত নেওয়া সহজ রাখুন। নিচের আয়াত আর হাদিস এই কোমলতা নিয়েই। সময়ের সাথে এটাই দোকানকে ভরিয়ে রাখে।</p>'
  },
  checks: [
    (R) => {
      const g = R.pick([20, 25, 40, 50]); const kg = R.pick([100, 200, 400]); const pr = R.pick([60, 80, 120, 150]);
      const extra = Math.round(g / 1000 * kg * pr);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A shop\'s scale reads {g} g heavy on every kilo. In a month it sells {k} kg of lentils at {p} a kilo.', bn: 'একটা দোকানের পাল্লা প্রতি কেজিতে {g} গ্রাম বেশি দেখায়। মাসে বিক্রি হয় {k} কেজি ডাল, কেজি {p}।' }, { g, k: kg, p: money(pr) }),
        ask: { en: 'How much extra do customers pay in that month, in taka, for lentils they never got?', bn: 'যে ডাল ক্রেতারা পাননি, তার জন্য সেই মাসে তারা মোট কত টাকা বেশি দিলেন?' },
        answer: extra, tolerance: 1,
        why: L({ en: '{g} g × {k} kg = {w} kg missing. {w} kg × {p} = {e}. A "tiny" error takes real money from people every month.', bn: '{g} গ্রাম × {k} কেজি = {w} কেজি কম। {w} কেজি × {p} = {e}। "সামান্য" ভুল প্রতি মাসে মানুষের আসল টাকা নিয়ে নেয়।' }, { g, k: kg, w: g * kg / 1000, p: money(pr), e: money(extra) })
      };
    },
    (R) => {
      const a = R.person(); const pr = R.int(8, 18) * 1000;
      return {
        kind: { en: 'Which is honest?', bn: 'কোনটা সৎ?' },
        story: L({ en: '{a} is selling a used phone for {p}. The battery only lasts half a day, and the buyer can\'t tell by looking.', bn: '{a} একটা পুরোনো ফোন {p}-এ বিক্রি করছেন। ব্যাটারি টেকে মাত্র আধা দিন, দেখে বোঝার উপায় নেই।' }, { a, p: money(pr) }),
        ask: L({ en: 'What should {a} do?', bn: '{a}-এর কী করা উচিত?' }, { a }),
        options: [
          { text: { en: 'Tell the buyer about the battery and price it fairly', bn: 'ব্যাটারির কথা জানিয়ে ন্যায্য দাম চাওয়া' }, ok: true },
          { text: { en: 'Charge it to 100% before the buyer comes', bn: 'ক্রেতা আসার আগে ১০০% চার্জ দিয়ে রাখা' } },
          { text: { en: 'Say nothing, since the buyer didn\'t ask', bn: 'কিছু না বলা, ক্রেতা তো জিজ্ঞেস করেননি' } },
          { text: { en: 'Add a "no returns" note and hope for the best', bn: '"ফেরত হবে না" লিখে দিয়ে আশায় থাকা' } }
        ],
        why: { en: 'A seller must tell a defect the buyer can\'t see. Hiding it, or dressing it up, is cheating, even if the buyer never finds out.', bn: 'ক্রেতা যে দোষ দেখতে পান না, বিক্রেতাকে তা জানাতেই হবে। লুকালে বা ঢেকে দিলে তা প্রতারণা, ক্রেতা কখনো টের না পেলেও।' }
      };
    },
    (R) => {
      const a = R.person(); const amt = R.int(4, 15) * 100;
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{a} owes a shop {m} and can\'t pay until next month because of a family illness.', bn: 'পরিবারে অসুখের কারণে {a} একটা দোকানে {m} দেনা পরের মাসের আগে শোধ করতে পারছেন না।' }, { a, m: money(amt) }),
        ask: { en: 'Which response by the shopkeeper is not allowed?', bn: 'দোকানির কোন প্রতিক্রিয়াটা জায়েজ নয়?' },
        options: [
          { text: { en: '"Fine, but it will be ৳100 more next month."', bn: '"ঠিক আছে, তবে পরের মাসে ৳১০০ বেশি দিতে হবে।"' }, ok: true },
          { text: { en: '"Take your time. I\'ll note the date in the book."', bn: '"সময় নিন। আমি খাতায় তারিখটা লিখে রাখছি।"' } },
          { text: { en: '"Pay what you can now and the rest next month."', bn: '"এখন যা পারেন দিন, বাকিটা পরের মাসে।"' } },
          { text: { en: '"Forget half of it. Get well soon."', bn: '"অর্ধেকটা মাফ। তাড়াতাড়ি সুস্থ হোন।"' } }
        ],
        why: { en: 'Any extra charged for more time on a debt is riba. Giving time, or forgiving part of it, is the kind way. The verse below is about this.', bn: 'দেনায় বেশি সময় দেওয়ার বিনিময়ে যেকোনো বাড়তি নেওয়া সুদ। সময় দেওয়া বা কিছুটা মাফ করে দেওয়াই দয়ার পথ। নিচের আয়াতটা এ নিয়েই।' }
      };
    },
    (R) => {
      const a = R.person(); const k = R.int(3, 10) * 100;
      return {
        kind: { en: 'What is this?', bn: 'এটা কী?' },
        story: L({ en: '{a} buys stock for the company. A supplier sends {a} {m} on bKash "as thanks" after every big order.', bn: '{a} অফিসের জন্য মাল কেনেন। প্রতিটা বড় অর্ডারের পর এক সাপ্লায়ার "ধন্যবাদ" হিসেবে {a}-কে বিকাশে {m} পাঠান।' }, { a, m: money(k) }),
        ask: { en: 'What is the right name and the right move?', bn: 'এর ঠিক নাম কী, আর ঠিক কাজ কোনটা?' },
        options: [
          { text: { en: 'A kickback; refuse it and tell the employer', bn: 'এটা কমিশন বা ঘুষ; ফিরিয়ে দিয়ে অফিসকে জানানো' }, ok: true },
          { text: { en: 'A gift; keeping it is fine', bn: 'উপহার; রেখে দেওয়াই যায়' } },
          { text: { en: 'A bonus; it is part of the salary', bn: 'বোনাস; এটা বেতনেরই অংশ' } },
          { text: { en: 'Sadaqah from the supplier', bn: 'সাপ্লায়ারের পক্ষ থেকে সদকা' } }
        ],
        why: { en: 'Money a supplier gives the buyer for choosing them is a kickback. It belongs to the employer\'s deal, and taking it betrays their trust.', bn: 'বেছে নেওয়ার বিনিময়ে সাপ্লায়ার ক্রেতাকে যে টাকা দেন, তা ঘুষ। সেটা মালিকের চুক্তির হক, নিজে নিলে বিশ্বাসের খেয়ানত।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a);
      return {
        kind: { en: 'What would have helped?', bn: 'কী থাকলে ভালো হতো?' },
        story: L({ en: '{a} and {b} started a juice stall together on a handshake. Six months later they argue about who put in more and how to split the profit.', bn: '{a} আর {b} শুধু হাত মিলিয়ে একসাথে জুসের দোকান শুরু করেছিলেন। ছয় মাস পর ঝগড়া, কে বেশি টাকা দিয়েছেন আর লাভ কীভাবে ভাগ হবে।' }, { a, b }),
        ask: { en: 'What would have prevented this?', bn: 'কী থাকলে এটা এড়ানো যেত?' },
        options: [
          { text: { en: 'A written deal: money in, roles, profit ratio, what happens on a loss', bn: 'লিখিত চুক্তি: কে কত দিলেন, কার কী দায়িত্ব, লাভের অনুপাত, লোকসান হলে কী' }, ok: true },
          { text: { en: 'A bigger stall with more customers', bn: 'আরও বেশি ক্রেতাসহ বড় দোকান' } },
          { text: { en: 'Splitting all profit 50/50 no matter what', bn: 'যা-ই হোক, সব লাভ ৫০/৫০ ভাগ' } },
          { text: { en: 'Letting the older friend decide everything', bn: 'বড় বন্ধুকেই সব সিদ্ধান্ত নিতে দেওয়া' } }
        ],
        why: { en: 'Memories differ, paper doesn\'t. Writing a deal down at the start keeps both the money and the friendship safe.', bn: 'মানুষের মনে রাখা আলাদা হয়, কাগজ বদলায় না। শুরুতেই চুক্তি লিখে রাখলে টাকাও নিরাপদ, বন্ধুত্বও।' }
      };
    },
    (R) => {
      const open = R.int(10, 30) * 100, sales = R.int(40, 120) * 100, paid = R.int(10, 30) * 100, baki = R.int(2, 8) * 100;
      const close = open + sales - baki - paid;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Count the cash', bn: 'ক্যাশ মিলান' },
        story: L({ en: 'The cash box had {o} in the morning. Today\'s sales were {s}, but {b} of that was on baki (not paid yet). You paid a supplier {p} in cash.', bn: 'সকালে ক্যাশবাক্সে ছিল {o}। আজকের বিক্রি {s}, তবে এর মধ্যে {b} বাকিতে (এখনো পাওয়া যায়নি)। এক সাপ্লায়ারকে নগদ দিলেন {p}।' }, { o: money(open), s: money(sales), b: money(baki), p: money(paid) }),
        ask: { en: 'How much cash should be in the box now?', bn: 'এখন ক্যাশবাক্সে কত টাকা থাকার কথা?' },
        answer: close, tolerance: 0,
        why: L({ en: '{o} + {s} − {b} − {p} = {c}. If the box shows less, write the real number and find the gap. Don\'t change the book.', bn: '{o} + {s} − {b} − {p} = {c}। বাক্সে কম থাকলে আসল অঙ্কটাই লিখুন, ফাঁকটা খুঁজুন। খাতা বদলাবেন না।' }, { o: money(open), s: money(sales), b: money(baki), p: money(paid), c: money(close) })
      };
    }
  ]
};
