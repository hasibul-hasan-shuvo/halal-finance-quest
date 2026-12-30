import { h, area, bar, stats, say, bubble, sorter } from '../core/ui.js';
import { L, money, pct, num, R } from '../core/lib.js';

const START = 30000;
const YEARS = 5;
// Made-up numbers, only to show the pattern. Not a prediction.
const BIZ_YEARS = [9, -7, 12, 4, 10, -3, 14, 6];
const DIVIDEND = 3; // % paid each year and put back in
const TIPS = [
  { en: 'A tip group says "this share will fly next week!"', bn: 'একটা টিপস গ্রুপ বলছে, "এই শেয়ার আগামী সপ্তাহে উড়বে!"' },
  { en: 'A YouTuber shouts "last chance, buy before Friday!"', bn: 'এক ইউটিউবার চিৎকার করছেন, "শেষ সুযোগ, শুক্রবারের আগে কিনুন!"' },
  { en: 'A stranger in a chat promises "inside news, 3x for sure".', bn: 'চ্যাটে এক অচেনা লোক বলছেন, "ভেতরের খবর, নিশ্চিত ৩ গুণ"।' },
  { en: 'A friend of a friend "knows someone" at a company.', bn: 'বন্ধুর বন্ধু নাকি এক কোম্পানির "ভেতরের লোক চেনে"।' },
  { en: 'A Telegram group posts rocket emojis about one share.', bn: 'একটা টেলিগ্রাম গ্রুপে একটা শেয়ার নিয়ে রকেটের ইমোজি।' }
];
const MITU = { en: 'Patient Mitu', bn: 'ধৈর্যশীল মিতু' };
const SABBIR = { en: 'Tip-chasing Sabbir', bn: 'টিপসের পেছনে ছোটা সাব্বির' };

