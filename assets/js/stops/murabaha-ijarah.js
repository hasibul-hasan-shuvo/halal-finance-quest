import { h, area, pills, range, stats, say, bubble } from '../core/ui.js';
import { L, money, R } from '../core/lib.js';

const COST = 60000, MONTHS = 12, MARKUP = 6000, RENT = 5000, BUYOUT = 6000, REPAIR = 8000, PLEDGE = 300;
const RATE = 0.02, LATE_FEE = 500;

// An interest loan of ৳60,000 at 2% a month over 12 months, with some months skipped after month 6.
function loanTotal(late) {
  const emi = Math.round(COST * RATE / (1 - Math.pow(1 + RATE, -MONTHS)));
  let bal = COST, paid = 0, m = 0;
  while (bal > 0 && m < 60) {
    m++;
    bal += Math.round(bal * RATE);
    if (m > 6 && m <= 6 + late) { bal += LATE_FEE; continue; }
    const p = Math.min(emi, bal); bal -= p; paid += p;
  }
  return { emi, paid };
}

const PATHS = {
  murabaha: { label: { en: 'Murabaha: cost-plus sale', bn: 'মুরাবাহা: লাভসহ বিক্রি' } },
  ijarah: { label: { en: 'Ijarah: rent, then buy', bn: 'ইজারা: ভাড়া, তারপর কেনা' } },
  loan: { label: { en: 'Interest loan', bn: 'সুদের ঋণ' } }
};

