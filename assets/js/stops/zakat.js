import { h, area, pills, range, bar, stats, say, bubble, sorter } from '../core/ui.js';
import { L, money, num, R } from '../core/lib.js';

const GOLD_NISAB = 87.48, SILVER_NISAB = 612.36; // grams: 7.5 and 52.5 tola (bhori)
const RATE = 0.025;

function makeItems() {
  const g = R.int(4, 16);
  const base = [
    { key: 'cash', bin: 'count', v: R.int(5, 25) * 1000, label: { en: 'Cash in hand: {v}', bn: 'হাতে নগদ: {v}' }, why: { en: 'Cash counts.', bn: 'নগদ টাকা হিসাবে আসে।' } },
    { key: 'acct', bin: 'count', v: R.int(20, 120) * 1000, label: { en: 'In a plain account with no interest: {v}', bn: 'সুদ ছাড়া সাধারণ অ্যাকাউন্টে: {v}' }, why: { en: 'Savings count, wherever you keep them.', bn: 'সঞ্চয় যেখানেই রাখুন, হিসাবে আসে।' } },
    { key: 'gold', bin: 'count', g, label: { en: 'Gold jewellery: {g} g', bn: 'সোনার গয়না: {g} গ্রাম' }, why: { en: 'In the Hanafi school, which most people in Bangladesh follow, gold jewellery counts even if it is worn. Some other schools do not count jewellery worn every day.', bn: 'বাংলাদেশে অধিকাংশ মানুষ যে হানাফি মাযহাব মানেন, তাতে পরা হলেও সোনার গয়না হিসাবে আসে। অন্য কিছু মাযহাবে নিয়মিত পরার গয়না ধরা হয় না।' } },
    { key: 'debt', bin: 'minus', v: R.int(5, 20) * 1000, label: { en: 'A debt you owe, due this month: {v}', bn: 'আপনার দেনা, এ মাসেই শোধ করতে হবে: {v}' }, why: { en: 'Debts due now are usually taken off first.', bn: 'এখনই শোধ করতে হবে এমন দেনা সাধারণত আগে বাদ দেওয়া হয়।' } },
    { key: 'bike', bin: 'no', v: R.int(12, 20) * 10000, label: { en: 'The motorbike you ride to work: {v}', bn: 'কাজে যাওয়ার মোটরসাইকেল: {v}' }, why: { en: 'Things for personal use, like your vehicle, are not counted.', bn: 'ব্যক্তিগত ব্যবহারের জিনিস, যেমন নিজের বাহন, হিসাবে আসে না।' } },
    { key: 'laptop', bin: 'no', v: R.int(5, 9) * 10000, label: { en: 'Your laptop for study and work: {v}', bn: 'পড়া আর কাজের ল্যাপটপ: {v}' }, why: { en: 'Tools you use yourself are not counted.', bn: 'নিজে ব্যবহার করেন এমন যন্ত্রপাতি হিসাবে আসে না।' } }
  ];
  const extra = R.shuffle([
    { key: 'stock', bin: 'count', v: R.int(15, 60) * 1000, label: { en: 'Clothes stock in your online shop, at sale price: {v}', bn: 'অনলাইন দোকানের কাপড়ের স্টক, বিক্রয়মূল্যে: {v}' }, why: { en: 'Goods kept for sale count, at what they would sell for.', bn: 'বিক্রির জন্য রাখা পণ্য হিসাবে আসে, বিক্রয়মূল্যে।' } },
    { key: 'shares', bin: 'count', v: R.int(10, 50) * 1000, label: { en: 'Halal shares, market value: {v}', bn: 'হালাল শেয়ার, বাজারমূল্যে: {v}' }, why: { en: 'Shares count. Scholars give different methods for shares held long term, so ask about your case.', bn: 'শেয়ার হিসাবে আসে। দীর্ঘ মেয়াদে রাখা শেয়ারের হিসাবে আলেমরা ভিন্ন ভিন্ন পদ্ধতি বলেন, তাই নিজের ক্ষেত্রে জেনে নিন।' } },
    { key: 'owed', bin: 'count', v: R.int(3, 15) * 1000, label: { en: 'Money a friend owes you and will repay: {v}', bn: 'বন্ধুর কাছে পাওনা, যা সে ফেরত দেবে: {v}' }, why: { en: 'A loan you expect back is still your wealth. Many pay on it each year; some wait until it comes back.', bn: 'যে ধার ফেরত পাবেন বলে আশা করেন, তা আপনারই সম্পদ। অনেকে প্রতি বছর এর যাকাত দেন, কেউ কেউ ফেরত আসা পর্যন্ত অপেক্ষা করেন।' } }
  ]).slice(0, 2);
  return R.shuffle([...base, ...extra]).map((it) => ({ ...it, label: L(it.label, { v: it.v ? money(it.v) : '', g: it.g || 0 }) }));
}

