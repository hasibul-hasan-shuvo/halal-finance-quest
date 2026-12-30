import { h, area, pills, range, bar, stats, say, bubble } from '../core/ui.js';
import { L, money, pct } from '../core/lib.js';

const START = 20000;   // the card balance
const RATE = 0.02;     // about 2% a month
const CAP = 120;       // stop the run after 10 years

// Month by month: the charge is added, then the payment comes off.
function simulate(pay) {
  const rows = [{ m: 0, bal: START, paid: 0 }];
  let bal = START, paid = 0;
  for (let m = 1; m <= CAP && bal > 0; m++) {
    bal += Math.round(bal * RATE);
    const p = Math.min(pay, bal);
    bal -= p; paid += p;
    rows.push({ m, bal, paid });
  }
  return rows;
}

const PHONE_PRICE = 25200, PHONE_N = 6;

export default {
  id: 'riba',
  sources: ['riba_curse', 'quran_2_275', 'refuge_debt'],
  scholar: false,
  story: {
    en: 'A shiny offer pops up: "Get ৳20,000 now, pay just ৳500 a month!" The small print says the charge is about 2% a month. Let us see where "just ৳500" leads.',
    bn: 'চকচকে একটা অফার এলো: "এখনই নিন ৳২০,০০০, মাসে মাত্র ৳৫০০ দিন!" ছোট অক্ষরে লেখা, মাসে প্রায় ২% চার্জ। দেখা যাক "মাত্র ৳৫০০" আপনাকে কোথায় নিয়ে যায়।'
  },
  play(root, api) {
    let pay = 500, rows = simulate(pay), at = 0, timer = null, finished = false, traded = null, gold = null, gave = false;
    const check = () => { if (!gave && finished && traded) { gave = true; api.done(); } };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

    const end = () => { stop(); at = rows.length - 1; finished = true; sim.draw(); check(); };
    const run = () => {
      if (finished) { at = 0; finished = false; }
      if (reduce()) return end();
      stop();
      timer = setInterval(() => {
        if (!root.isConnected) return stop();
        at++;
        if (at >= rows.length - 1) return end();
        sim.draw();
      }, 90);
      sim.draw();
    };

    const sim = area(() => {
      const r = rows[at], last = rows[rows.length - 1];
      const cleared = last.bal <= 0;
      const extra = r.paid - (START - r.bal);
      const topPaid = Math.max(START * 2, last.paid);
      const years = rows.filter((x) => x.m > 0 && x.m % 12 === 0 && x.m <= r.m);
      const verdict = !finished ? null : cleared
        ? say(false, L({ en: 'Paying {p} a month, it takes {n} months (about {y} years) to clear. You pay {t} in total, so {x} is pure extra. That extra, fixed on a loan, is riba.', bn: 'মাসে {p} দিলে শোধ হতে লাগে {n} মাস (প্রায় {y} বছর)। মোট দেন {t}, মানে {x} একেবারে বাড়তি। ঋণের ওপর আগে থেকে ঠিক করা এই বাড়তিটাই সুদ।' },
          { p: money(pay), n: last.m, y: Math.round(last.m / 12 * 10) / 10, t: money(last.paid), x: money(last.paid - START) }))
        : say(false, L({ en: 'At {p} a month you only cover the monthly charge. After 10 years you have paid {t} and you still owe {b}. This is how debt traps people.', bn: 'মাসে {p} দিলে শুধু মাসের চার্জটাই শোধ হয়। ১০ বছর পর আপনি দিয়ে ফেলেছেন {t}, তবুও দেনা রয়ে গেছে {b}। ঋণের ফাঁদ ঠিক এভাবেই মানুষকে আটকে ফেলে।' },
          { p: money(pay), t: money(last.paid), b: money(last.bal) }));
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Month', bn: 'মাস' }, value: L({ en: '{m}', bn: '{m}' }, { m: r.m }), tone: 'sky' },
          { label: { en: 'Still owed', bn: 'বাকি দেনা' }, value: money(r.bal), tone: r.bal > 0 ? 'coral' : 'mint' },
          { label: { en: 'Paid so far', bn: 'এ পর্যন্ত দিয়েছেন' }, value: money(r.paid), tone: 'amber' },
          { label: { en: 'Extra over the loan', bn: 'ঋণের ওপর বাড়তি' }, value: money(extra), tone: 'violet' }
        ]),
        bar({ label: { en: 'Balance still owed', bn: 'বাকি দেনা' }, value: money(r.bal), frac: r.bal / START, tone: 'coral' }),
        bar({ label: { en: 'Total paid', bn: 'মোট পরিশোধ' }, value: money(r.paid), frac: r.paid / topPaid, tone: 'amber' }),
        years.length ? h('div', { class: 'row' }, years.map((y) => h('span', { class: 'chipx bad' }, L({ en: 'Year {n}: owe {b}', bn: '{n} বছর শেষে দেনা {b}' }, { n: y.m / 12, b: money(y.bal) })))) : null,
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn primary', disabled: !!timer, onClick: run }, finished ? { en: 'Run it again', bn: 'আবার চালান' } : { en: 'Run the months', bn: 'মাসগুলো চালান' }),
          h('button', { type: 'button', class: 'btn', disabled: finished, onClick: end }, { en: 'Skip to the end', bn: 'সোজা শেষে যান' })),
        verdict);
    });

    const trade = area(() => {
      const per = PHONE_PRICE / PHONE_N;
      if (!traded) return say(null, { en: 'Pick how the payments go.', bn: 'কিস্তি কীভাবে যাবে, বেছে নিন।' });
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Agreed price', bn: 'নির্ধারিত দাম' }, value: money(PHONE_PRICE), tone: 'mint' },
          { label: { en: 'Each instalment', bn: 'প্রতি কিস্তি' }, value: money(per), tone: 'sky' },
          { label: { en: 'Total you pay', bn: 'মোট দেবেন' }, value: money(PHONE_PRICE), tone: 'mint' }
        ]),
        traded === 'late'
          ? say(true, { en: 'One payment came a month late. The price is still the same. A sold item has one price, fixed once. Being late is a broken promise to fix with an apology and quick payment, not a reason for the debt to grow.', bn: 'একটা কিস্তি এক মাস দেরিতে গেল। দাম তবুও একই থাকল। বিক্রি করা জিনিসের দাম একটাই, একবারই ঠিক হয়। দেরি হলে সেটা কথার খেলাপ, যা ক্ষমা চেয়ে আর দ্রুত শোধ করে ঠিক করতে হয়; এর জন্য দেনা বাড়ে না।' })
          : say(true, { en: 'Paid on time: six instalments, and you own the phone. The price never moved.', bn: 'সময়মতো দিলেন: ছয় কিস্তিতে ফোনটা আপনার। দাম একটুও নড়েনি।' }),
        say(null, { en: 'Notice the difference. The shop owned the phone and took the risk of holding it. Most scholars allow a higher fixed price for paying later, as long as it is agreed once at the start and never grows.', bn: 'পার্থক্যটা খেয়াল করুন। ফোনটা দোকানের মালিকানায় ছিল, রাখার ঝুঁকিও দোকানের। অধিকাংশ আলেমের মতে, পরে দেওয়ার জন্য বেশি দাম রাখা যায়, যদি শুরুতেই একবার ঠিক হয় আর কখনো না বাড়ে।' }));
    });

    const goldOut = area(() => {
      if (!gold) return null;
      if (gold === 'fadl') return say(true, { en: 'Yes. Gold for gold must be equal in weight and handed over on the spot. 10 g for 8 g is riba al-fadl. The clean way: sell the old gold for cash, then buy the new piece with cash.', bn: 'ঠিক। সোনার বদলে সোনা হলে ওজনে সমান আর হাতে হাতে হতে হবে। ১০ গ্রামের বদলে ৮ গ্রাম হলো রিবা আল-ফাদল। পরিষ্কার পথ: পুরোনো সোনা নগদে বিক্রি করুন, তারপর নগদ টাকায় নতুনটা কিনুন।' });
      if (gold === 'fair') return say(false, { en: 'It may feel fair because of the making charge, but gold for gold in unequal weights is riba al-fadl. Sell the old gold for cash first, then buy.', bn: 'গয়নার মজুরির কথা ভাবলে ন্যায্য মনে হতে পারে, কিন্তু অসমান ওজনে সোনার বদলে সোনা হলো রিবা আল-ফাদল। আগে পুরোনো সোনা নগদে বেচুন, তারপর কিনুন।' });
      return say(false, { en: 'Delay is one problem, but not the only one. Even on the spot, gold for gold must be equal in weight.', bn: 'দেরি একটা সমস্যা, তবে একমাত্র নয়। হাতে হাতে হলেও সোনার বদলে সোনা ওজনে সমান হতে হবে।' });
    });

    root.append(
      bubble({ en: 'It is only ৳500 a month. What could go wrong?', bn: 'মাসে তো মাত্র ৳৫০০। এতে আর কী হবে?' }, { en: 'The ad', bn: 'বিজ্ঞাপন' }),
      h('p', { class: 'step' }, { en: '1. Choose your monthly payment on a ৳20,000 balance at 2% a month', bn: '১. মাসে ২% চার্জসহ ৳২০,০০০ দেনায় মাসিক কিস্তি বেছে নিন' }),
      range({ label: { en: 'Monthly payment', bn: 'মাসিক কিস্তি' }, min: 400, max: 5000, step: 100, value: pay,
        fmt: (v) => v === 500 ? L({ en: '{v} (the minimum)', bn: '{v} (ন্যূনতম)' }, { v: money(v) }) : money(v),
        onInput: (v) => { pay = v; stop(); rows = simulate(pay); at = 0; finished = false; sim.draw(); } }),
      h('p', { class: 'step' }, { en: '2. Run the months and watch the balance', bn: '২. মাসগুলো চালান, দেনার দিকে চোখ রাখুন' }),
      sim,
      h('p', { class: 'step' }, L({ en: '3. Now a trade: a shop that owns a phone sells it to you for {p}, in {n} fixed instalments', bn: '৩. এবার একটা কেনাবেচা: নিজের মালিকানার একটা ফোন দোকান আপনাকে বিক্রি করল {p}-এ, {n}টি নির্দিষ্ট কিস্তিতে' }, { p: money(PHONE_PRICE), n: PHONE_N })),
      pills({ cols: 2, value: traded, options: [
        { value: 'ontime', label: { en: 'Pay every month on time', bn: 'প্রতি মাসে সময়মতো দিন' } },
        { value: 'late', label: { en: 'One payment is a month late', bn: 'একটা কিস্তি এক মাস দেরিতে' } }
      ], onChange: (v) => { traded = v; trade.draw(); check(); } }),
      trade,
      h('p', { class: 'step' }, { en: '4. Bonus: your aunt wants to swap 10 g of old gold jewellery for 8 g of new jewellery at the shop, with no cash. What is it?', bn: '৪. বোনাস: আপনার খালা দোকানে ১০ গ্রাম পুরোনো সোনার গয়না দিয়ে বদলে ৮ গ্রাম নতুন গয়না নিতে চান, কোনো নগদ লেনদেন ছাড়া। এটা কী?' }),
      pills({ cols: 3, value: gold, options: [
        { value: 'fair', label: { en: 'A fair swap', bn: 'ন্যায্য বদল' } },
        { value: 'fadl', label: { en: 'Riba al-fadl', bn: 'রিবা আল-ফাদল' } },
        { value: 'late', label: { en: 'Only wrong if delayed', bn: 'শুধু দেরি হলে ভুল' } }
      ], onChange: (v) => { gold = v; goldOut.draw(); } }),
      goldOut
    );
  },
  learn: {
    en: '<p><b>Riba</b> is any extra fixed in advance on a loan. Borrow ৳20,000 and owe ৳20,400 next month: that ৳400 is riba, whether it is called interest, a fee or a service charge. This kind is <b>riba an-nasi\'ah</b>. A second kind is <b>riba al-fadl</b>: swapping the same kind of certain goods, like gold for gold, in unequal amounts. Such swaps must also happen on the spot.</p><p>Why is this door closed? In a loan with riba, all the risk sits on the borrower. The lender\'s money grows with no work, no trade and no shared loss, while the debt can grow faster than the borrower can pay. Trade is different: the seller takes the risk of owning the goods, and a price agreed once does not grow. The verse and hadiths below are about this. Debt itself is heavy, so borrow only when you truly must.</p>',
    bn: '<p><b>সুদ (রিবা)</b> হলো ঋণের ওপর আগে থেকে ঠিক করা যেকোনো বাড়তি। ৳২০,০০০ ধার নিয়ে পরের মাসে ৳২০,৪০০ দিতে হলে ওই ৳৪০০-ই সুদ, নাম তার ইন্টারেস্ট, ফি বা সার্ভিস চার্জ, যা-ই হোক। একে বলে <b>রিবা আন-নাসিয়াহ</b>। আরেক ধরন হলো <b>রিবা আল-ফাদল</b>: একই জাতের নির্দিষ্ট কিছু জিনিস, যেমন সোনার বদলে সোনা, অসমান পরিমাণে বদল করা। এমন বদল হাতে হাতেও হতে হয়।</p><p>এই দরজা কেন বন্ধ? সুদের ঋণে পুরো ঝুঁকিটা থাকে ঋণগ্রহীতার ঘাড়ে। কোনো শ্রম, ব্যবসা বা লোকসানের ভাগ ছাড়াই ঋণদাতার টাকা বাড়ে, আর দেনা বাড়তে পারে শোধ করার ক্ষমতার চেয়েও দ্রুত। ব্যবসা আলাদা: বিক্রেতা জিনিসের মালিক হওয়ার ঝুঁকি নেন, আর একবার ঠিক হওয়া দাম আর বাড়ে না। নিচের আয়াত আর হাদিসগুলো এ বিষয়েই। ঋণ নিজেই একটা ভারী বোঝা, তাই একান্ত দরকার না হলে ধার নেবেন না।</p>'
  },
  checks: [
    (R) => {
      const a = R.person(), b = R.person(a); const x = R.int(2, 10) * 1000; const e = R.pick([100, 200, 300, 500]);
      return {
        kind: { en: 'Is this riba?', bn: 'এটা কি সুদ?' },
        story: L({ en: '{a} lends {b} {x} for a month and says: "Give me back {y}, the extra {e} is just for my trouble."', bn: '{a} এক মাসের জন্য {b}-কে {x} ধার দিয়ে বললেন: "ফেরত দেবে {y}, বাড়তি {e} আমার ঝামেলার জন্য।"' }, { a, b, x: money(x), y: money(x + e), e: money(e) }),
        ask: { en: 'What is the extra?', bn: 'বাড়তি টাকাটা কী?' },
        options: [
          { text: { en: 'Riba, because it is an extra fixed on a loan', bn: 'সুদ, কারণ এটা ঋণের ওপর ঠিক করা বাড়তি' }, ok: true },
          { text: { en: 'A fair fee, since it is small', bn: 'ন্যায্য ফি, কারণ অঙ্কটা ছোট' } },
          { text: { en: 'Fine, because they are friends', bn: 'ঠিক আছে, কারণ তারা বন্ধু' } },
          { text: { en: 'Profit from trade', bn: 'ব্যবসার লাভ' } }
        ],
        why: { en: 'The size and the name do not matter. Any extra set as a condition on a loan is riba. A loan between friends should come back as the same amount.', bn: 'অঙ্ক কত বা নাম কী, তাতে কিছু যায় আসে না। ঋণের শর্ত হিসেবে রাখা যেকোনো বাড়তিই সুদ। বন্ধুর ঋণ ফেরত আসবে ঠিক সেই অঙ্কেই।' }
      };
    },
    (R) => {
      const b = R.int(10, 50) * 1000; const r = R.pick([2, 3]);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'A card balance of {b} is charged {r} a month.', bn: '{b} কার্ড-দেনায় মাসে {r} চার্জ ধরা হয়।' }, { b: money(b), r: pct(r) }),
        ask: { en: 'How much is added in the first month, in taka?', bn: 'প্রথম মাসে কত টাকা যোগ হবে?' },
        answer: b * r / 100, tolerance: 1,
        why: L({ en: '{r} of {b} is {c}. If you pay only that much, the balance never goes down at all.', bn: '{b}-এর {r} হলো {c}। শুধু এটুকু দিলে দেনা একটুও কমবে না।' }, { r: pct(r), b: money(b), c: money(b * r / 100) })
      };
    },
    (R) => {
      const p = R.person(); const b = R.int(15, 40) * 1000; const c = b * 0.02;
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{p} owes {b} on a card at 2% a month and pays exactly {c} every month.', bn: '{p}-এর কার্ডে মাসে ২% চার্জসহ দেনা {b}, আর তিনি প্রতি মাসে ঠিক {c} করে দেন।' }, { p, b: money(b), c: money(c) }),
        ask: { en: 'Where is the balance after a year?', bn: 'এক বছর পর দেনা কোথায় দাঁড়াবে?' },
        options: [
          { text: L({ en: 'Still {b}', bn: 'এখনো {b}' }, { b: money(b) }), ok: true },
          { text: { en: 'Almost paid off', bn: 'প্রায় শোধ' } },
          { text: L({ en: 'Down to about half, {h}', bn: 'কমে প্রায় অর্ধেক, {h}' }, { h: money(b / 2) }) }
        ],
        why: L({ en: 'Each payment of {c} only covers that month\'s charge. {p} pays {y} in a year and owes exactly the same.', bn: '{c} করে প্রতিটা কিস্তি শুধু সেই মাসের চার্জটা মেটায়। বছরে {p} দেন {y}, অথচ দেনা ঠিক আগের মতোই।' }, { c: money(c), p, y: money(c * 12) })
      };
    },
    (R) => {
      const p = R.person(); const g = R.int(8, 15); const n = g - R.int(1, 3);
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{p} gives a jeweller {g} g of old gold and takes {n} g of new gold jewellery in exchange, with no cash changing hands.', bn: '{p} জুয়েলারকে {g} গ্রাম পুরোনো সোনা দিয়ে বদলে {n} গ্রাম নতুন সোনার গয়না নিলেন, কোনো নগদ লেনদেন ছাড়াই।' }, { p, g, n }),
        ask: { en: 'What is wrong here?', bn: 'এখানে ভুলটা কোথায়?' },
        options: [
          { text: { en: 'Gold for gold in unequal weights is riba al-fadl', bn: 'অসমান ওজনে সোনার বদলে সোনা হলো রিবা আল-ফাদল' }, ok: true },
          { text: { en: 'Nothing, the jeweller earns for the design', bn: 'কিছুই না, জুয়েলার ডিজাইনের জন্য পাচ্ছেন' } },
          { text: { en: 'Only that the jewellery is new', bn: 'শুধু এটুকু যে গয়নাটা নতুন' } },
          { text: { en: 'Gold may never be sold at all', bn: 'সোনা কখনোই বিক্রি করা যায় না' } }
        ],
        why: { en: 'Swapping gold for gold must be equal and on the spot. The clean way is to sell the old gold for cash and then buy the new piece with cash.', bn: 'সোনার বদলে সোনা হলে সমান ও হাতে হাতে হতে হয়। পরিষ্কার পথ হলো পুরোনো সোনা নগদে বিক্রি করে, সেই নগদ দিয়ে নতুন গয়না কেনা।' }
      };
    },
    (R) => {
      const p = R.person(); const price = R.int(18, 30) * 1000;
      return {
        kind: { en: 'Which is a trade?', bn: 'কোনটা কেনাবেচা?' },
        story: L({ en: '{p} needs a phone worth about {x} and can pay over 6 months.', bn: '{p}-এর প্রায় {x} দামের একটা ফোন দরকার, আর ৬ মাসে দাম দিতে পারবেন।' }, { p, x: money(price) }),
        ask: { en: 'Which one is a halal trade, not a loan with riba?', bn: 'কোনটা সুদের ঋণ নয়, হালাল কেনাবেচা?' },
        options: [
          { text: L({ en: 'A shop that owns the phone sells it for {y}, fixed, in 6 instalments', bn: 'নিজের মালিকানার ফোন দোকান বিক্রি করল {y}-এ, নির্দিষ্ট দামে, ৬ কিস্তিতে' }, { y: money(price + 1200) }), ok: true },
          { text: L({ en: 'A lender gives {x} cash and takes back 2% a month on what is left', bn: 'একজন ঋণদাতা {x} নগদ দেন, আর বাকি টাকার ওপর মাসে ২% করে নেন' }, { x: money(price) }) },
          { text: { en: 'An instalment plan where the price goes up each month you pay late', bn: 'এমন কিস্তি, যেখানে দেরির প্রতি মাসে দাম বাড়ে' } },
          { text: { en: 'A card that charges a monthly fee on the unpaid balance', bn: 'এমন কার্ড, যা বাকি দেনার ওপর মাসে মাসে চার্জ কাটে' } }
        ],
        why: { en: 'In a sale, the seller owns the item and one price is fixed at the start. When an amount grows with time on money owed, it has become riba.', bn: 'বিক্রিতে জিনিসটা বিক্রেতার মালিকানায় থাকে, আর শুরুতেই একটা দাম ঠিক হয়। দেনার টাকা সময়ের সাথে বাড়তে থাকলে সেটা সুদ হয়ে যায়।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a); const x = R.int(3, 12) * 1000; const fee = R.pick([200, 300, 500]);
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{b} borrowed {x} from {a} with nothing extra. Now {a} says: "For every week you are late, add {f}, and it is mine."', bn: '{b} বাড়তি ছাড়াই {a}-এর কাছ থেকে {x} ধার নিয়েছিলেন। এখন {a} বলছেন: "যত সপ্তাহ দেরি, প্রতি সপ্তাহে {f} করে বাড়বে, আর সেটা আমার।"' }, { a, b, x: money(x), f: money(fee) }),
        ask: { en: 'What has the late fee done to the loan?', bn: 'দেরির এই চার্জ ঋণটাকে কী বানাল?' },
        options: [
          { text: { en: 'Turned it into riba, since the debt grows with time', bn: 'সুদে পরিণত করল, কারণ সময়ের সাথে দেনা বাড়ছে' }, ok: true },
          { text: { en: 'Nothing, a late fee is only fair', bn: 'কিছুই না, দেরির চার্জ তো ন্যায্য' } },
          { text: { en: 'Made it a business partnership', bn: 'ব্যবসার অংশীদারি বানাল' } }
        ],
        why: { en: 'Money owed that grows because of delay, and goes to the lender, is riba. If the borrower is in real hardship, the better way is to give more time.', bn: 'দেরির কারণে দেনা বাড়লে আর সেটা ঋণদাতা পেলে, সেটাই সুদ। ঋণগ্রহীতা সত্যিই কষ্টে থাকলে ভালো পথ হলো আরও সময় দেওয়া।' }
      };
    },
    (R) => {
      const p = R.person(); const pay = R.pick([1000, 2000, 2500]); const months = R.pick([12, 24]);
      const total = pay * months;
      const loan = Math.round(total * R.pick([0.7, 0.75, 0.8]) / 100) * 100;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'How much extra?', bn: 'বাড়তি কত?' },
        story: L({ en: '{p} took an "easy loan" of {l} and paid {m} instalments of {k} to clear it.', bn: '{p} {l}-এর একটা "সহজ ঋণ" নিয়েছিলেন, শোধ করতে দিয়েছেন {k} করে {m}টি কিস্তি।' }, { p, l: money(loan), m: months, k: money(pay) }),
        ask: { en: 'How much more than the loan did they pay, in taka?', bn: 'ঋণের চেয়ে কত টাকা বেশি দিতে হলো?' },
        answer: total - loan, tolerance: 1,
        why: L({ en: '{m} × {k} = {t}. Take away the {l} borrowed: {x} went out as riba, with nothing bought for it.', bn: '{m} × {k} = {t}। ধার নেওয়া {l} বাদ দিলে {x} চলে গেছে সুদে, বিনিময়ে কিছুই কেনা হয়নি।' }, { m: months, k: money(pay), t: money(total), l: money(loan), x: money(total - loan) })
      };
    }
  ]
};
