import { h, area, pills, bar, stats, say, bubble } from '../core/ui.js';
import { L, money, pct, R } from '../core/lib.js';

const SAVE_PER_MONTH = 2000;
const save = () => (WORK ? 5000 : SAVE_PER_MONTH);
const SURPRISES = [
  { text: { en: 'Your phone screen cracked', bn: 'ফোনের স্ক্রিন ফেটে গেল' }, a: [2500, 4500] },
  { text: { en: 'Your mother needs tests and medicine', bn: 'মায়ের কিছু পরীক্ষা আর ওষুধ লাগবে' }, a: [4000, 8000] },
  { text: { en: 'Your laptop needs a repair before exams', bn: 'পরীক্ষার আগে ল্যাপটপ সারাতে হবে' }, a: [2000, 5000] },
  { text: { en: 'A semester fee is due two weeks early', bn: 'সেমিস্টার ফি দুই সপ্তাহ আগেই দিতে হবে' }, a: [3000, 6000] },
  { text: { en: 'A rickshaw accident: an X-ray and dressing', bn: 'রিকশা দুর্ঘটনা: এক্স-রে আর ড্রেসিং' }, a: [1500, 3000] },
  { text: { en: 'Your mess is closing, and a new room needs an advance', bn: 'মেস বন্ধ হয়ে যাচ্ছে, নতুন রুমে অগ্রিম দিতে হবে' }, a: [3000, 5000] },
  { text: { en: 'An urgent trip home for the family', bn: 'পরিবারের দরকারে হঠাৎ বাড়ি যেতে হবে' }, a: [1000, 2000] },
  { tuition: true, text: { en: 'Your tuition family moves away: no tuition income for 2 months', bn: 'টিউশনের পরিবার বাসা বদলাল: ২ মাস টিউশনের আয় নেই' } }
];
const TEMPT = [
  { text: { en: 'Eid sale: a smartwatch at 40% off', bn: 'ঈদের সেল: স্মার্টওয়াচে ৪০% ছাড়' }, a: [3000, 5000] },
  { text: { en: 'Friends are planning a trip to the sea', bn: 'বন্ধুরা সমুদ্রে বেড়াতে যাওয়ার প্ল্যান করছে' }, a: [4000, 6000] },
  { text: { en: 'A new gaming console, "only today" price', bn: 'নতুন গেমিং কনসোল, "শুধু আজকের" দাম' }, a: [5000, 8000] }
];

// For the job holder road: bigger costs, and the worst card is a gap in salary.
const W_SURPRISES = [
  { text: { en: 'Your phone screen cracked', bn: 'ফোনের স্ক্রিন ফেটে গেল' }, a: [3000, 6000] },
  { text: { en: 'Your mother needs tests and medicine', bn: 'মায়ের কিছু পরীক্ষা আর ওষুধ লাগবে' }, a: [6000, 15000] },
  { text: { en: 'Your laptop for work needs a repair', bn: 'কাজের ল্যাপটপ সারাতে হবে' }, a: [4000, 9000] },
  { text: { en: 'The landlord wants a new advance for the flat', bn: 'বাড়িওয়ালা ফ্ল্যাটের জন্য নতুন অগ্রিম চাইছেন' }, a: [8000, 15000] },
  { text: { en: 'A road accident: X-ray, dressing and a few days off', bn: 'সড়ক দুর্ঘটনা: এক্স-রে, ড্রেসিং আর কয়েক দিনের ছুটি' }, a: [4000, 8000] },
  { text: { en: 'An urgent trip home for the family', bn: 'পরিবারের দরকারে হঠাৎ বাড়ি যেতে হবে' }, a: [2500, 5000] },
  { text: { en: 'Your younger brother\'s admission fee is due', bn: 'ছোট ভাইয়ের ভর্তি ফি দিতে হবে' }, a: [5000, 10000] },
  { tuition: true, text: { en: 'The company cuts jobs and yours is gone: 2 months to find a new one', bn: 'কোম্পানিতে ছাঁটাই, আপনার চাকরিও গেল: নতুন চাকরি পেতে ২ মাস' } }
];
let WORK = false;
function newDeck(tuition) {
  const s = R.shuffle(WORK ? W_SURPRISES : SURPRISES).slice(0, R.chance(0.5) ? 5 : 4).map((c) => ({ kind: 'hit', ...c, amt: c.tuition ? tuition * 2 : R.int(c.a[0], c.a[1], 500) }));
  const t = R.pick(TEMPT);
  const deck = [...s, { kind: 'tempt', ...t, amt: R.int(t.a[0], t.a[1], 500) * (WORK ? 2 : 1) }];
  if (deck.length < 6) deck.push({ kind: 'calm', text: { en: 'A quiet month. Nothing breaks.', bn: 'শান্ত একটা মাস। কিছুই নষ্ট হয়নি।' }, amt: 0 });
  return R.shuffle(deck);
}