export default {
  id: 'not-gambling',
  sources: ['quran_5_90', 'gharar', 'not_own'],
  scholar: true,
  story: {
    en: 'Mitu and Sabbir start their first jobs with ৳30,000 each to invest. Mitu buys halal shares in many businesses and holds them. Sabbir chases tips and borrows to bet bigger. Watch five years go by.',
    bn: 'প্রথম চাকরিতে ঢুকে মিতু আর সাব্বির দুজনেরই বিনিয়োগের জন্য আছে ৳৩০,০০০। মিতু নানা ব্যবসার হালাল শেয়ার কিনে ধরে রাখেন। সাব্বির টিপসের পেছনে ছোটেন, আর বড় বাজি ধরতে ধার করেন। পাঁচ বছর কীভাবে যায়, দেখুন।'
  },
  play(root, api) {
    let s, simDone = false, sortDone = false, gave = false, runs = 0;
    const finish = () => { if (!gave && simDone && sortDone) { gave = true; api.done(); } };
    const reset = () => { s = { year: 0, mitu: START, sab: START, rows: [], biz: R.shuffle(BIZ_YEARS), hoursM: 0, hoursS: 0, wins: 0 }; };
    reset();

    const next = () => {
      if (s.year >= YEARS) return;
      const g = s.biz[s.year];
      const mBefore = s.mitu;
      s.mitu = Math.round(s.mitu * (1 + (g + DIVIDEND) / 100));
      const tip = R.pick(TIPS);
      let sabLine, sabPct = 0;
      if (s.sab < 3000) {
        sabLine = { en: 'Too little left to trade. Sabbir sits out the year, tired.', bn: 'ট্রেড করার মতো টাকা নেই। সাব্বির ক্লান্ত হয়ে বছরটা বসে থাকলেন।' };
      } else {
        // The share moves 25% up or down. Borrowing as much again doubles it, then interest and fees come off.
        const win = R.chance(0.4);
        sabPct = win ? 43 : -57;
        if (win) s.wins++;
        sabLine = win
          ? { en: 'Borrowed to double the bet, and it went up this time. +43% after interest and fees.', bn: 'ধার করে বাজি দ্বিগুণ করলেন, এবার দাম বাড়ল। সুদ আর ফি বাদে +৪৩%।' }
          : { en: 'Borrowed to double the bet, and it crashed. The loan and its interest still had to be paid. −57%.', bn: 'ধার করে বাজি দ্বিগুণ করলেন, দাম ধসে গেল। ঋণ আর তার সুদ তবু শোধ করতেই হলো। −৫৭%।' };
        s.sab = Math.max(0, Math.round(s.sab * (1 + sabPct / 100)));
      }
      s.hoursM += 6; s.hoursS += 400;
      s.year++;
      s.rows.push({ y: s.year, g, mitu: s.mitu, mGain: s.mitu - mBefore, sab: s.sab, tip, sabLine, sabPct });
      if (s.year >= YEARS) { simDone = true; runs++; }
      sim.draw(); ctrl.draw(); finish();
    };

    const sim = area(() => {
      const top = Math.max(START * 1.6, s.mitu, s.sab, ...s.rows.map((r) => Math.max(r.mitu, r.sab)));
      const nodes = [stats([
        { label: MITU, value: money(s.mitu), tone: 'mint' },
        { label: SABBIR, value: money(s.sab), tone: s.sab >= START ? 'amber' : 'coral' },
        { label: { en: 'Hours on screens (Mitu / Sabbir)', bn: 'স্ক্রিনে কাটানো ঘণ্টা (মিতু / সাব্বির)' }, value: L({ en: '{a} / {b}', bn: '{a} / {b}' }, { a: num(s.hoursM), b: num(s.hoursS) }), tone: 'violet' }
      ])];
      if (!s.rows.length) nodes.push(say(null, { en: 'Press "Next year" to start.', bn: 'শুরু করতে "পরের বছর" চাপুন।' }));
      for (const r of s.rows.slice().reverse()) {
        nodes.push(h('div', { class: 'tile stack' },
          h('b', null, L({ en: 'Year {y}', bn: 'বছর {y}' }, { y: r.y })),
          bar({ label: MITU, value: money(r.mitu), frac: r.mitu / top, tone: 'mint' }),
          h('span', { class: 'muted' }, L({ en: 'Mitu\'s businesses had a {g} year, plus a {d} dividend that went straight back in.', bn: 'তাঁর ব্যবসাগুলোর বছরটা গেল {g}, সাথে {d} লভ্যাংশ, যা তিনি আবার বিনিয়োগ করলেন।' }, { g: L({ en: '{s}{p}', bn: '{s}{p}' }, { s: r.g > 0 ? '+' : '', p: pct(r.g) }), d: pct(DIVIDEND) })),
          bar({ label: SABBIR, value: money(r.sab), frac: r.sab / top, tone: r.sabPct > 0 ? 'amber' : 'coral' }),
          h('span', { class: 'muted' }, r.tip, ' ', r.sabLine)));
      }
      if (s.year >= YEARS) {
        const lucky = s.sab > s.mitu;
        nodes.unshift(h('p', { class: 'big ' + (lucky ? 'bad' : 'ok') }, lucky
          ? L({ en: 'Sabbir got lucky: {w} wins in 5 years.', bn: 'সাব্বিরের ভাগ্য ভালো ছিল: ৫ বছরে {w}বার জিতেছেন।' }, { w: s.wins })
          : L({ en: 'Mitu ends with {m}. Sabbir ends with {s}.', bn: 'শেষে মিতুর আছে {m}, সাব্বিরের {s}।' }, { m: money(s.mitu), s: money(s.sab) })));
        nodes.splice(1, 0, say(null, lucky
          ? { en: 'Luck can win a few rounds. Play the same game with a thousand people, and most end up poorer, with the loan and its interest still to pay. Press "Run again" and watch.', bn: 'ভাগ্যে কয়েক দান জেতা যায়। একই খেলা হাজার জন খেললে বেশিরভাগই গরিব হয়ে যান, ঘাড়ে থাকে ঋণ আর তার সুদ। "আবার চালান" চেপে দেখুন।' }
          : { en: 'Mitu owned real businesses that made things and earned profit, and let time do the work. Sabbir mostly paid for hope, in money, in sleep and in interest on borrowed money.', bn: 'মিতু আসল ব্যবসার মালিক ছিলেন, যেগুলো জিনিস বানিয়ে লাভ করে, আর তিনি সময়কে কাজ করতে দিয়েছেন। সাব্বির বেশিরভাগ সময় দাম দিয়েছেন আশার জন্য: টাকায়, ঘুমে, আর ধারের টাকার সুদে।' }));
      }
      return h('div', { class: 'stack' }, nodes);
    });

    const ctrl = area(() => s.year >= YEARS
      ? h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onClick: () => { reset(); sim.draw(); ctrl.draw(); } }, { en: 'Run again', bn: 'আবার চালান' }),
        runs > 1 ? h('span', { class: 'muted' }, L({ en: 'Runs so far: {n}', bn: 'এ পর্যন্ত চালানো হয়েছে: {n}বার' }, { n: runs })) : null)
      : h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn primary', onClick: next }, L({ en: 'Next year ({y} of 5)', bn: 'পরের বছর (৫-এর মধ্যে {y})' }, { y: s.year + 1 }))));

    const IN = 'invest', MA = 'maysir', GH = 'gharar';
    const items = [
      { label: { en: 'A lottery ticket', bn: 'লটারির টিকিট' }, bin: MA, why: { en: 'You pay for a chance. A few win only because most lose. That is maysir.', bn: 'সুযোগের জন্য টাকা দেন। অল্প কয়েকজন জেতে, কারণ বেশিরভাগ হারে। এটাই জুয়া।' } },
      { label: { en: 'A cricket betting app', bn: 'ক্রিকেট বাজির অ্যাপ' }, bin: MA, why: { en: 'A stake on an outcome, and your win is someone else\'s loss. Maysir, however modern the app looks.', bn: 'ফলাফলের ওপর বাজি, আর আপনার জেতা মানে অন্যের হারা। অ্যাপ যত আধুনিকই হোক, এটা জুয়া।' } },
      { label: { en: 'Pay ৳100 to enter a draw for a motorbike', bn: '৳১০০ দিয়ে মোটরসাইকেলের লটারিতে নাম দেওয়া' }, bin: MA, why: { en: 'Everyone pays, luck picks one winner, and the rest lose their money. Maysir.', bn: 'সবাই টাকা দেয়, ভাগ্য একজনকে বেছে নেয়, বাকিরা টাকা হারায়। জুয়া।' } },
      { label: { en: 'Bet on whether a price goes up or down in 5 minutes', bn: '৫ মিনিটে দাম বাড়বে না কমবে, তার ওপর বাজি' }, bin: MA, why: { en: 'You own nothing. You only bet on a number moving. That is maysir dressed up as trading.', bn: 'আপনি কিছুরই মালিক নন। শুধু একটা সংখ্যার ওঠানামায় বাজি। ট্রেডিংয়ের পোশাকে জুয়া।' } },
      { label: { en: 'Buy shares in a halal business after reading its accounts', bn: 'হিসাব পড়ে একটা হালাল ব্যবসার শেয়ার কেনা' }, bin: IN, why: { en: 'You own part of a real business and share its profit and loss. That is investing.', bn: 'আপনি একটা আসল ব্যবসার আংশিক মালিক, তার লাভ-ক্ষতির ভাগীদার। এটাই বিনিয়োগ।' } },
      { label: { en: 'Buy gold jewellery, paid in full, and keep it', bn: 'পুরো দাম দিয়ে সোনার গয়না কিনে রেখে দেওয়া' }, bin: IN, why: { en: 'You own a real thing, paid and handed over on the spot. Its price swings, but nobody loses because you won.', bn: 'হাতে হাতে দাম দিয়ে একটা আসল জিনিসের মালিক হলেন। দাম ওঠানামা করে, কিন্তু আপনার লাভে কেউ হারে না।' } },
      { label: { en: 'A crypto coin from a "100x in a week" group', bn: '"এক সপ্তাহে ১০০ গুণ" গ্রুপের একটা ক্রিপ্টো কয়েন' }, bin: GH, why: { en: 'You cannot say what you are buying or what stands behind it. Scholars differ on crypto itself, but this much unknown is gharar, and the promise is a red flag.', bn: 'কী কিনছেন বা এর পেছনে কী আছে, আপনি বলতে পারেন না। ক্রিপ্টো নিয়ে আলেমদের মতভেদ আছে, তবে এত অজানা মানেই গারার, আর এই প্রতিশ্রুতি নিজেই বিপদসংকেত।' } },
      { label: { en: 'Sell shares you do not own, hoping to buy them back cheaper', bn: 'নিজের নয় এমন শেয়ার বেচা, পরে সস্তায় কিনে ফেরত দেওয়ার আশায়' }, bin: GH, why: { en: 'This is short selling: selling what you do not own. The hadith below is about selling what you do not have.', bn: 'একে বলে শর্ট সেলিং: যা আপনার নয়, তা বেচা। নিচের হাদিসটি নিজের কাছে নেই এমন জিনিস বেচা নিয়ে।' } },
      { label: { en: 'Pay now for a mango tree\'s crop before any fruit has formed', bn: 'গাছে মুকুলও আসেনি, এমন আমের ফলন এখনই কিনে নেওয়া' }, bin: GH, why: { en: 'Nobody knows if there will be a crop, or how much. The deal rests on the unknown. That is gharar.', bn: 'ফলন আদৌ হবে কি না, হলে কতটা, কেউ জানে না। চুক্তিটা দাঁড়িয়ে আছে অজানার ওপর। এটাই গারার।' } }
    ];
    const sortBox = sorter({
      items: R.shuffle(items),
      bins: [{ id: IN, label: { en: 'Investing', bn: 'বিনিয়োগ' } }, { id: MA, label: { en: 'Gambling (maysir)', bn: 'জুয়া (মাইসির)' } }, { id: GH, label: { en: 'Too uncertain (gharar)', bn: 'অতি অনিশ্চিত (গারার)' } }],
      onDone: (right, total) => { sortDone = true; sortMsg.replaceChildren(say(right === total, L({ en: 'You sorted {r} of {t} right.', bn: '{t}টির মধ্যে {r}টি ঠিক জায়গায় রেখেছেন।' }, { r: right, t: total }))); finish(); }
    });
    const sortMsg = h('div');

    root.append(
      bubble({ en: 'Investing means owning something real and sharing its result. Gambling means paying for a chance at someone else\'s money.', bn: 'বিনিয়োগ মানে আসল কিছুর মালিক হয়ে তার ফলাফলের ভাগ নেওয়া। জুয়া মানে অন্যের টাকা পাওয়ার সুযোগের জন্য টাকা দেওয়া।' }, { en: 'Coach', bn: 'কোচ' }),
      h('p', { class: 'step' }, { en: '1. Five years, two ways', bn: '১. পাঁচ বছর, দুই পথ' }),
      ctrl, sim,
      h('p', { class: 'muted' }, { en: 'Made-up numbers to show the pattern, not a prediction.', bn: 'ধরন বোঝাতে বানানো সংখ্যা, ভবিষ্যদ্বাণী নয়।' }),
      h('p', { class: 'step' }, { en: '2. Sort each one: investing, gambling or too uncertain?', bn: '২. প্রতিটা সাজান: বিনিয়োগ, জুয়া নাকি অতি অনিশ্চিত?' }),
      sortBox, sortMsg
    );
  },
  learn: {
    en: '<p><b>Maysir</b> is gambling: you put money at stake on chance, and your win comes from someone else\'s loss. Lotteries, betting apps, paid lucky draws and bets on whether a price moves in the next few minutes are all maysir, however they are dressed up. <b>Gharar</b> is too much uncertainty in a deal: you do not really know what you are getting, whether it exists, or what the terms are. Selling something you do not own, like <b>short selling</b>, falls here, and the hadith below is about it. Borrowing on interest to bet bigger, called <b>leverage</b>, adds riba on top.</p><p><b>Investing</b> is different. You own part of a real business that makes and sells things, you share its profit and loss, and you give it time. Buying and selling halal shares is not gambling in itself. Scholars differ on very frequent trading, but they agree that betting on price moves without real ownership is maysir. The Quran verse below is about gambling.</p>',
    bn: '<p><b>মাইসির</b> মানে জুয়া: ভাগ্যের ওপর টাকা বাজি রাখা, যেখানে আপনার জেতা আসে অন্যের হার থেকে। লটারি, বাজির অ্যাপ, টাকা দিয়ে লাকি ড্র, কিংবা কয়েক মিনিটে দাম বাড়বে কি না তার ওপর বাজি, যে চেহারাতেই আসুক, সবই মাইসির। <b>গারার</b> মানে চুক্তিতে অতিরিক্ত অনিশ্চয়তা: আপনি আসলে কী পাচ্ছেন, জিনিসটা আছে কি না, বা শর্ত কী, তা জানেন না। নিজের নয় এমন জিনিস বেচা, যেমন <b>শর্ট সেলিং</b>, এর মধ্যে পড়ে, আর নিচের হাদিসটি এ নিয়েই। বড় বাজি ধরতে সুদে ধার নেওয়া, যাকে বলে <b>লিভারেজ</b>, তাতে সুদও যোগ হয়।</p><p><b>বিনিয়োগ</b> আলাদা। আপনি এমন এক আসল ব্যবসার আংশিক মালিক, যা জিনিস বানায় ও বেচে, আপনি তার লাভ-ক্ষতির ভাগীদার, আর তাকে সময় দেন। হালাল শেয়ার কেনা-বেচা নিজে জুয়া নয়। খুব ঘনঘন ট্রেডিং নিয়ে আলেমদের মতভেদ আছে, তবে মালিকানা ছাড়া শুধু দামের ওঠানামায় বাজি যে মাইসির, এ ব্যাপারে তারা একমত। নিচের আয়াতটি জুয়া নিয়ে।</p>'
  },
  checks: [
    (R) => {
      const p = R.person(); const fee = R.pick([20, 50, 100, 200]); const prize = R.pick([{ en: 'a smartphone', bn: 'একটা স্মার্টফোন' }, { en: 'a laptop', bn: 'একটা ল্যাপটপ' }, { en: 'a motorbike', bn: 'একটা মোটরসাইকেল' }]);
      return {
        kind: { en: 'Which is it?', bn: 'এটা কোনটা?' },
        story: L({ en: 'A Facebook page asks everyone to send {f} by bKash. On Friday, a live spin picks one person to win {z}. {p} wants to join.', bn: 'একটা ফেসবুক পেজ সবাইকে বিকাশে {f} পাঠাতে বলছে। শুক্রবার লাইভে চাকা ঘুরিয়ে একজনকে {z} দেওয়া হবে। {p} যোগ দিতে চান।' }, { p, f: money(fee), z: prize }),
        ask: { en: 'What is this?', bn: 'এটা আসলে কী?' },
        options: [
          { text: { en: 'Gambling (maysir): everyone pays, luck picks the winner', bn: 'জুয়া (মাইসির): সবাই টাকা দেয়, ভাগ্য বিজয়ী ঠিক করে' }, ok: true },
          { text: { en: 'Fine, because the prize is a halal item', bn: 'ঠিক আছে, কারণ পুরস্কারটা হালাল জিনিস' } },
          { text: { en: 'Investing, since the fee is small', bn: 'বিনিয়োগ, কারণ টাকার অঙ্ক ছোট' } }
        ],
        why: { en: 'Paying to enter a draw where chance decides who wins is maysir. A small fee or a halal prize does not change that.', bn: 'টাকা দিয়ে এমন ড্রতে ঢোকা, যেখানে ভাগ্য বিজয়ী ঠিক করে, তা জুয়া। ছোট অঙ্ক বা হালাল পুরস্কার তাতে কিছু বদলায় না।' }
      };
    },
    (R) => {
      const a = R.int(5, 30) * 1000; const d = R.pick([10, 20, 25, 30, 40]); const left = a * (100 - 2 * d) / 100;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A trader puts in {a} of their own and borrows another {a} to buy more shares. The price falls {d}. The trader sells everything and repays the {a} borrowed.', bn: 'এক ট্রেডার নিজের {a} দিলেন, আরও {a} ধার করে বেশি শেয়ার কিনলেন। দাম পড়ল {d}। তিনি সব বেচে ধারের {a} শোধ করলেন।' }, { a: money(a), d: pct(d) }),
        ask: { en: 'How much of the trader\'s own money is left, in taka, before any interest?', bn: 'সুদ ধরার আগেই তাঁর নিজের কত টাকা বাকি থাকল?' },
        answer: left, tolerance: 1,
        why: L({ en: 'The trader held {t}, which fell to {v}. After repaying {a}, only {l} is left. A {d} fall wiped out twice that share of their own money, and interest on the loan makes it worse.', bn: 'তাঁর হাতে ছিল {t}, কমে হলো {v}। {a} শোধের পর বাকি মাত্র {l}। দাম {d} পড়ায় নিজের টাকার তার দ্বিগুণ অংশ চলে গেল, আর ঋণের সুদ ক্ষতি আরও বাড়ায়।' }, { t: money(2 * a), v: money(2 * a * (100 - d) / 100), a: money(a), l: money(left), d: pct(d) })
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{p} thinks a share\'s price will fall. A platform offers to lend {p} shares to sell today, so {p} can buy them back cheaper later and keep the difference.', bn: '{p} মনে করেন একটা শেয়ারের দাম পড়বে। একটা প্ল্যাটফর্ম {p}-কে শেয়ার ধার দিতে চায়, যাতে আজ বেচে পরে সস্তায় কিনে ফেরত দিয়ে পার্থক্যটা রাখা যায়।' }, { p }),
        ask: { en: 'What is the main problem from a halal view?', bn: 'হালালের দৃষ্টিতে মূল সমস্যাটা কী?' },
        options: [
          { text: L({ en: '{p} would be selling shares that {p} does not own', bn: '{p} এমন শেয়ার বেচবেন, যা তাঁর নিজের নয়' }, { p }), ok: true },
          { text: { en: 'It is only a problem if the price goes up', bn: 'দাম বাড়লে তবেই সমস্যা' } },
          { text: { en: 'There is no problem, because the platform allows it', bn: 'কোনো সমস্যা নেই, কারণ প্ল্যাটফর্ম অনুমতি দিচ্ছে' } }
        ],
        why: { en: 'This is short selling. You sell what you do not own (see the hadith on this stop), and borrowed shares often come with interest-based fees too.', bn: 'এটাই শর্ট সেলিং। যা আপনার নয়, তা বেচছেন (এই স্টপের হাদিসটি দেখুন), আর ধার করা শেয়ারের সাথে প্রায়ই সুদভিত্তিক ফিও থাকে।' }
      };
    },
    (R) => {
      const p = R.person(); const x = R.pick([10, 50, 100]); const d = R.pick([3, 5, 7]);
      return {
        kind: { en: 'Which is the better choice?', bn: 'কোনটা ভালো সিদ্ধান্ত?' },
        story: L({ en: 'A group chat tells {p}: "This new coin will go {x} times in {d} days. Only for members. Buy now!"', bn: 'একটা গ্রুপ চ্যাট {p}-কে বলছে: "এই নতুন কয়েন {d} দিনে {x} গুণ হবে। শুধু সদস্যদের জন্য। এখনই কিনুন!"' }, { p, x, d }),
        ask: L({ en: 'What should {p} do?', bn: '{p}-এর কী করা উচিত?' }, { p }),
        options: [
          { text: { en: 'Skip it: nothing real is explained, and a promise like that is a red flag', bn: 'বাদ দেওয়া: আসল কিছুই বোঝানো হয়নি, আর এমন প্রতিশ্রুতিই বিপদসংকেত' }, ok: true },
          { text: { en: 'Put in a small amount, just in case it works', bn: 'যদি লেগে যায়, তাই অল্প কিছু দেওয়া' } },
          { text: { en: 'Borrow to buy more, since the gain is so big', bn: 'লাভ এত বড়, তাই ধার করে বেশি কেনা' } }
        ],
        why: { en: 'You cannot say what you are buying or what stands behind it, which is gharar. Huge, quick, "sure" gains are the classic sign of a pump or a scam.', bn: 'কী কিনছেন বা এর পেছনে কী আছে, বলতে পারছেন না, এটাই গারার। বিশাল, দ্রুত, "নিশ্চিত" লাভের কথা মানেই সাধারণত দাম ফোলানোর ফাঁদ বা প্রতারণা।' }
      };
    },
    (R) => {
      const a = R.int(10, 50) * 1000; const r = R.pick([4, 5, 6]); const ans = Math.round(a * (1 + r / 100) * (1 + r / 100));
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'An investor holds {a} of halal shares. For two years the price stays the same, but each year the companies pay a {r} dividend, and all of it buys more shares.', bn: 'এক বিনিয়োগকারীর কাছে {a} টাকার হালাল শেয়ার আছে। দুই বছর দাম একই থাকে, কিন্তু প্রতি বছর কোম্পানিগুলো {r} লভ্যাংশ দেয়, আর তিনি সেটা দিয়ে আরও শেয়ার কেনেন।' }, { a: money(a), r: pct(r) }),
        ask: { en: 'What are the shares worth after two years, in taka?', bn: 'দুই বছর পর তাঁর শেয়ারের মূল্য কত টাকা?' },
        answer: ans, tolerance: 2,
        why: L({ en: 'Year one adds {r} to {a}. Year two adds {r} to the bigger amount, giving about {v}. Patiently putting profit back in grows itself.', bn: 'প্রথম বছর {a}-এর সাথে {r} যোগ হয়। দ্বিতীয় বছর {r} যোগ হয় বড় অঙ্কটার সাথে, তাতে দাঁড়ায় প্রায় {v}। ধৈর্য ধরে লাভ আবার বিনিয়োগ করলে তা নিজেই বাড়তে থাকে।' }, { a: money(a), r: pct(r), v: money(ans) })
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'What is the difference?', bn: 'পার্থক্যটা কী?' },
        story: L({ en: '{p}\'s friend says, "Buying shares and betting on cricket are the same thing. Both are risky."', bn: '{p}-এর বন্ধু বলেন, "শেয়ার কেনা আর ক্রিকেটে বাজি ধরা একই জিনিস। দুটোতেই ঝুঁকি।"' }, { p }),
        ask: { en: 'Which answer is right?', bn: 'কোন উত্তরটা ঠিক?' },
        options: [
          { text: { en: 'A share owns part of a business that creates value. In a bet, one side wins only what the other loses', bn: 'শেয়ার মানে মূল্য তৈরি করা এক ব্যবসার আংশিক মালিকানা। বাজিতে একজন জেতে শুধু অন্যজন যা হারায়' }, ok: true },
          { text: { en: 'They are the same, so both are haram', bn: 'দুটো একই, তাই দুটোই হারাম' } },
          { text: { en: 'Betting is fine if you study the teams first', bn: 'দলগুলো আগে ভালো করে জানলে বাজি ঠিক আছে' } }
        ],
        why: { en: 'Risk alone does not make something gambling. A halal business makes things and earns profit for its owners. A bet creates nothing, it only moves money from losers to winners.', bn: 'শুধু ঝুঁকি থাকলেই কিছু জুয়া হয়ে যায় না। হালাল ব্যবসা জিনিস বানায় আর মালিকদের জন্য লাভ করে। বাজি কিছুই তৈরি করে না, শুধু হেরে যাওয়া মানুষের টাকা জিতে যাওয়া মানুষের কাছে নিয়ে যায়।' }
      };
    }
  ]
};
