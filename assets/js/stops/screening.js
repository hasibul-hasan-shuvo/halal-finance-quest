import { h, area, pills, range, bar, stats, say, bubble } from '../core/ui.js';
import { L, money, pct } from '../core/lib.js';

// Made-up companies. Ratios are % of market value; income is % of total income that is not halal (mostly interest).
const COS = [
  { id: 'tex', name: { en: 'Tara Textiles Ltd', bn: 'তারা টেক্সটাইলস লিমিটেড' }, biz: { en: 'Makes and exports shirts and knitwear', bn: 'শার্ট আর নিটওয়্যার বানায়, রপ্তানি করে' }, halal: true, debt: 18, cash: 6, income: 1.2 },
  { id: 'drink', name: { en: 'Jhorna Drinks Ltd', bn: 'ঝরনা ড্রিংকস লিমিটেড' }, biz: { en: 'Makes bottled water and soft drinks', bn: 'বোতলজাত পানি আর কোমল পানীয় বানায়' }, halal: true, debt: 44, cash: 9, income: 0.8 },
  { id: 'lend', name: { en: 'Easy Credit Finance PLC', bn: 'ইজি ক্রেডিট ফাইন্যান্স পিএলসি' }, biz: { en: 'Lends money and earns interest on the loans', bn: 'টাকা ধার দেয়, ঋণের ওপর সুদ আয় করে' }, halal: false, debt: 72, cash: 40, income: 91 },
  { id: 'casino', name: { en: 'Lucky Star Resort Ltd', bn: 'লাকি স্টার রিসোর্ট লিমিটেড' }, biz: { en: 'Runs a hotel with a casino and a bar', bn: 'ক্যাসিনো আর বারসহ একটা হোটেল চালায়' }, halal: false, debt: 24, cash: 11, income: 38 },
  { id: 'pharma', name: { en: 'Shefa Pharma Ltd', bn: 'শেফা ফার্মা লিমিটেড' }, biz: { en: 'Makes medicines and saline', bn: 'ওষুধ আর স্যালাইন বানায়' }, halal: true, debt: 31, cash: 12, income: 2.6 }
];
const RULES = {
  third: { label: { en: 'One third (33%)', bn: 'এক-তৃতীয়াংশ (৩৩%)' }, debt: 33, cash: 33 },
  thirty: { label: { en: 'AAOIFI style (30%)', bn: 'AAOIFI-র মতো (৩০%)' }, debt: 30, cash: 30 }
};
const INCOME_MAX = 5;

const tests = (c, r) => [
  { k: 'biz', ok: c.halal, label: { en: 'Core business is halal', bn: 'মূল ব্যবসা হালাল' }, show: c.halal ? { en: 'Yes', bn: 'হ্যাঁ' } : { en: 'No', bn: 'না' } },
  { k: 'debt', ok: c.debt < r.debt, label: L({ en: 'Interest-bearing debt below {x}', bn: 'সুদভিত্তিক ঋণ {x}-এর কম' }, { x: pct(r.debt) }), v: c.debt, max: r.debt },
  { k: 'cash', ok: c.cash < r.cash, label: L({ en: 'Interest-bearing cash below {x}', bn: 'সুদ পাওয়া জমা {x}-এর কম' }, { x: pct(r.cash) }), v: c.cash, max: r.cash },
  { k: 'income', ok: c.income < INCOME_MAX, label: L({ en: 'Non-halal income below {x}', bn: 'হারাম আয় {x}-এর কম' }, { x: pct(INCOME_MAX) }), v: c.income, max: INCOME_MAX }
];
const passes = (c, r) => tests(c, r).every((x) => x.ok);