export default {
  id: 'emergency-fund',
  sources: ['emergency_year', 'tie_camel', 'heirs_rich'],
  scholar: false,
  story: (profile) => profile === 'worker' ? {
    en: 'A job feels safe until the day it isn\'t. A sick parent, a broken laptop or a sudden layoff does not send a warning. Pick the size of your cushion, then let life deal its cards.',
    bn: 'চাকরিটা নিরাপদ মনে হয়, যতদিন না হঠাৎ কিছু ঘটে। অসুস্থ মা-বাবা, নষ্ট ল্যাপটপ বা হঠাৎ ছাঁটাই, কোনোটাই আগে খবর দেয় না। আপনার সঞ্চয়ের মাপ ঠিক করুন, তারপর জীবন তার কার্ড দিক।'
  } : {
    en: 'Life does not send a warning before the phone breaks or a family member falls ill. Pick the size of your cushion, then let life deal its cards.',
    bn: 'ফোন নষ্ট হওয়ার বা পরিবারের কেউ অসুস্থ হওয়ার আগে জীবন কোনো খবর দেয় না। আপনার সঞ্চয়ের মাপ ঠিক করুন, তারপর জীবন তার কার্ড দিক।'
  },
  play(root, api) {
    let C, T, months, deck, at, cushion, start, borrowed, used, gave = false, keep = null;
    WORK = api && api.profile === 'worker';
    const reset = () => {
      C = WORK ? R.int(18, 28) * 1000 : R.int(7, 11) * 1000; T = WORK ? C : R.int(4, 6) * 1000;
      months = null; deck = null; at = 0; borrowed = 0; used = [];
    };
    reset();

    const stress = () => {
      let s = Math.min(70, Math.round(borrowed / C * 50));
      if (deck && at > 0) s += cushion <= 0 ? 25 : cushion < C ? 10 : 0;
      return Math.min(100, s);
    };
    const mood = (s) => s >= 70 ? { en: 'Panic', bn: 'আতঙ্ক' } : s >= 40 ? { en: 'Stressed', bn: 'দুশ্চিন্তা' } : s >= 15 ? { en: 'Uneasy', bn: 'অস্বস্তি' } : { en: 'Calm', bn: 'নিশ্চিন্ত' };

    const setup = area(() => {
      const opts = [0, 1, 2, 3, 4, 5, 6].map((m) => ({ value: m, label: L({ en: '{m} mo', bn: '{m} মাস' }, { m }) }));
      const size = months == null ? null : months * C;
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Your costs in a month', bn: 'আপনার মাসের খরচ' }, value: money(C), tone: 'sky' },
          WORK ? { label: { en: 'Your salary covers this each month', bn: 'প্রতি মাসের বেতনে এটা চলে যায়' }, value: money(T), tone: 'violet' } : { label: { en: 'Your tuition income', bn: 'আপনার টিউশনের আয়' }, value: money(T), tone: 'violet' }
        ]),
        h('p', { class: 'step' }, { en: '1. How many months of costs will you keep aside?', bn: '১. কত মাসের খরচ আলাদা করে রাখবেন?' }),
        deck ? say(null, L({ en: 'Your cushion: {m} months, {s}.', bn: 'আপনার সঞ্চয়: {m} মাসের, {s}।' }, { m: months, s: money(start) }))
          : pills({ cols: 4, value: months, options: opts, onChange: (v) => { months = v; setup.draw(); } }),
        size != null && !deck ? h('div', { class: 'stack' },
          say(null, months === 0
            ? { en: 'No cushion at all. Brave, or risky? Let us see.', bn: 'কোনো সঞ্চয়ই নেই। সাহস, নাকি ঝুঁকি? দেখা যাক।' }
            : L({ en: 'That is {s}. Saving {p} a month, it takes about {n} months to build.', bn: 'মানে {s}। মাসে {p} জমালে এটা গড়তে প্রায় {n} মাস লাগবে।' }, { s: money(size), p: money(save()), n: Math.ceil(size / save()) })),
          h('button', { type: 'button', class: 'btn primary', onClick: begin }, { en: '2. Let life deal the cards', bn: '২. জীবনকে কার্ড দিতে দিন' })) : null);
    });

    function begin() {
      deck = newDeck(T); at = 0; borrowed = 0; used = [];
      start = cushion = months * C;
      setup.draw(); play.draw();
    }

    function take(e, useFund) {
      let note;
      if (e.kind === 'calm') note = { ok: true, t: { en: 'Nothing to pay. Enjoy it.', bn: 'কিছু দিতে হলো না। উপভোগ করুন।' } };
      else if (e.kind === 'tempt' && !useFund) note = { ok: true, t: { en: 'Not an emergency, so the fund stays put.', bn: 'এটা বিপদ নয়, তাই তহবিলে হাত দিলেন না।' } };
      else {
        const fromFund = Math.min(cushion, e.amt), short = e.amt - fromFund;
        cushion -= fromFund; borrowed += short;
        if (e.kind === 'tempt') used.push(e);
        note = short
          ? { ok: false, t: e.kind === 'tempt'
            ? L({ en: 'You borrowed {s} for a want. That is debt for something that was not an emergency.', bn: 'শখের জন্য {s} ধার করলেন। বিপদ নয়, এমন জিনিসের জন্য দেনা হয়ে গেল।' }, { s: money(short) })
            : fromFund
              ? L({ en: 'The cushion paid {f}. You had to borrow {s}.', bn: 'সঞ্চয় থেকে গেল {f}। বাকি {s} ধার করতে হলো।' }, { f: money(fromFund), s: money(short) })
              : L({ en: 'The cushion is empty. You had to borrow {s}.', bn: 'সঞ্চয় শেষ। পুরো {s} ধার করতে হলো।' }, { s: money(short) }) }
          : { ok: e.kind !== 'tempt', t: e.kind === 'tempt'
            ? L({ en: 'The fund paid {f}, but that was a want, not an emergency.', bn: 'তহবিল থেকে গেল {f}, কিন্তু এটা শখ ছিল, বিপদ নয়।' }, { f: money(fromFund) })
            : L({ en: 'The cushion took it: {f}. No panic.', bn: 'সঞ্চয়ই সামলে নিল: {f}। কোনো আতঙ্ক নেই।' }, { f: money(fromFund) }) };
      }
      e.note = note; at++;
      if (at >= deck.length && !gave) { gave = true; api.done(); }
      play.draw();
    }

    const play = area(() => {
      if (!deck) return null;
      const s = stress();
      const meters = h('div', { class: 'stack' },
        bar({ label: { en: 'Cushion left', bn: 'বাকি সঞ্চয়' }, value: money(cushion), frac: start ? cushion / start : 0, tone: 'mint' }),
        bar({ label: L({ en: 'Stress: {m}', bn: 'চাপ: {m}' }, { m: mood(s) }), value: pct(s), frac: s / 100, tone: s >= 40 ? 'coral' : s >= 15 ? 'amber' : 'sky' }),
        borrowed ? say(false, L({ en: 'Borrowed from friends and family: {b}', bn: 'বন্ধু আর আত্মীয়দের কাছে ধার: {b}' }, { b: money(borrowed) })) : null);
      const past = deck.slice(0, at).map((e) => say(e.note.ok, h('span', null, h('b', null, e.text), e.amt ? [' (', money(e.amt), ')'] : null, ': ', e.note.t)));
      if (at < deck.length) {
        const e = deck[at];
        const tag = e.kind === 'tempt' ? { en: 'Temptation', bn: 'প্রলোভন' } : e.kind === 'calm' ? { en: 'Calm', bn: 'স্বস্তি' } : { en: 'Surprise', bn: 'হঠাৎ বিপদ' };
        const btns = e.kind === 'tempt'
          ? [h('button', { type: 'button', class: 'btn', onClick: () => take(e, true) }, { en: 'Use the fund', bn: 'তহবিল থেকে নিই' }),
             h('button', { type: 'button', class: 'btn', onClick: () => take(e, false) }, { en: 'Not an emergency', bn: 'এটা বিপদ নয়' })]
          : [h('button', { type: 'button', class: 'btn primary', onClick: () => take(e, true) }, e.kind === 'calm' ? { en: 'Next card', bn: 'পরের কার্ড' } : { en: 'Pay it', bn: 'দিয়ে দিন' })];
        return h('div', { class: 'stack' },
          h('p', { class: 'muted' }, L({ en: 'Card {i} of {n}', bn: '{n}টির মধ্যে {i} নম্বর কার্ড' }, { i: at + 1, n: deck.length })),
          h('div', { class: 'tile stack' }, h('span', { class: 'chipx ' + (e.kind === 'hit' ? 'bad' : 'ok') }, tag), h('b', null, e.text), e.amt ? h('p', { class: 'big' }, money(e.amt)) : null),
          h('div', { class: 'row' }, btns), meters, past);
      }
      const hit = deck.filter((e) => e.kind === 'hit').reduce((a, e) => a + e.amt, 0);
      const verdict = borrowed === 0 && !used.length
        ? say(true, { en: 'Your cushion took every hit. That calm feeling is what an emergency fund buys.', bn: 'প্রতিটা ধাক্কা সঞ্চয়ই সামলে নিয়েছে। জরুরি তহবিল ঠিক এই নিশ্চিন্ত ভাবটাই এনে দেয়।' })
        : borrowed === 0
          ? say(null, { en: 'You got through without borrowing, but part of the fund went on a want. Next time a real emergency might not fit.', bn: 'ধার ছাড়াই পার পেয়েছেন, তবে তহবিলের একটা অংশ শখে গেছে। পরের বার সত্যিকারের বিপদে হয়তো কুলাবে না।' })
          : say(false, L({ en: 'Life hit you with {h} of surprises, and you had to borrow {b}. Now you owe people, and paying back comes before anything else.{x}', bn: 'জীবন {h}-এর হঠাৎ খরচ নিয়ে এল, আর আপনাকে {b} ধার করতে হলো। এখন মানুষের কাছে আপনার দেনা, আর সবার আগে সেটাই শোধ করতে হবে।{x}' }, { h: money(hit), b: money(borrowed), x: used.length ? { en: ' Spending the fund on a want made it worse.', bn: ' তহবিলের টাকা শখে খরচ করায় অবস্থা আরও খারাপ হয়েছে।' } : '' }));
      const places = [
        { value: 'plain', label: { en: 'Cash or a plain account with no interest, kept separate', bn: 'নগদ, বা সুদ ছাড়া সাধারণ অ্যাকাউন্টে, আলাদা করে' } },
        { value: 'wallet', label: { en: 'In my everyday wallet, mixed with spending money', bn: 'রোজকার মানিব্যাগে, খরচের টাকার সাথে মিশিয়ে' } },
        { value: 'shares', label: { en: 'In shares, so it grows', bn: 'শেয়ারে, যাতে বাড়ে' } },
        { value: 'interest', label: { en: 'In a savings scheme that pays interest', bn: 'সুদ দেয় এমন সঞ্চয় স্কিমে' } }
      ];
      const placeSay = {
        plain: say(true, { en: 'Yes. Easy to reach in a day, safe from swings, and apart from spending money so you do not dip into it.', bn: 'ঠিক। এক দিনেই হাতে পাওয়া যায়, দামের ওঠানামা নেই, আর খরচের টাকা থেকে আলাদা বলে হাত পড়ে না।' }),
        wallet: say(false, { en: 'Mixed with spending money, it slowly disappears into tea and top-ups.', bn: 'খরচের টাকার সাথে মিশলে এটা আস্তে আস্তে চা আর টপ-আপে হারিয়ে যায়।' }),
        shares: say(false, { en: 'Shares can be down exactly when the emergency comes. This money must be there on the day you need it.', bn: 'ঠিক বিপদের দিনেই শেয়ারের দাম পড়ে থাকতে পারে। এই টাকা দরকারের দিনেই হাতে থাকতে হবে।' }),
        interest: say(false, { en: 'Interest is riba, which Islam forbids. Keep the fund safe without it.', bn: 'সুদ হলো রিবা, যা ইসলামে নিষিদ্ধ। তহবিল সুদ ছাড়াই নিরাপদে রাখুন।' })
      };
      const placeOut = area(() => keep ? placeSay[keep] : null);
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Cushion left', bn: 'বাকি সঞ্চয়' }, value: money(cushion), tone: 'mint' },
          { label: { en: 'Borrowed', bn: 'ধার' }, value: money(borrowed), tone: borrowed ? 'coral' : 'mint' },
          { label: { en: 'Stress', bn: 'চাপ' }, value: mood(s), tone: s >= 40 ? 'coral' : s >= 15 ? 'amber' : 'sky' }
        ]),
        verdict,
        cushion < start ? say(null, L({ en: 'Your fund is down by {d}. Refill it first, before new wants or investing.', bn: 'তহবিল থেকে কমেছে {d}। নতুন শখ বা বিনিয়োগের আগে আগে এটা আবার ভরুন।' }, { d: money(start - cushion) })) : null,
        past,
        h('p', { class: 'step' }, { en: '3. Where would you keep this fund?', bn: '৩. এই তহবিল কোথায় রাখবেন?' }),
        pills({ cols: 2, value: keep, options: places, onChange: (v) => { keep = v; placeOut.draw(); } }),
        placeOut,
        h('button', { type: 'button', class: 'btn', onClick: () => { reset(); setup.draw(); play.draw(); } }, { en: 'Try another cushion size', bn: 'অন্য মাপের সঞ্চয় দিয়ে দেখুন' }));
    });

    root.append(
      bubble({ en: 'An emergency fund is not for getting rich. It is so that a bad week does not become a bad year.', bn: 'জরুরি তহবিল বড়লোক হওয়ার জন্য নয়। এটা থাকে, যাতে একটা খারাপ সপ্তাহ পুরো একটা খারাপ বছরে না গড়ায়।' }, { en: 'Coach', bn: 'কোচ' }),
      setup, play
    );
  },
  learn: {
    en: '<p>An <b>emergency fund</b> is money kept aside only for real surprises: illness, a broken phone you need for work, a lost income, a family need. A common goal is <b>3 to 6 months of your costs</b>. For a student, even one month is a strong start. Build it <b>before you invest</b>, and refill it after you use it. A sale or a trip is not an emergency.</p><p>Keep it where it is <b>safe and easy to reach</b>: cash at home in a safe place, or a plain account that pays no interest, <b>separate from your spending money</b>. Not in shares, which may be down on the day you need it, and not in anything that pays interest. Planning ahead does not go against trusting Allah. The hadiths below are about providing for your family ahead of time, and about taking care while you rely on Allah.</p>',
    bn: '<p><b>জরুরি তহবিল</b> হলো শুধু সত্যিকারের বিপদের জন্য আলাদা রাখা টাকা: অসুখ, কাজের জন্য দরকারি ফোন নষ্ট হওয়া, আয় বন্ধ হয়ে যাওয়া, পরিবারের হঠাৎ প্রয়োজন। প্রচলিত লক্ষ্য হলো <b>৩ থেকে ৬ মাসের খরচ</b>। ছাত্রছাত্রীদের জন্য এক মাসের সমান হলেও দারুণ শুরু। <b>বিনিয়োগের আগে</b> এটা গড়ুন, আর খরচ হলে আবার ভরে ফেলুন। সেল বা বেড়ানো কিন্তু বিপদ নয়।</p><p>এমন জায়গায় রাখুন যেখানে টাকা <b>নিরাপদ, আর দরকারে সহজে হাতে পাওয়া যায়</b>: ঘরে নিরাপদ জায়গায় নগদ, বা সুদ দেয় না এমন সাধারণ অ্যাকাউন্টে, <b>খরচের টাকা থেকে আলাদা করে</b>। শেয়ারে নয়, কারণ দরকারের দিনেই দাম পড়ে থাকতে পারে। আর সুদ দেয় এমন কোথাও তো নয়ই। আগে থেকে পরিকল্পনা করা আল্লাহর ওপর ভরসার বিপরীত নয়। নিচের হাদিসগুলো পরিবারের জন্য আগেভাগে ব্যবস্থা রাখা নিয়ে, আর সতর্ক থেকে আল্লাহর ওপর ভরসা করা নিয়ে।</p>'
  },
  checks: [
    (R) => {
      const p = R.person(); const c = R.int(8, 20) * 1000; const m = R.pick([3, 4, 6]);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{p} spends about {c} a month and wants an emergency fund of {m} months.', bn: '{p}-এর মাসে খরচ প্রায় {c}, আর তিনি {m} মাসের জরুরি তহবিল চান।' }, { p, c: money(c), m }),
        ask: { en: 'How big should the fund be, in taka?', bn: 'তহবিল কত টাকার হওয়া উচিত?' },
        answer: c * m, tolerance: 1,
        why: L({ en: '{c} × {m} = {t}. It is counted in months of your costs, not of your income.', bn: '{c} × {m} = {t}। এটা হিসাব হয় আপনার খরচের মাস দিয়ে, আয়ের মাস দিয়ে নয়।' }, { c: money(c), m, t: money(c * m) })
      };
    },
    (R) => {
      const p = R.person();
      const real = R.pick([
        { en: 'A parent needs an urgent operation', bn: 'মা-বাবার কারো জরুরি অপারেশন লাগবে' },
        { en: 'The laptop needed for work stops working', bn: 'কাজের জন্য দরকারি ল্যাপটপ নষ্ট হয়ে গেল' },
        { en: 'The job ends and the next one starts in two months', bn: 'চাকরি শেষ, পরেরটা শুরু হবে দুই মাস পর' }]);
      return {
        kind: { en: 'Is it an emergency?', bn: 'এটা কি বিপদ?' },
        story: L({ en: '{p} has a full emergency fund.', bn: '{p}-এর জরুরি তহবিল পুরোপুরি তৈরি।' }, { p }),
        ask: { en: 'Which one is a fair use of the fund?', bn: 'কোনটায় তহবিল ব্যবহার করা ঠিক?' },
        options: [
          { text: real, ok: true },
          { text: { en: 'A big Eid sale on a new phone', bn: 'নতুন ফোনে ঈদের বড় সেল' } },
          { text: { en: 'A weekend trip with friends', bn: 'বন্ধুদের সাথে উইকেন্ড ট্রিপ' } },
          { text: { en: 'A share a friend says will double soon', bn: 'বন্ধু বলছে এমন শেয়ার, যা শিগগির ডাবল হবে' } }
        ],
        why: { en: 'The fund is for things you did not choose and cannot put off. A sale, a trip or a hot tip can all wait.', bn: 'তহবিলটা সেসব জিনিসের জন্য, যা আপনি বেছে নেননি আর পিছিয়েও দেওয়া যায় না। সেল, বেড়ানো বা গরম টিপস, সবই অপেক্ষা করতে পারে।' }
      };
    },
    (R) => {
      const p = R.person(); const s = R.int(10, 40, 5) * 1000;
      return {
        kind: { en: 'Where to keep it?', bn: 'কোথায় রাখবেন?' },
        story: L({ en: '{p} has saved {s} as an emergency fund.', bn: '{p} জরুরি তহবিল হিসেবে {s} জমিয়েছেন।' }, { p, s: money(s) }),
        ask: { en: 'Which is the best place for it?', bn: 'এর জন্য সবচেয়ে ভালো জায়গা কোনটা?' },
        options: [
          { text: { en: 'A plain account with no interest, separate from spending money', bn: 'সুদ ছাড়া সাধারণ অ্যাকাউন্ট, খরচের টাকা থেকে আলাদা' }, ok: true },
          { text: { en: 'A fixed deposit that pays interest', bn: 'সুদ দেয় এমন ফিক্সড ডিপোজিট' } },
          { text: { en: 'Halal shares, so it grows while it waits', bn: 'হালাল শেয়ারে, যাতে পড়ে থাকতে থাকতে বাড়ে' } },
          { text: { en: 'In the same wallet as daily spending', bn: 'রোজকার খরচের মানিব্যাগেই' } }
        ],
        why: { en: 'It must be safe and ready on any day. Interest is riba, shares can be down at the wrong time, and mixed money gets spent.', bn: 'এটা যেকোনো দিন নিরাপদে হাতে থাকতে হবে। সুদ হলো রিবা, শেয়ার ভুল সময়ে পড়ে থাকতে পারে, আর মিশিয়ে রাখা টাকা খরচ হয়ে যায়।' }
      };
    },
    (R) => {
      const p = R.person(); const u = R.int(3, 8) * 500;
      return {
        kind: { en: 'What next?', bn: 'এরপর কী?' },
        story: L({ en: '{p} used {u} from the emergency fund to fix a broken phone needed for work.', bn: 'কাজের জন্য দরকারি ভাঙা ফোন সারাতে {p} জরুরি তহবিল থেকে {u} খরচ করলেন।' }, { p, u: money(u) }),
        ask: L({ en: 'What should {p} do next month?', bn: 'পরের মাসে {p}-এর কী করা উচিত?' }, { p }),
        options: [
          { text: { en: 'Refill the fund first, before new wants', bn: 'নতুন শখের আগে আগে তহবিল আবার ভরা' }, ok: true },
          { text: { en: 'Leave it lower, since the emergency is over', bn: 'বিপদ তো কেটে গেছে, তাই কম অবস্থাতেই রেখে দেওয়া' } },
          { text: { en: 'Use the rest of the fund to invest', bn: 'তহবিলের বাকিটা দিয়ে বিনিয়োগ' } },
          { text: { en: 'Buy a phone cover set with the rest', bn: 'বাকি টাকায় ফোন কভারের সেট কেনা' } }
        ],
        why: { en: 'Surprises do not wait their turn. A fund used once must be refilled, so it is ready for the next one.', bn: 'হঠাৎ বিপদ পালা করে আসে না। একবার খরচ হলে তহবিল আবার ভরতে হয়, যাতে পরেরটার জন্য তৈরি থাকে।' }
      };
    },
    (R) => {
      const p = R.person(); const s = R.pick([1500, 2000, 2500, 3000]); const target = s * R.pick([8, 10, 12, 15]);
      return {
        type: 'number',
        kind: { en: 'How long to build?', bn: 'গড়তে কত দিন?' },
        story: L({ en: '{p} wants an emergency fund of {t} and can save {s} a month.', bn: '{p} {t}-এর জরুরি তহবিল চান, আর মাসে জমাতে পারেন {s}।' }, { p, t: money(target), s: money(s) }),
        ask: { en: 'How many months will it take?', bn: 'কত মাস লাগবে?' },
        answer: target / s, tolerance: 0,
        why: L({ en: '{t} ÷ {s} = {m} months. Slow and steady is fine. Every month of cushion lowers the stress of the next surprise.', bn: '{t} ÷ {s} = {m} মাস। ধীরে হলেও চলবে। সঞ্চয়ের প্রতিটা মাস পরের বিপদের চাপ কমিয়ে দেয়।' }, { t: money(target), s: money(s), m: target / s })
      };
    },
    (R) => {
      const p = R.person(); const salary = R.int(25, 40) * 1000;
      return {
        kind: { en: 'What comes first?', bn: 'আগে কোনটা?' },
        story: L({ en: '{p} just got a first job at {s} a month, with no savings at all.', bn: '{p} মাসে {s} বেতনে প্রথম চাকরি পেলেন, সঞ্চয় একেবারেই নেই।' }, { p, s: money(salary) }),
        ask: { en: 'What is the wise order?', bn: 'কোন ক্রমটা বুদ্ধিমানের?' },
        options: [
          { text: { en: 'Build an emergency fund, then start investing', bn: 'আগে জরুরি তহবিল, তারপর বিনিয়োগ শুরু' }, ok: true },
          { text: { en: 'Invest everything now, build a fund later', bn: 'এখন সব বিনিয়োগ, তহবিল পরে' } },
          { text: { en: 'Upgrade the phone and laptop first', bn: 'আগে ফোন আর ল্যাপটপ আপগ্রেড' } },
          { text: { en: 'Skip the fund, borrow if trouble comes', bn: 'তহবিল দরকার নেই, বিপদ এলে ধার' } }
        ],
        why: { en: 'Without a cushion, the first surprise forces you to sell investments or borrow. The fund is the floor you build on.', bn: 'সঞ্চয় না থাকলে প্রথম বিপদেই বিনিয়োগ বেচতে হয়, নয়তো ধার করতে হয়। তহবিলটাই সেই মেঝে, যার ওপর বাকিটা গড়বেন।' }
      };
    }
  ]
};