export default {
  id: 'zakat',
  sources: ['zakat_yemen', 'quran_9_60'],
  scholar: true,
  story: {
    en: 'A year after your first job, you sit down with a cup of tea and everything you own. Sort out what counts for zakat, then do the math.',
    bn: 'প্রথম চাকরির এক বছর পর এক কাপ চা নিয়ে বসলেন, সামনে আপনার সব সম্পদ। কোনটা যাকাতের হিসাবে আসে বাছাই করুন, তারপর হিসাবটা করে ফেলুন।'
  },
  play(root, api) {
    const items = makeItems();
    let sorted = false, score = null, gold = 15000, silver = 250, basis = 'silver', hawl = null, gave = false;

    const calc = area(() => {
      if (!sorted) return null;
      const goldItem = items.find((i) => i.key === 'gold');
      const counted = items.filter((i) => i.bin === 'count').reduce((a, i) => a + (i.key === 'gold' ? i.g * gold : i.v), 0);
      const minus = items.filter((i) => i.bin === 'minus').reduce((a, i) => a + i.v, 0);
      const net = Math.max(0, counted - minus);
      const nisab = Math.round(basis === 'silver' ? SILVER_NISAB * silver : GOLD_NISAB * gold);
      const other = Math.round(basis === 'silver' ? GOLD_NISAB * gold : SILVER_NISAB * silver);
      const above = net >= nisab;
      const due = above && hawl === 'yes' ? Math.round(net * RATE) : 0;
      let verdict;
      if (!above) verdict = say(null, L({ en: 'Your net wealth {n} is below this nisab of {s}. No zakat is due on it this year. Sadaqah is always open.', bn: 'আপনার নিট সম্পদ {n}, এই নিসাব {s}-এর নিচে। এ বছর এর ওপর যাকাত ফরজ নয়। তবে সদকার দরজা সবসময় খোলা।' }, { n: money(net), s: money(nisab) }));
      else if (hawl == null) verdict = say(null, { en: 'You are above the nisab. One more question: has your wealth stayed above it for a full lunar year?', bn: 'আপনি নিসাবের ওপরে। আর একটা প্রশ্ন: আপনার সম্পদ কি পুরো এক চান্দ্র বছর নিসাবের ওপরে ছিল?' });
      else if (hawl === 'no') verdict = say(null, { en: 'Not due yet. Note the date you first crossed the nisab, and check again when a full lunar year has passed.', bn: 'এখনো ফরজ হয়নি। যেদিন প্রথম নিসাব ছুঁয়েছেন, তারিখটা লিখে রাখুন, আর পুরো এক চান্দ্র বছর পার হলে আবার হিসাব করুন।' });
      else verdict = say(true, L({ en: 'Zakat due: 2.5% of {n} is {z}. That money now belongs to the people named in the verse below.', bn: 'যাকাত ফরজ: {n}-এর ২.৫% হলো {z}। এই টাকা এখন নিচের আয়াতে উল্লেখিত মানুষদের প্রাপ্য।' }, { n: money(net), z: money(due) }));
      return h('div', { class: 'stack' },
        score ? say(score.r === score.n, L({ en: 'You sorted {r} of {n} right. The math below uses the right box for each item.', bn: '{n}টির মধ্যে {r}টি ঠিক বাক্সে। নিচের হিসাবে প্রতিটি জিনিস সঠিক বাক্স ধরেই করা হয়েছে।' }, { r: score.r, n: score.n })) : null,
        h('p', { class: 'step' }, { en: '2. Enter today\'s prices per gram', bn: '২. আজকের প্রতি গ্রামের দাম দিন' }),
        h('p', { class: 'muted' }, { en: 'The starting prices are made up for this game. Check today\'s market price, for the purity of your gold, before you pay.', bn: 'শুরুর দামগুলো খেলার জন্য বানানো। যাকাত দেওয়ার আগে আজকের বাজারদর দেখে নিন, আপনার সোনার মান অনুযায়ী।' }),
        range({ label: { en: 'Gold, per gram', bn: 'সোনা, প্রতি গ্রাম' }, min: 8000, max: 30000, step: 100, value: gold, fmt: money, onInput: (v) => { gold = v; calc.draw(); } }),
        range({ label: { en: 'Silver, per gram', bn: 'রুপা, প্রতি গ্রাম' }, min: 100, max: 600, step: 5, value: silver, fmt: money, onInput: (v) => { silver = v; calc.draw(); } }),
        h('p', { class: 'step' }, { en: '3. Which nisab will you use?', bn: '৩. কোন নিসাব ধরবেন?' }),
        pills({ cols: 2, value: basis, options: [
          { value: 'silver', label: L({ en: 'Silver: {g} g', bn: 'রুপা: {g} গ্রাম' }, { g: num(SILVER_NISAB) }) },
          { value: 'gold', label: L({ en: 'Gold: {g} g', bn: 'সোনা: {g} গ্রাম' }, { g: num(GOLD_NISAB) }) }
        ], onChange: (v) => { basis = v; calc.draw(); } }),
        say(null, { en: 'Many scholars in South Asia use the silver nisab for cash and mixed wealth, because it is lower and so more poor people are helped. Others use the gold nisab. Ask a scholar you trust.', bn: 'দক্ষিণ এশিয়ার অনেক আলেম নগদ ও মিশ্র সম্পদে রুপার নিসাব ধরেন, কারণ এটা কম, ফলে বেশি গরিব মানুষ উপকার পান। অন্যরা সোনার নিসাব ধরেন। আপনার আস্থাভাজন আলেমের কাছে জেনে নিন।' }),
        h('p', { class: 'step' }, { en: '4. Has it stayed above the nisab for a full lunar year (hawl)?', bn: '৪. পুরো এক চান্দ্র বছর (হাওল) কি নিসাবের ওপরে ছিল?' }),
        pills({ cols: 2, value: hawl, options: [
          { value: 'yes', label: { en: 'Yes, a full lunar year', bn: 'হ্যাঁ, পুরো এক চান্দ্র বছর' } },
          { value: 'no', label: { en: 'Not yet', bn: 'এখনো না' } }
        ], onChange: (v) => { hawl = v; calc.draw(); } }),
        stats([
          { label: { en: 'Counted wealth', bn: 'হিসাবে আসা সম্পদ' }, value: money(counted), tone: 'sky' },
          { label: { en: 'Minus debts due', bn: 'বাদ: পরিশোধযোগ্য দেনা' }, value: money(minus), tone: 'coral' },
          { label: { en: 'Net zakatable', bn: 'নিট যাকাতযোগ্য' }, value: money(net), tone: 'violet' },
          { label: { en: 'Zakat due', bn: 'ফরজ যাকাত' }, value: money(due), tone: 'mint' }
        ]),
        goldItem ? h('p', { class: 'muted' }, L({ en: 'Your gold: {g} g × {p} = {v}', bn: 'আপনার সোনা: {g} গ্রাম × {p} = {v}' }, { g: goldItem.g, p: money(gold), v: money(goldItem.g * gold) })) : null,
        bar({ label: { en: 'Your net wealth', bn: 'আপনার নিট সম্পদ' }, value: money(net), frac: net / Math.max(net, nisab), tone: above ? 'mint' : 'amber' }),
        bar({ label: { en: 'The nisab you picked', bn: 'আপনার বেছে নেওয়া নিসাব' }, value: money(nisab), frac: nisab / Math.max(net, nisab), tone: 'sky' }),
        h('p', { class: 'muted' }, L({ en: 'For comparison, the other nisab today is {o}.', bn: 'তুলনার জন্য, আজ অন্য নিসাবটি হলো {o}।' }, { o: money(other) })),
        verdict);
    });

    root.append(
      bubble({ en: 'Zakat is not a fee. It is the share of the poor that was always inside your wealth.', bn: 'যাকাত কোনো ফি নয়। এটা গরিবের সেই অংশ, যা সবসময়ই আপনার সম্পদের ভেতরে ছিল।' }, { en: 'Coach', bn: 'কোচ' }),
      h('p', { class: 'step' }, { en: '1. Sort everything you own', bn: '১. আপনার সব সম্পদ বাছাই করুন' }),
      sorter({
        items,
        bins: [
          { id: 'count', label: { en: 'Counts for zakat', bn: 'যাকাতের হিসাবে আসে' } },
          { id: 'no', label: { en: 'Not counted', bn: 'হিসাবে আসে না' } },
          { id: 'minus', label: { en: 'Take it off', bn: 'বাদ দিন' } }
        ],
        onDone: (r, n) => { score = { r, n }; sorted = true; calc.draw(); if (!gave) { gave = true; api.done(); } }
      }),
      calc
    );
  },
  learn: {
    en: '<p><b>Zakat</b> is a duty on a Muslim whose zakatable wealth stays at or above the <b>nisab</b> for a full lunar year, called the <b>hawl</b>. You pay <b>2.5%</b> of that wealth. It counts cash, savings in any account, gold and silver, goods kept for sale, shares, and money owed to you that you expect back. Your home, your vehicle, clothes, furniture and the tools you use yourself are not counted. Debts due now are usually taken off first. The hadith below is about this duty.</p><p>The nisab is set by <b>gold, 87.48 g (7.5 bhori)</b>, or <b>silver, 612.36 g (52.5 bhori)</b>. Prices change every day, so check today\'s price. Many scholars in South Asia use the silver nisab for cash and mixed wealth, since it helps more poor people; others use gold. Details for jewellery, shares and loans differ between schools, so ask a scholar you trust about your own case. Who may receive zakat is named in the verse below. It cannot go to your own parents or children, whom you already support.</p>',
    bn: '<p><b>যাকাত</b> ফরজ হয় সেই মুসলিমের ওপর, যার যাকাতযোগ্য সম্পদ পুরো এক চান্দ্র বছর <b>নিসাব</b> বা তার বেশি থাকে। এই এক বছরকে বলে <b>হাওল</b>। সেই সম্পদের <b>২.৫%</b> দিতে হয়। হিসাবে আসে নগদ টাকা, যেকোনো অ্যাকাউন্টের সঞ্চয়, সোনা-রুপা, বিক্রির জন্য রাখা পণ্য, শেয়ার, আর এমন পাওনা যা ফেরত পাবেন বলে আশা করেন। বসতবাড়ি, নিজের বাহন, কাপড়চোপড়, আসবাব আর নিজে ব্যবহার করেন এমন যন্ত্রপাতি হিসাবে আসে না। এখনই শোধ করতে হবে এমন দেনা সাধারণত আগে বাদ দেওয়া হয়। নিচের হাদিসটি এই ফরজ নিয়ে।</p><p>নিসাব ঠিক হয় <b>সোনা, ৮৭.৪৮ গ্রাম (সাড়ে ৭ ভরি)</b>, অথবা <b>রুপা, ৬১২.৩৬ গ্রাম (সাড়ে ৫২ ভরি)</b> দিয়ে। দাম প্রতিদিন বদলায়, তাই আজকের দাম দেখে নিন। দক্ষিণ এশিয়ার অনেক আলেম নগদ ও মিশ্র সম্পদে রুপার নিসাব ধরেন, কারণ এতে বেশি গরিব মানুষ উপকার পান; অন্যরা সোনার নিসাব ধরেন। গয়না, শেয়ার আর পাওনার খুঁটিনাটিতে মাযহাবভেদে মত আলাদা, তাই নিজের বিষয়টি আস্থাভাজন আলেমের কাছে জেনে নিন। কারা যাকাত পাবেন, তা নিচের আয়াতে বলা আছে। নিজের মা-বাবা বা সন্তানকে যাকাত দেওয়া যায় না, কারণ তাদের ভরণপোষণ তো আপনার দায়িত্বেই।</p>'
  },
  checks: [
    (R) => {
      const p = R.person(); const n = R.int(5, 30) * 8000;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{p}\'s net zakatable wealth is {n}. It has stayed above the nisab for a full lunar year.', bn: '{p}-এর নিট যাকাতযোগ্য সম্পদ {n}। পুরো এক চান্দ্র বছর তা নিসাবের ওপরে ছিল।' }, { p, n: money(n) }),
        ask: { en: 'How much zakat is due, in taka?', bn: 'কত টাকা যাকাত ফরজ?' },
        answer: n * RATE, tolerance: 1,
        why: L({ en: '2.5% of {n} is {z}. A quick way: divide by 40.', bn: '{n}-এর ২.৫% হলো {z}। সহজ উপায়: ৪০ দিয়ে ভাগ করুন।' }, { n: money(n), z: money(n * RATE) })
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'What counts?', bn: 'কোনটা হিসাবে আসে?' },
        story: L({ en: '{p} is working out zakat for the year.', bn: '{p} এ বছরের যাকাতের হিসাব করছেন।' }, { p }),
        ask: { en: 'Which of these counts toward zakat?', bn: 'এর মধ্যে কোনটা যাকাতের হিসাবে আসে?' },
        options: [
          { text: R.pick([{ en: 'Goods in an online shop waiting to be sold', bn: 'অনলাইন দোকানে বিক্রির অপেক্ষায় থাকা পণ্য' }, { en: 'Savings kept in a plain account', bn: 'সাধারণ অ্যাকাউন্টে রাখা সঞ্চয়' }, { en: 'Gold coins kept at home', bn: 'বাসায় রাখা সোনার কয়েন' }]), ok: true },
          { text: { en: 'The motorbike they ride to work', bn: 'কাজে যাওয়ার মোটরসাইকেল' } },
          { text: { en: 'The flat the family lives in', bn: 'পরিবার যে ফ্ল্যাটে থাকে' } },
          { text: { en: 'A laptop used for work', bn: 'কাজের জন্য ব্যবহৃত ল্যাপটপ' } }
        ],
        why: { en: 'Zakat is on wealth that is kept or traded: cash, savings, gold and silver, goods for sale. Things for personal use, like your home and vehicle, are not counted.', bn: 'যাকাত হয় জমানো বা ব্যবসার সম্পদে: নগদ, সঞ্চয়, সোনা-রুপা, বিক্রির পণ্য। ব্যক্তিগত ব্যবহারের জিনিস, যেমন বাড়ি আর বাহন, হিসাবে আসে না।' }
      };
    },
    (R) => {
      const p = R.person(); const m = R.int(3, 9);
      return {
        kind: { en: 'Is it due yet?', bn: 'এখনই কি ফরজ?' },
        story: L({ en: '{p}\'s savings crossed the nisab for the first time {m} months ago and have stayed above it.', bn: '{p}-এর সঞ্চয় {m} মাস আগে প্রথমবার নিসাব ছুঁয়েছে, আর তখন থেকে তার ওপরেই আছে।' }, { p, m }),
        ask: { en: 'Is zakat due now?', bn: 'এখন কি যাকাত ফরজ?' },
        options: [
          { text: { en: 'Not yet. It is due once a full lunar year has passed above the nisab', bn: 'এখনো না। নিসাবের ওপরে পুরো এক চান্দ্র বছর পার হলে ফরজ হবে' }, ok: true },
          { text: { en: 'Yes, from the day it crossed the nisab', bn: 'হ্যাঁ, নিসাব ছোঁয়ার দিন থেকেই' } },
          { text: { en: 'Only after five years above the nisab', bn: 'নিসাবের ওপরে পাঁচ বছর থাকলে তবেই' } }
        ],
        why: { en: 'Zakat waits for the hawl, a full lunar year above the nisab. Note the date you crossed it, and you will know when to pay.', bn: 'যাকাতের জন্য হাওল লাগে, মানে নিসাবের ওপরে পুরো এক চান্দ্র বছর। যেদিন নিসাব ছুঁয়েছেন তারিখটা লিখে রাখুন, তাহলেই বুঝবেন কবে দিতে হবে।' }
      };
    },
    (R) => {
      const p = R.person(); const s = R.int(20, 50) * 10000; const sp = 250, gp = 15000;
      return {
        kind: { en: 'Silver or gold nisab?', bn: 'রুপা নাকি সোনার নিসাব?' },
        story: L({ en: '{p} has {s} in savings and nothing else. Today the silver nisab is about {a} and the gold nisab about {b}.', bn: '{p}-এর সঞ্চয় {s}, আর কিছু নেই। আজ রুপার নিসাব প্রায় {a}, আর সোনার নিসাব প্রায় {b}।' }, { p, s: money(s), a: money(Math.round(SILVER_NISAB * sp)), b: money(Math.round(GOLD_NISAB * gp)) }),
        ask: { en: 'Which is right, once a full lunar year has passed?', bn: 'পুরো এক চান্দ্র বছর পার হলে কোনটা ঠিক?' },
        options: [
          { text: { en: 'By the silver nisab zakat is due, by the gold nisab it is not; many South Asian scholars use silver for cash', bn: 'রুপার নিসাবে যাকাত ফরজ, সোনার নিসাবে নয়; দক্ষিণ এশিয়ার অনেক আলেম নগদে রুপা ধরেন' }, ok: true },
          { text: { en: 'Zakat is due by both nisabs', bn: 'দুই নিসাবেই যাকাত ফরজ' } },
          { text: { en: 'No zakat, because zakat is only on gold', bn: 'যাকাত নেই, কারণ যাকাত শুধু সোনায়' } },
          { text: { en: 'No zakat, because savings are never counted', bn: 'যাকাত নেই, কারণ সঞ্চয় কখনো হিসাবে আসে না' } }
        ],
        why: { en: 'The silver nisab is much lower, so more people pay and more of the poor are helped. That is why many scholars here use it for cash. Others use gold. Ask a scholar you trust.', bn: 'রুপার নিসাব অনেক কম, তাই বেশি মানুষ যাকাত দেন আর বেশি গরিব মানুষ উপকার পান। এ কারণেই এ অঞ্চলের অনেক আলেম নগদে রুপার নিসাব ধরেন। অন্যরা সোনা ধরেন। আস্থাভাজন আলেমের কাছে জেনে নিন।' }
      };
    },
    (R) => {
      const p = R.person(); const d = R.int(1, 5) * 4000; const net = R.int(8, 30) * 8000; const s = net + d;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Take off the debt', bn: 'দেনা বাদ দিন' },
        story: L({ en: '{p} has {s} in zakatable wealth, held above the nisab for a full lunar year, and owes {d} that is due this month.', bn: '{p}-এর যাকাতযোগ্য সম্পদ {s}, পুরো এক চান্দ্র বছর নিসাবের ওপরে, আর এ মাসেই শোধ করতে হবে এমন দেনা {d}।' }, { p, s: money(s), d: money(d) }),
        ask: { en: 'Taking off the debt first, how much zakat is due, in taka?', bn: 'আগে দেনা বাদ দিলে কত টাকা যাকাত ফরজ?' },
        answer: net * RATE, tolerance: 1,
        why: L({ en: '{s} − {d} = {n}. 2.5% of {n} is {z}.', bn: '{s} − {d} = {n}। {n}-এর ২.৫% হলো {z}।' }, { s: money(s), d: money(d), n: money(net), z: money(net * RATE) })
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Who can receive it?', bn: 'কে পেতে পারেন?' },
        story: L({ en: '{p} has worked out this year\'s zakat and wants to give it.', bn: '{p} এ বছরের যাকাতের হিসাব করেছেন, এখন দিতে চান।' }, { p }),
        ask: { en: 'Who can receive it?', bn: 'কে এটা পেতে পারেন?' },
        options: [
          { text: R.pick([{ en: 'A neighbour in debt they cannot pay off', bn: 'দেনায় ডুবে থাকা এক প্রতিবেশী, যিনি শোধ করতে পারছেন না' }, { en: 'A widow who cannot cover food and rent', bn: 'এক বিধবা, যিনি খাবার আর ভাড়ার খরচ চালাতে পারছেন না' }, { en: 'A traveller stranded with no money to get home', bn: 'টাকা ফুরিয়ে আটকে পড়া এক মুসাফির, যিনি বাড়ি ফিরতে পারছেন না' }]), ok: true },
          { text: { en: 'Their own father, whom they already support', bn: 'নিজের বাবা, যার ভরণপোষণ তিনি আগে থেকেই করেন' } },
          { text: { en: 'A wealthy cousin who wants a new car', bn: 'ধনী এক কাজিন, যিনি নতুন গাড়ি চান' } },
          { text: { en: 'Their shop staff, as this month\'s salary', bn: 'নিজের দোকানের কর্মচারী, এ মাসের বেতন হিসেবে' } }
        ],
        why: { en: 'Zakat is for people in real need, such as the poor, the needy and those buried in debt they cannot pay. It cannot go to your own parents or children, to the rich, or towards wages you already owe.', bn: 'যাকাত সত্যিকারের অভাবী মানুষের জন্য, যেমন গরিব, নিঃস্ব, আর এমন দেনাগ্রস্ত যিনি শোধ করতে পারছেন না। নিজের মা-বাবা বা সন্তান, ধনী ব্যক্তি, কিংবা কর্মচারীর পাওনা বেতন মেটাতে যাকাত দেওয়া যায় না।' }
      };
    },
    (R) => {
      const sp = R.int(20, 60) * 10;
      const ans = Math.round(SILVER_NISAB * sp);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Today\'s nisab', bn: 'আজকের নিসাব' },
        story: L({ en: 'Suppose silver is {p} a gram today. The silver nisab is 612.36 g.', bn: 'ধরুন আজ রুপার দাম প্রতি গ্রাম {p}। রুপার নিসাব ৬১২.৩৬ গ্রাম।' }, { p: money(sp) }),
        ask: { en: 'What is the silver nisab in taka today? (round to the nearest taka)', bn: 'আজ রুপার নিসাব কত টাকা? (কাছাকাছি পূর্ণ টাকায়)' },
        answer: ans, tolerance: 2,
        why: L({ en: '612.36 × {p} ≈ {a}. Because prices move, the nisab in taka changes too. Check it on the day you work out your zakat.', bn: '৬১২.৩৬ × {p} ≈ {a}। দাম ওঠানামা করে বলে টাকায় নিসাবও বদলায়। যেদিন যাকাতের হিসাব করবেন, সেদিনের দামে দেখে নিন।' }, { p: money(sp), a: money(ans) })
      };
    }
  ]
};
