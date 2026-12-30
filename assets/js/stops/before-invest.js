import { h, area, pills, bar, stats, say, bubble } from '../core/ui.js';
import { L, money, pct, num } from '../core/lib.js';

// Made-up yearly returns, only to show the shape of risk. Not a prediction.
const PATHS = {
  steady: { label: { en: 'Steady', bn: 'স্থির' }, r: [6, 6, 6, 6, 6, 6, 6, 6, 6, 6] },
  bumpy: { label: { en: 'Bumpy', bn: 'ওঠানামা' }, r: [12, -9, 18, 3, -14, 22, 7, -5, 16, 9] },
  basket: { label: { en: 'All in one basket', bn: 'সব এক ঝুড়িতে' }, r: [15, 18, 10, 5, -80, 4, 4, 4, 4, 4] }
};
const YEARLY = 24000; // ৳2,000 a month

function grow(rates) {
  let v = 0; const out = [];
  for (const r of rates) { v = Math.round((v + YEARLY) * (1 + r / 100)); out.push(v); }
  return out;
}

export default {
  id: 'before-invest',
  sources: ['tie_camel', 'planting'],
  scholar: false,
  story: {
    en: 'Your first salary is in, and a friend says "put it all in shares, it doubles fast!" Before any money goes anywhere, let us check if you are really ready.',
    bn: 'প্রথম বেতন হাতে এসেছে, আর এক বন্ধু বলছে, "সব শেয়ারে দাও, তাড়াতাড়ি ডাবল হবে!" টাকা কোথাও যাওয়ার আগে চলুন দেখি, আপনি আসলেই তৈরি কি না।'
  },
  play(root, api) {
    const a = { fund: null, debt: null, goal: null, time: null, risk: null };
    let seen = new Set(), path = null, gave = false;
    const check = () => { if (!gave && Object.values(a).every((v) => v != null) && seen.size >= 2) { gave = true; api.done(); } };

    const Q = [
      { k: 'fund', step: { en: '1. Your emergency fund', bn: '১. আপনার জরুরি তহবিল' }, cols: 3, opts: [
        { value: 0, label: { en: 'None yet', bn: 'এখনো নেই' } },
        { value: 15, label: { en: '1 to 2 months', bn: '১-২ মাসের' } },
        { value: 30, label: { en: '3+ months', bn: '৩ মাস বা বেশি' } }] },
      { k: 'debt', step: { en: '2. Money you owe', bn: '২. আপনার দেনা' }, cols: 3, opts: [
        { value: 0, label: { en: 'Due this month', bn: 'এই মাসেই শোধ করতে হবে' } },
        { value: 10, label: { en: 'Small, with a plan', bn: 'অল্প, পরিকল্পনা আছে' } },
        { value: 20, label: { en: 'No debts', bn: 'কোনো দেনা নেই' } }] },
      { k: 'goal', step: { en: '3. What is this money for?', bn: '৩. টাকাটা কীসের জন্য?' }, cols: 2, opts: [
        { value: 'rich', label: { en: 'Get rich fast', bn: 'দ্রুত বড়লোক হতে' } },
        { value: 'laptop', label: { en: 'A laptop', bn: 'একটা ল্যাপটপ' } },
        { value: 'study', label: { en: 'Higher studies or marriage', bn: 'উচ্চশিক্ষা বা বিয়ে' } },
        { value: 'free', label: { en: 'Long-term freedom', bn: 'দীর্ঘমেয়াদি স্বাধীনতা' } }] },
      { k: 'time', step: { en: '4. When will you need it?', bn: '৪. কবে লাগবে?' }, cols: 3, opts: [
        { value: 1, label: { en: 'In 1 year', bn: '১ বছরে' } },
        { value: 3, label: { en: 'In 3 years', bn: '৩ বছরে' } },
        { value: 10, label: { en: '10+ years', bn: '১০+ বছরে' } }] },
      { k: 'risk', step: { en: '5. Your ৳10,000 drops to ৳7,000 for a year. You...', bn: '৫. আপনার ৳১০,০০০ এক বছরের জন্য ৳৭,০০০ হয়ে গেল। আপনি...' }, cols: 3, opts: [
        { value: 5, label: { en: 'Sell in panic', bn: 'ভয়ে বেচে দিই' } },
        { value: 12, label: { en: 'Worry, but wait', bn: 'চিন্তা করি, তবু অপেক্ষা' } },
        { value: 20, label: { en: 'Stay calm', bn: 'শান্ত থাকি' } }] }
    ];

    const result = area(() => {
      const left = Object.values(a).filter((v) => v == null).length;
      if (left) return say(null, L({ en: 'Answer {n} more to see your readiness dial.', bn: 'প্রস্তুতির ডায়াল দেখতে আর {n}টি প্রশ্নের উত্তর দিন।' }, { n: left }));
      const goalPts = a.goal === 'rich' ? 0 : 15;
      const timePts = a.time === 1 ? 5 : a.time === 3 ? 10 : 15;
      let score = a.fund + a.debt + goalPts + timePts + a.risk;
      const blocks = [];
      if (a.fund === 0) blocks.push({ en: 'No emergency fund yet. Build it first, and never invest it. Otherwise one phone repair forces you to sell at a bad time.', bn: 'এখনো জরুরি তহবিল নেই। আগে সেটা গড়ুন, আর কখনো তা বিনিয়োগ করবেন না। নইলে একটা ফোন মেরামতেই খারাপ সময়ে বেচে দিতে হবে।' });
      if (a.debt === 0) blocks.push({ en: 'A debt is due soon. Pay it first. Repaying on time comes before growing money.', bn: 'শিগগিরই একটা দেনা শোধ করতে হবে। আগে সেটা শোধ করুন। টাকা বাড়ানোর আগে সময়মতো দেনা শোধ করা জরুরি।' });
      if (a.goal === 'rich') blocks.push({ en: '"Get rich fast" is not a goal, it is a wish. Name what the money is for, and when.', bn: '"দ্রুত বড়লোক" লক্ষ্য নয়, ইচ্ছা মাত্র। টাকাটা কীসের জন্য আর কবে লাগবে, তা ঠিক করুন।' });
      if (blocks.length) score = Math.min(score, 40);
      const tone = score >= 75 ? 'mint' : score >= 50 ? 'amber' : 'coral';
      const word = score >= 75 ? { en: 'Ready', bn: 'তৈরি' } : score >= 50 ? { en: 'Almost', bn: 'প্রায় তৈরি' } : { en: 'Not yet', bn: 'এখনো নয়' };

      const shortT = a.time === 1, midT = a.time === 3;
      const shaky = a.risk === 5;
      const kinds = [
        { name: { en: 'Cash kept safe, no interest', bn: 'নিরাপদে রাখা নগদ, সুদ ছাড়া' }, fit: shortT || midT || shaky,
          why: { en: 'For goals within a year or two. It does not grow, but it is there when you need it.', bn: 'এক-দুই বছরের লক্ষ্যের জন্য। বাড়ে না, কিন্তু দরকারের সময় হাতে থাকে।' } },
        { name: { en: 'Gold, bought and held', bn: 'সোনা, কিনে রাখা' }, fit: !shortT,
          why: { en: 'Keeps value over years, but its price also swings. Not for money needed next year.', bn: 'বছরের পর বছর মূল্য ধরে রাখে, তবে দামও ওঠানামা করে। আগামী বছরের টাকার জন্য নয়।' } },
        { name: { en: 'Halal shares or Shariah funds', bn: 'হালাল শেয়ার বা শরিয়াহ ফান্ড' }, fit: a.time === 10 && !shaky,
          why: { en: 'Can grow most over 10+ years, with bumpy years on the way. Spread over many businesses.', bn: '১০+ বছরে সবচেয়ে বেশি বাড়তে পারে, পথে ওঠানামা থাকবে। অনেক ব্যবসায় ছড়িয়ে রাখুন।' } },
        { name: { en: 'Partner in a small business', bn: 'ছোট ব্যবসায় অংশীদার' }, fit: !shortT && !shaky,
          why: { en: 'Share profit and loss with someone you trust, with a written deal. Only a part of your money.', bn: 'বিশ্বস্ত কারো সাথে লাভ-ক্ষতি ভাগ, লিখিত চুক্তিতে। টাকার একটা অংশ দিয়েই।' } }
      ];
      return h('div', { class: 'stack' },
        stats([{ label: { en: 'Readiness', bn: 'প্রস্তুতি' }, value: pct(score), tone }, { label: { en: 'Verdict', bn: 'ফলাফল' }, value: word, tone }]),
        bar({ label: { en: 'Readiness dial', bn: 'প্রস্তুতির ডায়াল' }, value: pct(score), frac: score / 100, tone }),
        blocks.map((b) => say(false, b)),
        !blocks.length ? say(true, { en: 'Your base is solid. Now match the money to the goal and the time.', bn: 'ভিত মজবুত। এবার লক্ষ্য আর সময়ের সাথে টাকা মেলান।' }) : null,
        h('div', { class: 'grid2' }, kinds.map((k) => h('div', { class: 'tile stack' },
          h('span', { class: 'chipx ' + (k.fit && !blocks.length ? 'ok' : 'bad') }, k.fit && !blocks.length ? { en: 'Fits you', bn: 'আপনার সাথে মেলে' } : { en: 'Not now', bn: 'এখন নয়' }),
          h('b', null, k.name), h('span', { class: 'muted' }, k.why))))
      );
    });

    const chart = area(() => {
      if (!path) return say(null, { en: 'Pick a path to see ৳2,000 a month over 10 years.', bn: 'একটা পথ বেছে নিন, দেখুন মাসে ৳২,০০০ রাখলে ১০ বছরে কী হয়।' });
      const vals = grow(PATHS[path].r);
      const max = Math.max(...Object.values(PATHS).flatMap((p) => grow(p.r)));
      const put = YEARLY * 10, end = vals[9];
      const lines = {
        steady: { en: 'Smooth and calm. Real markets almost never look like this.', bn: 'মসৃণ আর শান্ত। আসল বাজার প্রায় কখনোই এমন হয় না।' },
        bumpy: { en: 'Down years hurt, yet staying the course still grew. Selling in a down year would lock in the loss.', bn: 'খারাপ বছরগুলো কষ্ট দেয়, তবু ধৈর্য ধরে থাকায় বেড়েছে। খারাপ বছরে বেচলে লোকসানটাই পাকা হতো।' },
        basket: { en: 'One business closed in year 5 and took most of the pot. Spreading money over many businesses is called diversification.', bn: '৫ম বছরে একমাত্র ব্যবসাটা বন্ধ হয়ে প্রায় সবটাই নিয়ে গেল। অনেক ব্যবসায় টাকা ছড়িয়ে রাখাকে বলে ডাইভারসিফিকেশন।' }
      };
      return h('div', { class: 'stack' },
        vals.map((v, i) => bar({ label: L({ en: 'Year {y} ({r})', bn: 'বছর {y} ({r})' }, { y: i + 1, r: L({ en: '{s}{p}', bn: '{s}{p}' }, { s: PATHS[path].r[i] > 0 ? '+' : '', p: pct(PATHS[path].r[i]) }) }), value: money(v), frac: v / max, tone: PATHS[path].r[i] < 0 ? 'coral' : 'violet' })),
        stats([{ label: { en: 'You put in', bn: 'আপনি রেখেছেন' }, value: money(put), tone: 'sky' }, { label: { en: 'After 10 years', bn: '১০ বছর পর' }, value: money(end), tone: end >= put ? 'mint' : 'coral' }]),
        say(end >= put ? null : false, lines[path]),
        h('p', { class: 'muted' }, { en: 'Made-up numbers to show the shape of risk, not a prediction. No halal investment can promise a fixed return.', bn: 'ঝুঁকির চেহারা বোঝাতে বানানো সংখ্যা, ভবিষ্যদ্বাণী নয়। কোনো হালাল বিনিয়োগ নির্দিষ্ট মুনাফার নিশ্চয়তা দিতে পারে না।' })
      );
    });

    root.append(
      bubble({ en: 'Investing is like a long road trip. Fix the car, know where you are going and how long you have, then drive.', bn: 'বিনিয়োগ লম্বা সফরের মতো। আগে গাড়ি ঠিক করুন, কোথায় যাবেন আর কত সময় আছে জানুন, তারপর চালান।' }, { en: 'Coach', bn: 'কোচ' }),
      ...Q.flatMap((q) => [h('p', { class: 'step' }, q.step), pills({ cols: q.cols, value: null, options: q.opts, onChange: (v) => { a[q.k] = v; result.draw(); check(); } })]),
      result,
      h('p', { class: 'step' }, { en: '6. Now see why profit is never certain', bn: '৬. এবার দেখুন, লাভ কেন কখনো নিশ্চিত নয়' }),
      pills({ cols: 3, value: null, options: Object.entries(PATHS).map(([k, p]) => ({ value: k, label: p.label })), onChange: (v) => { path = v; seen.add(v); chart.draw(); check(); } }),
      chart
    );
  },
  learn: {
    en: '<p>Before investing, put the basics in place: an <b>emergency fund</b> you never invest, and no debts that are due. Then match three things. Your <b>goal</b> (what the money is for), your <b>time horizon</b> (when you need it) and your <b>risk</b> comfort (how you feel when the value drops). Money for next year stays safe as cash. Money for ten years can go where it may grow more but also swings more.</p><p>In halal investing, <b>risk and return go together</b>: you earn profit because you share in a real business, which can also lose. So anyone who promises a fixed, guaranteed return on your money is a red flag. Spread money over many businesses, which is <b>diversification</b>, so one failure cannot sink you. Plan carefully, then trust Allah. The hadith below is about this. This is education, not personal financial advice.</p>',
    bn: '<p>বিনিয়োগের আগে ভিত ঠিক করুন: একটা <b>জরুরি তহবিল</b>, যা কখনো বিনিয়োগ করবেন না, আর শোধের সময় হয়ে আসা কোনো দেনা যেন না থাকে। তারপর তিনটি জিনিস মেলান। আপনার <b>লক্ষ্য</b> (টাকাটা কীসের জন্য), <b>সময়সীমা</b> (কবে লাগবে) আর <b>ঝুঁকি</b> সহ্য করার ক্ষমতা (দাম পড়লে আপনার কেমন লাগে)। আগামী বছরের টাকা নগদেই নিরাপদে থাকুক। দশ বছরের টাকা এমন জায়গায় যেতে পারে, যেখানে বেশি বাড়ার সুযোগ আছে, ওঠানামাও বেশি।</p><p>হালাল বিনিয়োগে <b>ঝুঁকি আর মুনাফা একসাথে চলে</b>: আপনি লাভ পান কারণ আসল ব্যবসার অংশীদার, আর সেই ব্যবসায় লোকসানও হতে পারে। তাই কেউ টাকার ওপর নির্দিষ্ট, নিশ্চিত মুনাফার কথা দিলে সেটা বিপদসংকেত। টাকা অনেক ব্যবসায় ছড়িয়ে রাখুন, একে বলে <b>ডাইভারসিফিকেশন</b>, যাতে একটা ব্যর্থ হলেও আপনি ডুবে না যান। আগে ভালোভাবে পরিকল্পনা, তারপর আল্লাহর ওপর ভরসা। নিচের হাদিসটি এ নিয়েই। এটি শিক্ষামূলক, ব্যক্তিগত আর্থিক পরামর্শ নয়।</p>'
  },
  checks: [
    (R) => {
      const p = R.person(); const s = R.int(15, 40, 5) * 1000;
      return {
        kind: { en: 'What comes first?', bn: 'আগে কোনটা?' },
        story: L({ en: '{p} has saved {s}. There is no emergency fund yet, and {p} wants to put all of it into shares today.', bn: '{p} জমিয়েছেন {s}। এখনো কোনো জরুরি তহবিল নেই, আর {p} আজই পুরোটা শেয়ারে দিতে চান।' }, { p, s: money(s) }),
        ask: { en: 'What is the wiser first step?', bn: 'প্রথমে কোনটা করা বুদ্ধিমানের কাজ?' },
        options: [
          { text: { en: 'Keep this as the emergency fund, and invest from later savings', bn: 'এটাকে জরুরি তহবিল রাখা, পরের সঞ্চয় থেকে বিনিয়োগ' }, ok: true },
          { text: { en: 'Put it all into one share that a friend likes', bn: 'বন্ধুর পছন্দের একটা শেয়ারে পুরোটা দেওয়া' } },
          { text: { en: 'Split it between two popular shares', bn: 'জনপ্রিয় দুটো শেয়ারে ভাগ করে দেওয়া' } },
          { text: { en: 'Invest it all and borrow if an emergency comes', bn: 'পুরোটা বিনিয়োগ, বিপদ এলে ধার করা' } }
        ],
        why: { en: 'Without an emergency fund, any surprise cost forces you to sell, maybe at a loss. The fund comes first and is never invested.', bn: 'জরুরি তহবিল না থাকলে হঠাৎ খরচে বেচে দিতে হয়, হয়তো লোকসানে। তহবিল আগে, আর সেটা কখনো বিনিয়োগ নয়।' }
      };
    },
    (R) => {
      const p = R.person(); const goal = R.pick([
        { en: 'a laptop', bn: 'একটা ল্যাপটপ' }, { en: 'admission fees', bn: 'ভর্তির ফি' }, { en: 'a trip home for Eid', bn: 'ঈদে বাড়ি যাওয়ার খরচ' }]);
      const m = R.pick([6, 8, 10, 12]);
      return {
        kind: { en: 'Which fits?', bn: 'কোনটা মানানসই?' },
        story: L({ en: '{p} is saving for {g}, needed in {m} months.', bn: '{p} {g}-এর জন্য জমাচ্ছেন, লাগবে {m} মাস পর।' }, { p, g: goal, m }),
        ask: { en: 'Where should this money sit?', bn: 'টাকাটা কোথায় রাখা উচিত?' },
        options: [
          { text: { en: 'Kept safe as cash, earning no interest', bn: 'নগদ হিসেবে নিরাপদে, সুদ ছাড়া' }, ok: true },
          { text: { en: 'Halal shares, since they grow most', bn: 'হালাল শেয়ারে, কারণ সেগুলো বেশি বাড়ে' } },
          { text: { en: 'A new business partnership', bn: 'নতুন একটা ব্যবসার অংশীদারিতে' } },
          { text: { en: 'Gold, because it never falls', bn: 'সোনায়, কারণ এর দাম কখনো পড়ে না' } }
        ],
        why: { en: 'Short goals need money that will surely be there. Shares, gold and businesses can be down exactly when you need to pay.', bn: 'কাছের লক্ষ্যে এমন টাকা চাই, যা নিশ্চিত হাতে থাকবে। শেয়ার, সোনা বা ব্যবসা ঠিক দরকারের সময়ই নিচে থাকতে পারে।' }
      };
    },
    (R) => {
      const p = R.person(); const m = R.pick([2, 3, 4]); const amt = R.int(2, 10) * 10000;
      return {
        kind: { en: 'Spot the red flag', bn: 'বিপদসংকেত ধরুন' },
        story: L({ en: 'A page invites {p} to a "100% halal investment" with {a}. They list four features.', bn: 'একটা পেজ {p}-কে {a} নিয়ে "১০০% হালাল বিনিয়োগে" ডাকছে। চারটা বৈশিষ্ট্য লিখেছে।' }, { p, a: money(amt) }),
        ask: { en: 'Which feature is the red flag?', bn: 'কোন বৈশিষ্ট্যটা বিপদসংকেত?' },
        options: [
          { text: L({ en: 'A guaranteed {m}% profit every month', bn: 'প্রতি মাসে নিশ্চিত {m}% মুনাফা' }, { m }), ok: true },
          { text: { en: 'Profit and loss are shared by a ratio', bn: 'লাভ-ক্ষতি অনুপাতে ভাগ হবে' } },
          { text: { en: 'Yearly accounts are shown to investors', bn: 'বিনিয়োগকারীদের বছরের হিসাব দেখানো হবে' } },
          { text: { en: 'The money goes into a named business', bn: 'টাকা যাবে নাম বলা একটা ব্যবসায়' } }
        ],
        why: { en: 'Real businesses have good and bad months. A fixed, guaranteed return on money is riba, and in practice it is often a scam.', bn: 'আসল ব্যবসায় ভালো-খারাপ মাস থাকে। টাকার ওপর নির্দিষ্ট, নিশ্চিত মুনাফা মানে সুদ, আর বাস্তবে প্রায়ই প্রতারণা।' }
      };
    },
    (R) => {
      const each = R.int(5, 20) * 1000; const g = R.pick([10, 20]); const end = Math.round(3 * each * (100 + g) / 100);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'You split your money into 4 equal parts of {e} in 4 different businesses. One closes and loses everything. The other three grow by {g}.', bn: 'আপনি টাকা সমান ৪ ভাগে, প্রতিটি {e}, ৪টি আলাদা ব্যবসায় দিলেন। একটা বন্ধ হয়ে সব হারাল। বাকি তিনটা {g} বাড়ল।' }, { e: money(each), g: pct(g) }),
        ask: { en: 'How much do you have now, in taka?', bn: 'এখন আপনার কাছে কত টাকা?' },
        answer: end, tolerance: 1,
        why: L({ en: 'Three parts of {e} grew to {v}. One failure hurt, but it did not sink you. That is diversification.', bn: '{e}-এর তিনটা ভাগ বেড়ে হলো {v}। একটা ব্যর্থতা কষ্ট দিয়েছে, কিন্তু ডুবিয়ে দেয়নি। এটাই ডাইভারসিফিকেশন।' }, { e: money(each), v: money(end) })
      };
    },
    (R) => {
      const p = R.person(); const d = R.pick([15, 20, 25]); const y = R.pick([2, 3]);
      return {
        kind: { en: 'What next?', bn: 'এরপর কী?' },
        story: L({ en: '{p} invests a part of each salary in a spread of halal shares for a goal 12 years away. In year {y} the value drops {d}. The emergency fund is full and the goal has not changed.', bn: '{p} ১২ বছর দূরের একটা লক্ষ্যে প্রতি মাসের বেতনের একটা অংশ নানা হালাল শেয়ারে রাখেন। {y} বছরে মূল্য {d} কমে গেল। জরুরি তহবিল পূর্ণ, লক্ষ্যও বদলায়নি।' }, { p, d: pct(d), y }),
        ask: L({ en: 'What is the better move for {p}?', bn: '{p}-এর জন্য ভালো পদক্ষেপ কোনটা?' }, { p }),
        options: [
          { text: { en: 'Keep to the plan and keep adding each month', bn: 'পরিকল্পনা মেনে প্রতি মাসে রাখা চালিয়ে যাওয়া' }, ok: true },
          { text: { en: 'Sell everything before it falls more', bn: 'আরও পড়ার আগে সব বেচে দেওয়া' } },
          { text: { en: 'Borrow money to buy more right now', bn: 'এখনই ধার করে আরও কেনা' } },
          { text: { en: 'Move it all to a tips group for fast gains', bn: 'দ্রুত লাভের জন্য সব টিপস গ্রুপে সরানো' } }
        ],
        why: { en: 'With a long horizon and a full emergency fund, a down year is part of the road. Panic selling makes a paper loss real.', bn: 'লম্বা সময়সীমা আর পূর্ণ জরুরি তহবিল থাকলে খারাপ বছর পথেরই অংশ। ভয়ে বেচলে কাগুজে লোকসান আসল হয়ে যায়।' }
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Match the money', bn: 'টাকা মিলিয়ে দেখুন' },
        story: L({ en: '{p} is 24, has a full emergency fund and no debts, and wants to build wealth for 15 years. Big drops make {p} nervous but not panicky.', bn: '{p}-এর বয়স ২৪, জরুরি তহবিল পূর্ণ, কোনো দেনা নেই, আর ১৫ বছর ধরে সম্পদ গড়তে চান। বড় পতনে {p} চিন্তিত হন, তবে আতঙ্কিত নন।' }, { p }),
        ask: { en: 'Which plan fits best?', bn: 'কোন পরিকল্পনাটা সবচেয়ে মানানসই?' },
        options: [
          { text: { en: 'Mostly a spread of halal shares or Shariah funds, some gold', bn: 'বেশিরভাগ নানা হালাল শেয়ার বা শরিয়াহ ফান্ডে, কিছুটা সোনায়' }, ok: true },
          { text: { en: 'All of it in one friend\'s new start-up', bn: 'পুরোটা এক বন্ধুর নতুন স্টার্টআপে' } },
          { text: { en: 'All of it as cash at home for 15 years', bn: '১৫ বছর ধরে পুরোটা ঘরে নগদ' } },
          { text: { en: 'A scheme that pays a fixed amount every month', bn: 'প্রতি মাসে নির্দিষ্ট টাকা দেয় এমন একটা স্কিম' } }
        ],
        why: { en: 'A long horizon can ride out the bumps, and spreading money lowers the damage from one failure. Cash for 15 years slowly loses value to rising prices.', bn: 'লম্বা সময় হাতে থাকলে ওঠানামা সামলানো যায়, আর টাকা ছড়িয়ে রাখলে একটা ব্যর্থতার ক্ষতি কমে। ১৫ বছর নগদে রাখলে দাম বাড়ার সাথে ধীরে ধীরে মূল্য কমে।' }
      };
    }
  ]
};