export default {
  id: 'screening',
  sources: ['quran_2_275', 'gharar'],
  scholar: true,
  story: {
    en: 'You want to own halal shares. Five companies on the stock exchange look interesting. Before buying, you put each one through a Shariah screen, the way a halal index does.',
    bn: 'আপনি হালাল শেয়ারের মালিক হতে চান। স্টক এক্সচেঞ্জের পাঁচটা কোম্পানি চোখে পড়েছে। কেনার আগে, হালাল সূচক যেভাবে করে, সেভাবে প্রতিটাকে শরিয়াহ স্ক্রিনিংয়ের ভেতর দিয়ে নিয়ে যান।'
  },
  play(root, api) {
    let rule = 'third', gave = false, pickCo = 'tex', divAmt = 5000;
    const guess = {}; // id -> true (passes) / false (fails)

    const board = area(() => {
      const r = RULES[rule];
      return h('div', { class: 'stack' }, COS.map((c, i) => {
        const g = guess[c.id];
        const real = passes(c, r);
        const head = h('div', { class: 'stack' },
          h('b', null, L({ en: '{n}. {c}', bn: '{n}. {c}' }, { n: i + 1, c: c.name })),
          h('span', { class: 'muted' }, c.biz),
          h('div', { class: 'row' },
            h('span', { class: 'm' }, L({ en: 'Debt {d}', bn: 'ঋণ {d}' }, { d: pct(c.debt) })),
            h('span', { class: 'm' }, L({ en: 'Interest cash {d}', bn: 'সুদের জমা {d}' }, { d: pct(c.cash) })),
            h('span', { class: 'm' }, L({ en: 'Non-halal income {d}', bn: 'হারাম আয় {d}' }, { d: pct(c.income) }))));
        const ask = pills({ cols: 2, value: g === undefined ? null : g, options: [
          { value: true, label: { en: 'Passes', bn: 'পাস' } },
          { value: false, label: { en: 'Fails', bn: 'ফেল' } }
        ], onChange: (v) => { guess[c.id] = v; board.draw(); score.draw(); tool.draw(); if (!gave && COS.every((x) => guess[x.id] !== undefined)) { gave = true; api.done(); } } });
        let reveal = null;
        if (g !== undefined) {
          const ts = tests(c, r);
          reveal = h('div', { class: 'stack' },
            say(g === real, [g === real ? { en: 'Right call. ', bn: 'ঠিক রায়। ' } : { en: 'Not this time. ', bn: 'এবার হয়নি। ' }, real
              ? { en: 'It passes every test under this rule set.', bn: 'এই নিয়মে সব পরীক্ষায় পাস।' }
              : !c.halal ? { en: 'It fails at the first test. When the main business is not halal, the ratios do not matter.', bn: 'প্রথম পরীক্ষাতেই ফেল। মূল ব্যবসা হালাল না হলে অনুপাত দেখার দরকারই নেই।' }
                : { en: 'The business is fine, but its finances fail a ratio test.', bn: 'ব্যবসা ঠিক আছে, কিন্তু আর্থিক অনুপাতের একটা পরীক্ষায় ফেল।' }]),
            ts.map((x) => x.k === 'biz'
              ? h('span', { class: 'chipx ' + (x.ok ? 'ok' : 'bad') }, x.label, ': ', x.show)
              : bar({ label: [x.ok ? '✓ ' : '✗ ', x.label], value: pct(x.v), frac: Math.min(1, x.v / (x.max * 2)), tone: x.ok ? 'mint' : 'coral' })),
            c.id === 'pharma' ? say(null, { en: 'Switch the rule set above. At 31% debt this company passes the one-third rule but fails the stricter 30% rule. Standards really do differ.', bn: 'ওপরে নিয়মটা বদলে দেখুন। ৩১% ঋণ নিয়ে কোম্পানিটা এক-তৃতীয়াংশের নিয়মে পাস, কিন্তু ৩০%-এর কড়া নিয়মে ফেল। মানদণ্ডে সত্যিই পার্থক্য আছে।' }) : null);
        }
        return h('div', { class: 'tile stack' }, head, ask, reveal);
      }));
    });

    const score = area(() => {
      const r = RULES[rule];
      const done = COS.filter((c) => guess[c.id] !== undefined);
      const right = done.filter((c) => guess[c.id] === passes(c, r)).length;
      return stats([
        { label: { en: 'Screened', bn: 'যাচাই হয়েছে' }, value: L({ en: '{a} of 5', bn: '৫-এর মধ্যে {a}' }, { a: done.length }), tone: 'sky' },
        { label: { en: 'You judged right', bn: 'সঠিক রায়' }, value: L({ en: '{a} of {b}', bn: '{b}-এর মধ্যে {a}' }, { a: right, b: done.length }), tone: right === done.length ? 'mint' : 'amber' },
        { label: { en: 'Pass under this rule', bn: 'এই নিয়মে পাস' }, value: L({ en: '{a} companies', bn: '{a}টি কোম্পানি' }, { a: COS.filter((c) => passes(c, r)).length }), tone: 'violet' }
      ]);
    });

    const tool = area(() => {
      if (!COS.every((x) => guess[x.id] !== undefined)) return say(null, { en: 'Judge all five to unlock the purification calculator.', bn: 'পাঁচটাই যাচাই করলে পরিশুদ্ধির হিসাব খুলবে।' });
      const ok = COS.filter((c) => passes(c, RULES[rule]));
      if (!ok.find((c) => c.id === pickCo)) pickCo = ok[0].id;
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, { en: 'Purify your dividend', bn: 'লভ্যাংশ পরিশুদ্ধ করুন' }),
        h('p', null, { en: 'Even a company that passes may earn a little interest, for example on money sitting in a bank. Your share of that small part is not yours to keep. You give it away to charity, without counting it as your own sadaqah.', bn: 'স্ক্রিনিংয়ে পাস করা কোম্পানিরও সামান্য সুদের আয় থাকতে পারে, যেমন ব্যাংকে পড়ে থাকা টাকার ওপর। সেই ছোট্ট অংশে আপনার ভাগটা রাখার নয়। তা দান করে দিন, নিজের সদকা হিসেবে না ধরে।' }),
        pills({ cols: ok.length, value: pickCo, options: ok.map((x) => ({ value: x.id, label: x.name })), onChange: (v) => { pickCo = v; tool.draw(); } }),
        range({ label: { en: 'Dividend you received', bn: 'আপনার পাওয়া লভ্যাংশ' }, min: 500, max: 20000, step: 500, value: divAmt, fmt: (v) => money(v), onInput: (v) => { divAmt = v; out.draw(); } }),
        out.draw());
    });
    const out = area(() => {
      const c = COS.find((x) => x.id === pickCo);
      const give = Math.round(divAmt * c.income / 100);
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Non-halal part', bn: 'হারাম অংশ' }, value: pct(c.income), tone: 'amber' },
          { label: { en: 'Give away', bn: 'দান করে দিন' }, value: money(give), tone: 'coral' },
          { label: { en: 'Yours to keep', bn: 'আপনার থাকল' }, value: money(divAmt - give), tone: 'mint' }
        ]),
        say(null, L({ en: '{d} × {p} = {g}. Small, but it keeps the rest clean.', bn: '{d} × {p} = {g}। অঙ্কটা ছোট, কিন্তু বাকিটা পরিষ্কার থাকে।' }, { d: money(divAmt), p: pct(c.income), g: money(give) })));
    });

    root.append(
      bubble({ en: 'Four questions for every company. What does it do? How much interest-bearing debt does it carry? How much of its money earns interest? How much of its income is not halal?', bn: 'প্রতিটা কোম্পানির জন্য চারটা প্রশ্ন। কোম্পানিটা কী করে? সুদভিত্তিক ঋণ কতটা? তার কত টাকা সুদ পাওয়ার জায়গায় রাখা? আয়ের কতটা হারাম উৎস থেকে?' }, { en: 'Screener', bn: 'স্ক্রিনার' }),
      h('p', { class: 'step' }, { en: '1. Choose a rule set', bn: '১. একটা নিয়ম বেছে নিন' }),
      pills({ cols: 2, value: rule, options: Object.entries(RULES).map(([k, r]) => ({ value: k, label: r.label })), onChange: (v) => { rule = v; board.draw(); score.draw(); tool.draw(); } }),
      h('p', { class: 'muted' }, { en: 'Ratios here are measured against market value. Some standards measure against total assets or an average over two or three years instead.', bn: 'এখানে অনুপাতগুলো বাজারমূল্যের সাথে তুলনা করে মাপা। কিছু মানদণ্ড এর বদলে মোট সম্পদ বা দুই-তিন বছরের গড়ের সাথে মাপে।' }),
      h('p', { class: 'step' }, { en: '2. Pass or fail? Judge each company', bn: '২. পাস না ফেল? প্রতিটা কোম্পানির রায় দিন' }),
      score, board, tool
    );
  },
  learn: {
    en: '<p>Buying a share makes you a part-owner, so you share in what the company does and how it is financed. A <b>Shariah screen</b> checks this in two steps. First the <b>business screen</b>: the main business must be halal, so a lender living on interest, a casino or a brewery is out at once. Then the <b>financial screens</b>: interest-bearing debt, and cash kept in interest-bearing deposits, should each stay below about one third of the company\'s value, and income from non-halal sources should stay below about 5%. The Quran verse below is about trade and riba.</p><p>Standards differ a little. AAOIFI, the body that writes Islamic finance standards, uses 30%, many index providers use 33%, and some divide by total assets instead of market value. So a company can pass one screen and fail another. Whatever passes still needs <b>purification</b>: give away the non-halal share of your dividend to charity. Bangladesh\'s main stock exchange also publishes a Shariah index of screened companies. Scholars differ on some details, so for your own case ask a qualified scholar.</p>',
    bn: '<p>শেয়ার কিনলে আপনি আংশিক মালিক হন, তাই কোম্পানি কী করে আর কীভাবে টাকা জোগাড় করে, তারও ভাগীদার হন। <b>শরিয়াহ স্ক্রিনিং</b> এটা দুই ধাপে যাচাই করে। প্রথমে <b>ব্যবসার স্ক্রিন</b>: মূল ব্যবসা হালাল হতে হবে, তাই সুদে চলা ঋণদাতা, ক্যাসিনো বা মদের কারখানা শুরুতেই বাদ। তারপর <b>আর্থিক স্ক্রিন</b>: সুদভিত্তিক ঋণ আর সুদ পাওয়া জমায় রাখা নগদ, দুটোই কোম্পানির মূল্যের মোটামুটি এক-তৃতীয়াংশের নিচে থাকা চাই, আর হারাম উৎসের আয় মোটামুটি ৫%-এর নিচে। নিচের আয়াতটি ব্যবসা আর সুদ নিয়ে।</p><p>মানদণ্ডে কিছুটা পার্থক্য আছে। ইসলামি অর্থনীতির মানদণ্ড তৈরি করা প্রতিষ্ঠান AAOIFI ধরে ৩০%, অনেক সূচক প্রতিষ্ঠান ধরে ৩৩%, আর কেউ কেউ বাজারমূল্যের বদলে মোট সম্পদ দিয়ে ভাগ করে। তাই একটা কোম্পানি এক স্ক্রিনে পাস আর আরেকটায় ফেল করতে পারে। যা পাস করে, তারও <b>পরিশুদ্ধি</b> দরকার: লভ্যাংশের হারাম অংশটুকু দান করে দিন। বাংলাদেশের প্রধান স্টক এক্সচেঞ্জ যাচাই করা কোম্পানিগুলো নিয়ে একটা শরিয়াহ সূচকও প্রকাশ করে। কিছু খুঁটিনাটিতে আলেমদের মতভেদ আছে, তাই নিজের ক্ষেত্রে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।</p>'
  },
  checks: [
    (R) => {
      const which = R.pick(['debt', 'cash', 'income']);
      const d = which === 'debt' ? R.int(38, 55) : R.int(8, 25);
      const c = which === 'cash' ? R.int(36, 50) : R.int(3, 15);
      const inc = which === 'income' ? R.int(7, 15) : R.pick([0.5, 1, 1.5, 2, 3]);
      const biz = R.pick([{ en: 'a cement maker', bn: 'একটা সিমেন্ট কোম্পানি' }, { en: 'a shoe factory', bn: 'একটা জুতার কারখানা' }, { en: 'a rice mill', bn: 'একটা চালকল' }]);
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: 'The company is {b}. Interest-bearing debt is {d} of its value, interest-bearing cash is {c}, and non-halal income is {i} of its income.', bn: 'কোম্পানিটা {b}। সুদভিত্তিক ঋণ তার মূল্যের {d}, সুদ পাওয়া জমা {c}, আর হারাম আয় মোট আয়ের {i}।' }, { b: biz, d: pct(d), c: pct(c), i: pct(inc) }),
        ask: { en: 'Using the common one-third and 5% rules, which test does it fail?', bn: 'প্রচলিত এক-তৃতীয়াংশ আর ৫%-এর নিয়মে কোন পরীক্ষায় এটা ফেল?' },
        options: [
          { text: { en: 'The debt test', bn: 'ঋণের পরীক্ষা' }, ok: which === 'debt' },
          { text: { en: 'The interest-bearing cash test', bn: 'সুদ পাওয়া জমার পরীক্ষা' }, ok: which === 'cash' },
          { text: { en: 'The non-halal income test', bn: 'হারাম আয়ের পরীক্ষা' }, ok: which === 'income' },
          { text: { en: 'The business test', bn: 'ব্যবসার পরীক্ষা' } }
        ],
        why: { en: 'The business itself is halal. Then compare each ratio with its limit: debt and interest-bearing cash below about one third, non-halal income below 5%. Only one is over.', bn: 'ব্যবসাটা নিজে হালাল। এরপর প্রতিটা অনুপাত তার সীমার সাথে মেলান: ঋণ আর সুদের জমা এক-তৃতীয়াংশের নিচে, হারাম আয় ৫%-এর নিচে। শুধু একটাই সীমা ছাড়িয়েছে।' }
      };
    },
    (R) => {
      const p = R.person(); const d = R.int(4, 40) * 500; const inc = R.pick([1, 2, 3, 4]); const g = d * inc / 100;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{p} got a dividend of {d} from a company that passed the screen. {i} of the company\'s income came from interest.', bn: 'স্ক্রিনিংয়ে পাস করা একটা কোম্পানি থেকে {p} লভ্যাংশ পেলেন {d}। কোম্পানির আয়ের {i} এসেছে সুদ থেকে।' }, { p, d: money(d), i: pct(inc) }),
        ask: { en: 'How much should be given away to purify it, in taka?', bn: 'পরিশুদ্ধ করতে কত টাকা দান করে দেওয়া উচিত?' },
        answer: g, tolerance: 1,
        why: L({ en: '{d} × {i} = {g}. That part goes to charity, and the rest is clean to keep.', bn: '{d} × {i} = {g}। এই অংশটা দান করুন, বাকিটা নিশ্চিন্তে রাখুন।' }, { d: money(d), i: pct(inc), g: money(g) })
      };
    },
    (R) => {
      const mv = R.int(2, 9) * 100; const debt = Math.round(mv * R.pick([0.15, 0.2, 0.25, 0.31, 0.4, 0.45, 0.5])); const ans = Math.round(debt / mv * 100);
      return {
        type: 'number',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A furniture maker has {d} crore taka of interest-bearing loans. All its shares together are worth {m} crore taka on the market.', bn: 'একটা ফার্নিচার কোম্পানির সুদভিত্তিক ঋণ {d} কোটি টাকা। বাজারে তার সব শেয়ারের মোট দাম {m} কোটি টাকা।' }, { d: debt, m: mv }),
        ask: { en: 'What is its debt ratio, in percent? (round to a whole number)', bn: 'তার ঋণের অনুপাত কত শতাংশ? (পূর্ণসংখ্যায়)' },
        answer: ans, tolerance: 1,
        why: L({ en: '{d} ÷ {m} × 100 ≈ {a}%. {v}', bn: '{d} ÷ {m} × ১০০ ≈ {a}%। {v}' }, { d: debt, m: mv, a: ans,
          v: ans < 30 ? { en: 'That is below both 30% and 33%, so it passes this test.', bn: 'এটা ৩০% আর ৩৩% দুটোরই নিচে, তাই এই পরীক্ষায় পাস।' }
            : ans < 33 ? { en: 'That passes a 33% rule but fails a 30% rule.', bn: 'এটা ৩৩%-এর নিয়মে পাস, কিন্তু ৩০%-এর নিয়মে ফেল।' }
              : { en: 'That is over one third, so it fails this test.', bn: 'এটা এক-তৃতীয়াংশের বেশি, তাই এই পরীক্ষায় ফেল।' } })
      };
    },
    (R) => {
      const p = R.person(); const x = R.pick([31, 32]);
      return {
        kind: { en: 'Which is right?', bn: 'কোনটা ঠিক?' },
        story: L({ en: 'A paint company has interest-bearing debt of {x} of its market value. Everything else is fine. {p} sees it inside one halal index but not in another.', bn: 'একটা রং কোম্পানির সুদভিত্তিক ঋণ তার বাজারমূল্যের {x}। বাকি সব ঠিক আছে। {p} দেখলেন, এক হালাল সূচকে কোম্পানিটা আছে, আরেকটায় নেই।' }, { p, x: pct(x) }),
        ask: { en: 'What explains this?', bn: 'এর ব্যাখ্যা কী?' },
        options: [
          { text: { en: 'One standard allows up to 33%, the other only 30%', bn: 'একটা মানদণ্ড ৩৩% পর্যন্ত মানে, আরেকটা শুধু ৩০%' }, ok: true },
          { text: { en: 'One of the indexes made a mistake', bn: 'কোনো একটা সূচক ভুল করেছে' } },
          { text: { en: 'Debt does not matter in screening', bn: 'স্ক্রিনিংয়ে ঋণের কোনো ভূমিকা নেই' } }
        ],
        why: { en: 'Standards differ a little in their limits and in how they measure. Near the line, a company can pass one screen and fail another.', bn: 'মানদণ্ডগুলোর সীমা আর মাপার পদ্ধতিতে কিছুটা পার্থক্য আছে। সীমার কাছাকাছি থাকলে কোম্পানি এক স্ক্রিনে পাস, আরেকটায় ফেল করতে পারে।' }
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Which fails first?', bn: 'কোনটা শুরুতেই বাদ?' },
        story: L({ en: '{p} is looking at four listed companies, all with low debt and little interest income.', bn: '{p} চারটা তালিকাভুক্ত কোম্পানি দেখছেন, সবগুলোর ঋণ কম, সুদের আয়ও সামান্য।' }, { p }),
        ask: { en: 'Which one fails the business screen?', bn: 'কোনটা ব্যবসার স্ক্রিনেই ফেল?' },
        options: [
          { text: { en: 'A company that makes cigarettes and beer', bn: 'সিগারেট আর বিয়ার বানানো একটা কোম্পানি' }, ok: true },
          { text: { en: 'A ceramic tiles maker', bn: 'সিরামিক টাইলস বানানো একটা কোম্পানি' } },
          { text: { en: 'A mobile phone assembler', bn: 'মোবাইল ফোন সংযোজনের একটা কোম্পানি' } },
          { text: { en: 'A frozen food maker', bn: 'ফ্রোজেন ফুড বানানো একটা কোম্পানি' } }
        ],
        why: { en: 'The business test comes first. Alcohol makes the core business non-halal, so low debt cannot save it. Many screens also leave out tobacco.', bn: 'ব্যবসার পরীক্ষাই প্রথম। মদ থাকায় মূল ব্যবসাটা হালাল নয়, তাই ঋণ কম হলেও লাভ নেই। অনেক স্ক্রিন তামাকও বাদ দেয়।' }
      };
    },
    (R) => {
      const p = R.person(); const now = R.int(40, 55);
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{p} bought shares of a steel maker that passed the screen last year. This year it took a large interest-bearing loan, and its debt ratio rose to {n}.', bn: '{p} গত বছর স্ক্রিনিংয়ে পাস করা একটা স্টিল কোম্পানির শেয়ার কিনেছিলেন। এ বছর কোম্পানিটা বড় একটা সুদভিত্তিক ঋণ নিয়েছে, আর ঋণের অনুপাত উঠেছে {n}-এ।' }, { p, n: pct(now) }),
        ask: L({ en: 'What should {p} expect?', bn: '{p}-এর কী আশা করা উচিত?' }, { p }),
        options: [
          { text: { en: 'It may now fail the screen, since screens are checked again regularly', bn: 'এখন হয়তো স্ক্রিনে ফেল করবে, কারণ স্ক্রিনিং নিয়মিত আবার হয়' }, ok: true },
          { text: { en: 'Once a company passes, it stays halal forever', bn: 'একবার পাস করলে কোম্পানি চিরকাল হালাল' } },
          { text: { en: 'Debt only matters for new buyers, not for owners', bn: 'ঋণ শুধু নতুন ক্রেতার জন্য, মালিকদের জন্য নয়' } }
        ],
        why: { en: 'A company\'s finances change, so halal indexes screen again every few months. If a share stops passing, many scholars advise selling it within a reasonable time. Ask a scholar for your own case.', bn: 'কোম্পানির আর্থিক অবস্থা বদলায়, তাই হালাল সূচকগুলো কয়েক মাস পরপর আবার যাচাই করে। কোনো শেয়ার পাস করা বন্ধ করলে অনেক আলেম যুক্তিসঙ্গত সময়ের মধ্যে তা বেচে দিতে বলেন। নিজের ক্ষেত্রে একজন আলেমকে জিজ্ঞেস করুন।' }
      };
    }
  ]
};