export default {
  id: 'murabaha-ijarah',
  sources: ['not_own', 'quran_2_275'],
  scholar: true,
  story: {
    en: 'Your old laptop just died, and you need a ৳60,000 one for your freelancing work. You can pay about ৳5,500 a month for a year. Three offers are on the table.',
    bn: 'পুরোনো ল্যাপটপটা হঠাৎ নষ্ট হয়ে গেল, অথচ ফ্রিল্যান্সিংয়ের কাজে ৳৬০,০০০-এর একটা ল্যাপটপ দরকার। এক বছর ধরে মাসে প্রায় ৳৫,৫০০ দিতে পারবেন। সামনে তিনটি প্রস্তাব।'
  },
  play(root, api) {
    let seller = null, path = null, late = 0, fault = false, seen = new Set(), gave = false;
    const loan0 = loanTotal(0);

    const sellerOut = area(() => {
      if (!seller) return null;
      return seller === 'b'
        ? say(true, { en: 'Right. Seller B bought the laptop and holds it in the shop. Only then can it be sold to you at a profit. The hadith below is about this.', bn: 'ঠিক। বিক্রেতা খ ল্যাপটপটা কিনে দোকানে রেখেছেন। তারপরেই কেবল লাভে আপনার কাছে বিক্রি করা যায়। নিচের হাদিসটি এ বিষয়ে।' })
        : say(false, { en: 'Seller A does not own the laptop yet, so there is nothing to sell. Taking your money first and buying later looks like a loan with a profit on top. Seller B is the one who can do murabaha.', bn: 'বিক্রেতা ক-এর কাছে ল্যাপটপটা এখনো নেই, তাই বিক্রির মতো কিছুই নেই। আগে আপনার টাকা নিয়ে পরে কেনা অনেকটা ওপরে লাভসহ ঋণের মতো। মুরাবাহা করতে পারেন বিক্রেতা খ।' });
    });

    const totals = () => {
      const pledge = late * PLEDGE;
      const lt = loanTotal(late);
      const rep = fault ? REPAIR : 0;
      return {
        murabaha: { you: COST + MARKUP + rep, seller: COST + MARKUP, charity: pledge, rep },
        ijarah: { you: RENT * MONTHS + BUYOUT, seller: RENT * MONTHS + BUYOUT, charity: pledge, rep: 0 },
        loan: { you: lt.paid + rep, seller: lt.paid, charity: 0, rep }
      };
    };

    const cmp = area(() => {
      const T = totals();
      const detail = {
        murabaha: h('div', { class: 'stack' },
          say(true, L({ en: 'The seller tells you the real cost ({c}) and the profit ({m}). The price is {p}, in 12 instalments of {k}. It is fixed once and never grows.', bn: 'বিক্রেতা আপনাকে আসল দাম ({c}) আর লাভ ({m}) খোলাখুলি জানালেন। দাম {p}, ১২ কিস্তিতে {k} করে। একবার ঠিক হলো, আর কখনো বাড়বে না।' }, { c: money(COST), m: money(MARKUP), p: money(COST + MARKUP), k: money((COST + MARKUP) / MONTHS) })),
          late ? say(null, L({ en: 'You were {n} months late. The seller still gets {p}. Many Islamic finance contracts ask for a late "charity pledge", here {x}, which goes to charity, not to the seller. Scholars differ on this.', bn: 'আপনি {n} মাস দেরি করেছেন। বিক্রেতা তবুও পাবেন {p}-ই। অনেক ইসলামি অর্থায়নের চুক্তিতে দেরির জন্য "দানের অঙ্গীকার" থাকে, এখানে {x}, যা যায় দানে, বিক্রেতার কাছে নয়। এ নিয়ে আলেমদের মধ্যে মতভেদ আছে।' }, { n: late, p: money(COST + MARKUP), x: money(T.murabaha.charity) })) : null,
          fault ? say(false, L({ en: 'The laptop is yours from day one, so the {r} screen repair is yours too (unless a warranty covers it).', bn: 'প্রথম দিন থেকেই ল্যাপটপটা আপনার, তাই {r}-এর স্ক্রিন মেরামতও আপনার (ওয়ারেন্টি থাকলে আলাদা কথা)।' }, { r: money(REPAIR) })) : null),
        ijarah: h('div', { class: 'stack' },
          say(true, L({ en: 'You rent the laptop for {r} a month. The owner keeps owning it and carries the owner\'s risks. At the end, by a separate promise, you can buy it for {b}.', bn: 'মাসে {r} ভাড়ায় ল্যাপটপটা নিলেন। মালিকানা থাকে মালিকের, মালিকের ঝুঁকিও তার। শেষে আলাদা একটা প্রতিশ্রুতি অনুযায়ী {b}-এ কিনে নিতে পারবেন।' }, { r: money(RENT), b: money(BUYOUT) })),
          late ? say(null, L({ en: 'You were {n} months late. The rent does not grow with time. A late charity pledge ({x}) may apply here too, and scholars differ on it.', bn: 'আপনি {n} মাস দেরি করেছেন। সময়ের সাথে ভাড়া বাড়ে না। এখানেও দেরির দানের অঙ্গীকার ({x}) থাকতে পারে, আর এ নিয়ে আলেমদের মতভেদ আছে।' }, { n: late, x: money(T.ijarah.charity) })) : null,
          fault ? say(true, L({ en: 'The screen dies in month 5. The owner pays the {r} repair, because a major fault is the owner\'s risk. Normal care is still on you.', bn: '৫ম মাসে স্ক্রিন নষ্ট হলো। {r}-এর মেরামত মালিকের, কারণ বড় ত্রুটির ঝুঁকি মালিকের। তবে স্বাভাবিক যত্ন আপনাকেই নিতে হবে।' }, { r: money(REPAIR) })) : null),
        loan: h('div', { class: 'stack' },
          say(false, L({ en: 'You get {c} in cash and pay {e} a month at 2% a month. On time, you pay {t}. Nothing is bought or rented by the lender: the money itself earns.', bn: 'হাতে নগদ {c} পেলেন, মাসে ২% হারে কিস্তি {e}। সময়মতো দিলে মোট দেবেন {t}। ঋণদাতা কিছুই কেনেননি, ভাড়াও দেননি: টাকা নিজেই আয় করছে।' }, { c: money(COST), e: money(loan0.emi), t: money(loan0.paid) })),
          late ? say(false, L({ en: 'You were {n} months late. Interest kept running and a late fee was added each month. The total is now {t}, and every late month makes it bigger. This is riba.', bn: 'আপনি {n} মাস দেরি করেছেন। সুদ চলতেই থাকল, আর প্রতি মাসে দেরির চার্জ যোগ হলো। মোট এখন {t}, আর দেরির প্রতিটা মাস এটা আরও বাড়ায়। এটাই সুদ।' }, { n: late, t: money(T.loan.seller) })) : null,
          fault ? say(false, L({ en: 'The repair ({r}) is also yours, on top of the loan.', bn: 'ঋণের ওপর মেরামতের খরচও ({r}) আপনার।' }, { r: money(REPAIR) })) : null)
      };
      return h('div', { class: 'stack' },
        h('div', { class: 'grid3' }, Object.keys(PATHS).map((k) => h('div', { class: 'tile stack' + (k === path ? ' on' : '') },
          h('b', null, PATHS[k].label),
          stats([
            { label: { en: 'You pay in total', bn: 'আপনি মোট দেবেন' }, value: money(T[k].you), tone: k === 'loan' ? 'coral' : 'mint' }
          ]),
          h('p', { class: 'muted' }, L({ en: 'To the seller or lender: {s}', bn: 'বিক্রেতা বা ঋণদাতা পাবেন: {s}' }, { s: money(T[k].seller) })),
          T[k].charity ? h('p', { class: 'muted' }, L({ en: 'To charity, if pledged: {c}', bn: 'অঙ্গীকার থাকলে দানে: {c}' }, { c: money(T[k].charity) })) : null,
          T[k].rep ? h('p', { class: 'muted' }, L({ en: 'Repair paid by you: {r}', bn: 'আপনার মেরামত খরচ: {r}' }, { r: money(T[k].rep) })) : null))),
        path ? detail[path] : say(null, { en: 'Tap a path above to see how it works.', bn: 'কীভাবে কাজ করে দেখতে ওপরে একটা পথে চাপুন।' }),
        seen.size === 3 ? say(null, { en: 'Notice: in the halal paths the price is set once. Only the loan grows with time. Critics also say some modern murabaha looks too much like a loan, for example when the seller never really holds the item, so look at how it is done, not only at the name.', bn: 'খেয়াল করুন: হালাল পথগুলোতে দাম একবারই ঠিক হয়। সময়ের সাথে বাড়ে শুধু ঋণটা। সমালোচকরা এটাও বলেন, এখনকার কিছু মুরাবাহা দেখতে অনেকটা ঋণের মতো, যেমন যখন বিক্রেতা আসলে জিনিসটা কখনো হাতেই নেন না। তাই শুধু নাম নয়, কীভাবে করা হচ্ছে সেটাও দেখুন।' }) : null);
    });

    root.append(
      bubble({ en: 'Same laptop, same 12 months. Why would the cost be so different?', bn: 'একই ল্যাপটপ, একই ১২ মাস। খরচে এত পার্থক্য কেন?' }, { en: 'Coach', bn: 'কোচ' }),
      h('p', { class: 'step' }, { en: '1. Two shops offer murabaha. Which one can really do it?', bn: '১. দুটো দোকান মুরাবাহার প্রস্তাব দিল। আসলে কে করতে পারে?' }),
      pills({ cols: 1, value: seller, options: [
        { value: 'a', label: { en: 'Seller A: "Pay me ৳66,000 in instalments, and I will order the laptop next week."', bn: 'বিক্রেতা ক: "কিস্তিতে আমাকে ৳৬৬,০০০ দিন, আমি পরের সপ্তাহে ল্যাপটপ অর্ডার করব।"' } },
        { value: 'b', label: { en: 'Seller B: "I bought this laptop for ৳60,000 and it is here. It is yours for ৳66,000 in 12 instalments."', bn: 'বিক্রেতা খ: "ল্যাপটপটা আমি ৳৬০,০০০-এ কিনেছি, এই যে এখানেই আছে। ১২ কিস্তিতে ৳৬৬,০০০ দিলে আপনার।"' } }
      ], onChange: (v) => { seller = v; sellerOut.draw(); } }),
      sellerOut,
      h('p', { class: 'step' }, { en: '2. Compare the three paths', bn: '২. তিনটি পথ পাশাপাশি তুলনা করুন' }),
      pills({ cols: 3, value: path, options: Object.entries(PATHS).map(([k, p]) => ({ value: k, label: p.label })), onChange: (v) => {
        path = v; seen.add(v); cmp.draw();
        if (seen.size === 3 && !gave) { gave = true; api.done(); }
      } }),
      range({ label: { en: 'Months you pay late', bn: 'কত মাস দেরিতে দেবেন' }, min: 0, max: 6, step: 1, value: late,
        fmt: (v) => v ? L({ en: '{v} months', bn: '{v} মাস' }, { v }) : { en: 'Always on time', bn: 'সবসময় সময়মতো' },
        onInput: (v) => { late = v; cmp.draw(); } }),
      pills({ cols: 2, value: fault, options: [
        { value: false, label: { en: 'No surprises', bn: 'কোনো ঝামেলা নেই' } },
        { value: true, label: L({ en: 'The screen dies in month 5 ({r} repair)', bn: '৫ম মাসে স্ক্রিন নষ্ট ({r} মেরামত)' }, { r: money(REPAIR) }) }
      ], onChange: (v) => { fault = v; cmp.draw(); } }),
      cmp
    );
  },
  learn: {
    en: '<p>In <b>murabaha</b>, a cost-plus sale, the seller first buys the item and holds it, then sells it to you at a price that shows the real cost and the profit, often paid in instalments. The seller must own the item before selling it; the hadith below is about this. The profit comes from trade, not from lending money, and once the price is agreed it never grows, even if you pay late. Many contracts take a late "charity pledge" that goes to charity, not to the seller. Scholars differ on this, and critics say some modern murabaha looks too much like a loan, so look at how it is really done.</p><p>In <b>ijarah</b>, a lease, you pay rent to use something while the owner keeps owning it and carries the owner\'s risks, like a major fault. In <b>rent-to-own</b>, a separate promise lets you buy it at the end. Both differ from an interest loan, where money is lent and the amount owed grows with time. The verse below is about trade and riba.</p>',
    bn: '<p><b>মুরাবাহা</b> মানে লাভসহ বিক্রি। বিক্রেতা আগে জিনিসটা কিনে নিজের দখলে রাখেন, তারপর আসল দাম আর লাভ খোলাখুলি জানিয়ে আপনার কাছে বিক্রি করেন, প্রায়ই কিস্তিতে। বিক্রির আগে জিনিসটা বিক্রেতার মালিকানায় থাকতেই হবে; নিচের হাদিসটি এ বিষয়ে। লাভ আসে ব্যবসা থেকে, টাকা ধার দেওয়া থেকে নয়, আর দাম একবার ঠিক হলে দেরিতে দিলেও তা আর বাড়ে না। অনেক চুক্তিতে দেরির জন্য "দানের অঙ্গীকার" নেওয়া হয়, যা যায় দানে, বিক্রেতার কাছে নয়। এ নিয়ে আলেমদের মতভেদ আছে, আর সমালোচকরা বলেন এখনকার কিছু মুরাবাহা দেখতে অনেকটা ঋণের মতো, তাই আসলে কীভাবে করা হচ্ছে তা দেখুন।</p><p><b>ইজারা</b> মানে ভাড়া চুক্তি: কোনো জিনিস ব্যবহারের জন্য ভাড়া দেন, মালিকানা থাকে মালিকের, আর বড় ত্রুটির মতো মালিকের ঝুঁকিও তার। <b>ভাড়া থেকে মালিকানায়</b> চুক্তিতে আলাদা একটা প্রতিশ্রুতির মাধ্যমে শেষে জিনিসটা কিনে নেওয়া যায়। দুটোই সুদের ঋণ থেকে আলাদা, যেখানে টাকা ধার দেওয়া হয় আর সময়ের সাথে দেনা বাড়ে। নিচের আয়াতটি ব্যবসা আর সুদ নিয়ে।</p>'
  },
  checks: [
    (R) => {
      const p = R.person(); const item = R.pick([{ en: 'a phone', bn: 'একটা ফোন' }, { en: 'a sewing machine', bn: 'একটা সেলাই মেশিন' }, { en: 'a refrigerator', bn: 'একটা ফ্রিজ' }]);
      const x = R.int(15, 45) * 1000;
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: 'A shop tells {p}: "Pay us {x} in 10 instalments for {i}. We will buy it from the importer once your first payment comes in."', bn: 'একটা দোকান {p}-কে বলল: "১০ কিস্তিতে আমাদের {x} দিন, {i} আপনার হবে। প্রথম কিস্তি এলে আমরা আমদানিকারকের কাছ থেকে কিনে আনব।"' }, { p, x: money(x), i: item }),
        ask: { en: 'What is wrong with this murabaha?', bn: 'এই মুরাবাহায় ভুলটা কোথায়?' },
        options: [
          { text: { en: 'The shop is selling something it does not own yet', bn: 'দোকান এমন জিনিস বিক্রি করছে, যা এখনো তার মালিকানায় নেই' }, ok: true },
          { text: { en: 'Instalments are never allowed', bn: 'কিস্তিতে কেনা কখনোই জায়েজ নয়' } },
          { text: { en: 'The shop is allowed no profit at all', bn: 'দোকান কোনো লাভই করতে পারবে না' } },
          { text: { en: 'Nothing, as long as the price is fixed', bn: 'কিছুই না, দাম নির্দিষ্ট থাকলেই চলে' } }
        ],
        why: { en: 'In murabaha the seller must buy and hold the item before selling it. Taking money first and buying later is closer to a loan with profit on top.', bn: 'মুরাবাহায় বিক্রেতাকে আগে জিনিসটা কিনে নিজের দখলে রাখতে হয়, তারপর বিক্রি। আগে টাকা নিয়ে পরে কেনা অনেকটা ওপরে লাভসহ ঋণের কাছাকাছি।' }
      };
    },
    (R) => {
      const p = R.person(); const price = R.int(20, 80) * 1000; const n = R.int(2, 4);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'What does the seller get?', bn: 'বিক্রেতা কত পাবেন?' },
        story: L({ en: '{p} bought a motorbike part by murabaha at a fixed price of {x}. {p} ended up paying {n} months late, and the contract has no late charge.', bn: '{p} মুরাবাহায় {x}-এর নির্দিষ্ট দামে মোটরসাইকেলের একটা যন্ত্রাংশ কিনেছেন। শেষে {p} {n} মাস দেরিতে দিয়েছেন, আর চুক্তিতে দেরির কোনো চার্জ নেই।' }, { p, x: money(price), n }),
        ask: { en: 'How much in total goes to the seller, in taka?', bn: 'বিক্রেতা মোট কত টাকা পাবেন?' },
        answer: price, tolerance: 0,
        why: L({ en: 'Still {x}. A sale price is fixed once and does not grow with time. If the seller earned more for the delay, it would be riba.', bn: 'এখনো {x}। বিক্রির দাম একবারই ঠিক হয়, সময়ের সাথে বাড়ে না। দেরির জন্য বিক্রেতা বেশি নিলে সেটা সুদ হতো।' }, { x: money(price) })
      };
    },
    (R) => {
      const p = R.person(); const item = R.pick([{ en: 'a delivery van', bn: 'একটা ডেলিভারি ভ্যান' }, { en: 'a coffee machine for a café', bn: 'ক্যাফের জন্য একটা কফি মেশিন' }, { en: 'a laptop', bn: 'একটা ল্যাপটপ' }]);
      return {
        kind: { en: 'Who pays?', bn: 'খরচ কার?' },
        story: L({ en: '{p} rents {i} by ijarah. In month 4 a major part breaks down from normal use, not from misuse.', bn: '{p} ইজারায় {i} ভাড়া নিয়েছেন। ৪র্থ মাসে স্বাভাবিক ব্যবহারেই এর একটা বড় যন্ত্রাংশ নষ্ট হলো, অপব্যবহারে নয়।' }, { p, i: item }),
        ask: { en: 'Who should pay for this major repair?', bn: 'এই বড় মেরামতের খরচ কে দেবেন?' },
        options: [
          { text: { en: 'The owner, because a major fault is the owner\'s risk', bn: 'মালিক, কারণ বড় ত্রুটির ঝুঁকি মালিকের' }, ok: true },
          { text: L({ en: '{p}, because they use it', bn: '{p}, কারণ তিনি ব্যবহার করেন' }, { p }) },
          { text: { en: 'They split it 50/50', bn: 'দুজনে ৫০/৫০ ভাগ করবেন' } },
          { text: { en: 'Nobody, the rent simply stops', bn: 'কেউ না, ভাড়া এমনিই বন্ধ হয়ে যাবে' } }
        ],
        why: { en: 'In ijarah the owner keeps ownership and its risks. The renter pays for use and normal care, and pays for damage only if they misused it.', bn: 'ইজারায় মালিকানা আর তার ঝুঁকি থাকে মালিকের। ভাড়াটিয়া দেন ব্যবহারের ভাড়া আর স্বাভাবিক যত্নের খরচ; ক্ষতির দায় তার কেবল অপব্যবহার করলে।' }
      };
    },
    (R) => {
      const n = R.pick([6, 10, 12]); const c = R.int(3, 8) * n * 1000; const m = R.int(1, 3) * n * 100;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A seller bought a fridge for {c} and sells it by murabaha with a disclosed profit of {m}, in {n} equal instalments.', bn: 'একজন বিক্রেতা {c}-এ একটা ফ্রিজ কিনে মুরাবাহায় বিক্রি করছেন, খোলাখুলি জানানো লাভ {m}, {n}টি সমান কিস্তিতে।' }, { c: money(c), m: money(m), n }),
        ask: { en: 'How much is each instalment, in taka?', bn: 'প্রতি কিস্তি কত টাকা?' },
        answer: (c + m) / n, tolerance: 1,
        why: L({ en: '({c} + {m}) ÷ {n} = {k}. The price is {t}, fixed for the whole year.', bn: '({c} + {m}) ÷ {n} = {k}। দাম {t}, পুরো সময় জুড়ে নির্দিষ্ট।' }, { c: money(c), m: money(m), n, k: money((c + m) / n), t: money(c + m) })
      };
    },
    (R) => {
      const p = R.person(); const real = R.int(40, 60) * 1000; const said = real + R.int(3, 8) * 1000;
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: 'A seller tells {p}: "This camera cost me {s}, and I add {m} profit." In truth it cost {r}.', bn: 'একজন বিক্রেতা {p}-কে বললেন: "এই ক্যামেরাটা আমার কেনা {s}-এ, আমি {m} লাভ রাখছি।" আসলে কেনা ছিল {r}-এ।' }, { p, s: money(said), m: money(5000), r: money(real) }),
        ask: { en: 'What is wrong?', bn: 'ভুলটা কোথায়?' },
        options: [
          { text: { en: 'The seller lied about the cost, and murabaha depends on honest disclosure', bn: 'তিনি কেনা দাম নিয়ে মিথ্যা বলেছেন, অথচ মুরাবাহা দাঁড়িয়ে থাকে সৎভাবে জানানোর ওপর' }, ok: true },
          { text: { en: 'Nothing, sellers may say any cost', bn: 'কিছুই না, বিক্রেতা যেকোনো দাম বলতে পারেন' } },
          { text: { en: 'The profit should have been a percentage', bn: 'লাভটা শতাংশে হওয়া উচিত ছিল' } },
          { text: { en: 'Cameras cannot be sold by murabaha', bn: 'ক্যামেরা মুরাবাহায় বিক্রি করা যায় না' } }
        ],
        why: { en: 'Murabaha is a sale where the buyer is told the real cost and the profit. Hiding or inflating the cost is cheating, and it breaks the deal.', bn: 'মুরাবাহা এমন বিক্রি, যেখানে ক্রেতাকে আসল দাম আর লাভ জানানো হয়। দাম লুকানো বা বাড়িয়ে বলা প্রতারণা, এতে চুক্তিটাই নষ্ট হয়।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a);
      const cases = [
        { ok: 'mudaraba', s: { en: '{a} gives {b} money to run a food cart. {b} does all the work, and profit is split 40/60.', bn: '{a} একটা খাবারের গাড়ি চালাতে {b}-কে টাকা দিলেন। সব কাজ {b}-এর, আর লাভ ভাগ ৪০/৬০।' } },
        { ok: 'musharaka', s: { en: '{a} and {b} both put money into a print shop, both work there, and share profit by an agreed ratio.', bn: '{a} আর {b} দুজনেই একটা প্রিন্টের দোকানে টাকা দিলেন, দুজনেই কাজ করেন, আর লাভ ভাগ করেন ঠিক করা অনুপাতে।' } },
        { ok: 'murabaha', s: { en: 'A shop buys a sewing machine and sells it to {a} at its cost plus a stated profit, in 6 instalments.', bn: 'একটা দোকান সেলাই মেশিন কিনে {a}-এর কাছে কেনা দাম আর জানানো লাভসহ ৬ কিস্তিতে বিক্রি করল।' } },
        { ok: 'ijarah', s: { en: '{a} pays {b} a monthly fee to use {b}\'s camera for wedding shoots. {b} still owns it and fixes major faults.', bn: 'বিয়ের ছবি তুলতে {a} মাসিক ভাড়ায় {b}-এর ক্যামেরা নেন। মালিক এখনো {b}, বড় ত্রুটি সারান তিনিই।' } },
        { ok: 'qard', s: { en: '{a} lends {b} money for an exam fee, to be returned as the same amount next month.', bn: '{a} পরীক্ষার ফি দিতে {b}-কে টাকা ধার দিলেন, পরের মাসে ঠিক একই অঙ্ক ফেরত দেবেন।' } }
      ];
      const c = R.pick(cases);
      const names = { mudaraba: { en: 'Mudaraba', bn: 'মুদারাবা' }, musharaka: { en: 'Musharaka', bn: 'মুশারাকা' }, murabaha: { en: 'Murabaha', bn: 'মুরাবাহা' }, ijarah: { en: 'Ijarah', bn: 'ইজারা' }, qard: { en: 'Qard hasan', bn: 'কর্জে হাসানা' } };
      const why = {
        mudaraba: { en: 'One side brings the money, the other the work, and profit is shared by ratio: mudaraba.', bn: 'এক পক্ষের টাকা, অন্য পক্ষের শ্রম, আর লাভ ভাগ অনুপাতে: মুদারাবা।' },
        musharaka: { en: 'Both bring money and share profit by an agreed ratio, and loss by money: musharaka.', bn: 'দুজনেই টাকা দেন, লাভ ভাগ হয় ঠিক করা অনুপাতে, আর লোকসান টাকার অনুপাতে: মুশারাকা।' },
        murabaha: { en: 'The seller owns the item and sells it at cost plus a stated profit: murabaha.', bn: 'বিক্রেতা জিনিসটার মালিক, আর কেনা দামের সাথে জানানো লাভ রেখে বিক্রি করেন: মুরাবাহা।' },
        ijarah: { en: 'Paying to use something while the owner keeps it and its risks: ijarah.', bn: 'মালিকানা আর ঝুঁকি মালিকের রেখে কোনো জিনিস ব্যবহারের ভাড়া দেওয়া: ইজারা।' },
        qard: { en: 'Money lent to help and returned as the same amount: qard hasan.', bn: 'সাহায্যের জন্য ধার, ফেরত আসবে একই অঙ্কে: কর্জে হাসানা।' }
      };
      return {
        kind: { en: 'Which deal is this?', bn: 'এটা কোন চুক্তি?' },
        story: L(c.s, { a, b }),
        ask: { en: 'Name the deal.', bn: 'চুক্তিটার নাম বলুন।' },
        options: Object.keys(names).map((k) => ({ text: names[k], ok: k === c.ok })),
        why: why[c.ok]
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a); const x = R.int(10, 40) * 1000;
      const cases = [
        { ok: 'riba', s: { en: '{a} lends {b} {x} and asks for {y} back after six months.', bn: '{a} {b}-কে {x} ধার দিয়ে ছয় মাস পর {y} ফেরত চাইলেন।' } },
        { ok: 'sale', s: { en: '{a}\'s shop owns a tablet and sells it to {b} for {y}, a fixed price paid over six months.', bn: '{a}-এর দোকানের নিজের একটা ট্যাবলেট {b}-এর কাছে {y}-এ বিক্রি হলো, নির্দিষ্ট দামে, ছয় মাসে পরিশোধ।' } },
        { ok: 'rent', s: { en: '{a} rents a generator to {b} for a monthly fee. {a} still owns it and fixes major faults.', bn: '{a} মাসিক ভাড়ায় {b}-কে একটা জেনারেটর দিলেন। মালিক এখনো {a}, বড় ত্রুটি সারান তিনিই।' } }
      ];
      const c = R.pick(cases);
      const names = { riba: { en: 'Riba: an extra fixed on a loan', bn: 'সুদ: ঋণের ওপর ঠিক করা বাড়তি' }, sale: { en: 'A halal sale', bn: 'হালাল বিক্রি' }, rent: { en: 'A halal rental', bn: 'হালাল ভাড়া' } };
      const why = {
        riba: { en: 'Money was lent and more money must come back. The extra is riba, whatever it is called.', bn: 'টাকা ধার দেওয়া হলো, আর ফেরত দিতে হবে বেশি টাকা। এই বাড়তিটাই সুদ, নাম তার যা-ই হোক।' },
        sale: { en: 'The shop owned the tablet and sold it at one fixed price. The profit comes from trade.', bn: 'ট্যাবলেটটা দোকানের মালিকানায় ছিল, আর একটা নির্দিষ্ট দামে বিক্রি হলো। লাভ এসেছে ব্যবসা থেকে।' },
        rent: { en: 'The owner keeps the generator and its risks and earns rent for its use. That is ijarah.', bn: 'জেনারেটর আর তার ঝুঁকি মালিকের, আর ব্যবহারের জন্য তিনি ভাড়া পান। এটাই ইজারা।' }
      };
      return {
        kind: { en: 'Is this riba?', bn: 'এটা কি সুদ?' },
        story: L(c.s, { a, b, x: money(x), y: money(x + x / 10) }),
        ask: { en: 'What is it?', bn: 'এটা কী?' },
        options: Object.keys(names).map((k) => ({ text: names[k], ok: k === c.ok })),
        why: why[c.ok]
      };
    }
  ]
};
