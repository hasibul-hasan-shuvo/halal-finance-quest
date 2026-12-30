import { h, area, pills, bar, stats, say, bubble, sorter } from '../core/ui.js';
import { L, money, R } from '../core/lib.js';

const AMOUNT = 5000;
const REASONS = [
  { en: 'My hostel rent is due and my tuition money is late', bn: 'হোস্টেলের ভাড়া দিতে হবে, অথচ টিউশনের টাকা এখনো আসেনি' },
  { en: 'My mother needs medicine this week', bn: 'এই সপ্তাহে মায়ের ওষুধ কিনতে হবে' },
  { en: 'My exam form fee is due on Sunday', bn: 'রবিবারের মধ্যে পরীক্ষার ফর্ম ফি দিতে হবে' }
];
const NOTE = [
  { id: 'amt', good: true, label: L({ en: 'Amount: {a}', bn: 'টাকার অঙ্ক: {a}' }, { a: money(AMOUNT) }) },
  { id: 'date', good: true, label: { en: 'Date given: today', bn: 'দেওয়ার তারিখ: আজ' } },
  { id: 'due', good: true, label: { en: 'Return date: in 2 months', bn: 'ফেরতের তারিখ: ২ মাস পর' } },
  { id: 'wit', good: true, label: { en: 'Witness: a friend both of you trust', bn: 'সাক্ষী: দুজনেরই বিশ্বস্ত একজন বন্ধু' } },
  { id: 'extra', good: false, label: { en: 'Return ৳300 extra for my trouble', bn: 'ঝামেলার জন্য ৳৩০০ বাড়তি ফেরত' } },
  { id: 'fee', good: false, label: { en: 'Late fee: ৳50 for each late day', bn: 'দেরির চার্জ: প্রতিদিন ৳৫০' } }
];

export default {
  id: 'qard-hasan',
  sources: ['quran_2_245', 'quran_2_280', 'merchant_forgave', 'repay_intention', 'repay_best', 'relieve_hardship'],
  scholar: true,
  story: {
    en: 'Your close friend calls late at night. They need ৳5,000 and they sound embarrassed to ask. You have it saved. What kind of help will you give?',
    bn: 'গভীর রাতে কাছের বন্ধুর ফোন। তার ৳৫,০০০ দরকার, চাইতে গিয়ে বেশ লজ্জা পাচ্ছে। আপনার কাছে টাকাটা জমানো আছে। কেমন সাহায্য করবেন?'
  },
  play(root, api) {
    const friend = R.person(); const reason = R.pick(REASONS);
    let trust = 55, bond = 55, first = null, extraTried = false, note = new Set(), noteMsg = null, signed = false;
    let month = null, feeTried = false, forgiven = 0, repaid = false, gave = false;
    const clamp = (v) => Math.max(0, Math.min(100, v));
    const nudge = (t, b) => { trust = clamp(trust + t); bond = clamp(bond + b); meters.draw(); };

    const meters = area(() => h('div', { class: 'grid2' },
      bar({ label: { en: 'Trust between you', bn: 'পারস্পরিক বিশ্বাস' }, value: L({ en: '{v}/100', bn: '{v}/১০০' }, { v: trust }), frac: trust / 100, tone: trust >= 50 ? 'mint' : 'coral' }),
      bar({ label: { en: 'Friendship', bn: 'বন্ধুত্ব' }, value: L({ en: '{v}/100', bn: '{v}/১০০' }, { v: bond }), frac: bond / 100, tone: bond >= 50 ? 'sky' : 'coral' })));

    // Step 1: what kind of help?
    const s1 = area(() => {
      const lines = [];
      if (extraTried) lines.push(say(false, L({ en: 'Asking for ৳500 extra turns help into riba, and {f} goes quiet on the phone. Pick again.', bn: '৳৫০০ বাড়তি চাইলে সাহায্যটাই সুদ হয়ে যায়, আর ফোনের ওপাশে {f} চুপ। আবার বেছে নিন।' }, { f: friend })));
      if (first === 'gift') lines.push(say(true, L({ en: 'A gift, when you can afford it, is beautiful. But {f} says: "Please, let me pay it back." So you agree it is a loan with nothing extra.', bn: 'সামর্থ্য থাকলে উপহার দেওয়া খুবই সুন্দর। কিন্তু {f} বলে: "প্লিজ, আমাকে ফেরত দিতে দাও।" তাই ঠিক হলো, এটা বাড়তি ছাড়া ঋণ।' }, { f: friend })));
      if (first === 'qard') lines.push(say(true, L({ en: 'A loan with nothing extra, given to help: this is qard hasan. {f} sounds relieved.', bn: 'শুধু সাহায্যের জন্য, বাড়তি ছাড়া ঋণ: এটাই কর্জে হাসানা। {f}-এর গলায় স্বস্তি।' }, { f: friend })));
      return h('div', { class: 'stack' },
        first ? null : pills({ cols: 3, value: null, options: [
          { value: 'gift', label: { en: 'Give it as a gift', bn: 'উপহার হিসেবে দিন' } },
          { value: 'qard', label: { en: 'Lend it, nothing extra', bn: 'ধার দিন, বাড়তি ছাড়া' } },
          { value: 'extra', label: { en: 'Lend it, ask ৳500 extra', bn: 'ধার দিন, ৳৫০০ বাড়তি চান' } }
        ], onChange: (v) => {
          if (v === 'extra') { if (!extraTried) nudge(-10, -15); extraTried = true; }
          else { first = v; nudge(10, v === 'gift' ? 15 : 10); s2.draw(); }
          s1.draw();
        } }),
        lines);
    });

    // Step 2: write it down
    const s2 = area(() => {
      if (!first) return null;
      const goods = NOTE.filter((n) => n.good);
      const ready = goods.every((n) => note.has(n.id));
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, { en: '2. Write a short note together. Tap the lines that belong in it.', bn: '২. দুজনে মিলে একটা ছোট নোট লিখুন। যে লাইনগুলো থাকা উচিত, সেগুলোতে চাপুন।' }),
        signed ? null : h('div', { class: 'row' }, NOTE.map((n) => h('button', {
          type: 'button', class: 'pill' + (note.has(n.id) ? ' on' : ''), 'aria-pressed': String(note.has(n.id)), disabled: note.has(n.id),
          onClick: () => {
            if (!n.good) { noteMsg = n.id; }
            else { note.add(n.id); noteMsg = null; }
            s2.draw();
          }
        }, n.label))),
        h('div', { class: 'tile stack' },
          h('b', null, { en: 'Loan note', bn: 'ঋণের নোট' }),
          note.size ? goods.filter((n) => note.has(n.id)).map((n) => h('p', { class: 'm' }, n.label)) : h('p', { class: 'muted' }, { en: 'Nothing written yet.', bn: 'এখনো কিছু লেখা হয়নি।' }),
          signed ? h('span', { class: 'chipx ok' }, { en: 'Signed by both', bn: 'দুজনেই সই করেছেন' }) : null),
        noteMsg === 'extra' ? say(false, { en: 'An extra on a loan is riba, even a small one. Leave it out.', bn: 'ঋণে বাড়তি, ছোট হলেও, সুদ। এটা বাদ দিন।' }) : null,
        noteMsg === 'fee' ? say(false, { en: 'A late fee that goes to the lender makes the debt grow with time. That is riba too.', bn: 'দেরির চার্জ ঋণদাতা পেলে দেনা সময়ের সাথে বাড়ে। এটাও সুদ।' }) : null,
        !signed && ready ? h('button', { type: 'button', class: 'btn primary', onClick: () => { signed = true; nudge(10, 5); s2.draw(); s3.draw(); } }, { en: 'Both sign the note', bn: 'দুজনেই নোটে সই করুন' }) : null,
        signed ? say(true, { en: 'Writing it down is not a sign of distrust. It protects the friendship: nobody has to remember the numbers or argue later.', bn: 'লিখে রাখা অবিশ্বাসের লক্ষণ নয়। এতে বন্ধুত্বটাই রক্ষা পায়: কাউকে অঙ্ক মনে রাখতে হয় না, পরে তর্কও হয় না।' }) : null);
    });

    // Step 3: the hard month
    const s3 = area(() => {
      if (!signed) return null;
      const back = AMOUNT - forgiven;
      const outcome = {
        demand: say(false, L({ en: 'You demand it today. {f} borrows from someone else to pay you, and stops calling. You got your money, but the friendship took a hit.', bn: 'আজই চেয়ে বসলেন। {f} আরেকজনের কাছ থেকে ধার করে আপনাকে দিল, আর ফোন করা বন্ধ করে দিল। টাকা পেলেন ঠিকই, কিন্তু বন্ধুত্বে চোট লাগল।' }, { f: friend })),
        time: say(true, L({ en: 'You say: "Take two more months, no stress." {f} breathes again.', bn: 'বললেন: "আরও দুই মাস নাও, চিন্তা কোরো না।" {f} যেন হাঁপ ছেড়ে বাঁচল।' }, { f: friend })),
        forgive: say(true, L({ en: 'You give more time and let go of {x} of it. {f} cannot stop thanking you.', bn: 'আরও সময় দিলেন, আর {x} মাফ করে দিলেন। {f} ধন্যবাদ দিয়ে শেষ করতে পারছে না।' }, { f: friend, x: money(1000) }))
      };
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, { en: '3. Two months later: the hard month', bn: '৩. দুই মাস পর: কঠিন মাস' }),
        bubble(L({ en: 'I am so sorry. Things went wrong at home and I cannot pay you this month.', bn: 'খুব দুঃখিত। বাসায় একটা ঝামেলা হয়ে গেল, এ মাসে টাকাটা দিতে পারছি না।' }, {}), friend),
        month ? null : pills({ cols: 2, value: null, options: [
          { value: 'demand', label: { en: 'Demand it today', bn: 'আজই ফেরত চান' } },
          { value: 'fee', label: { en: 'Add a ৳500 late fee', bn: '৳৫০০ দেরির চার্জ বসান' } },
          { value: 'time', label: { en: 'Give more time', bn: 'আরও সময় দিন' } },
          { value: 'forgive', label: { en: 'Give time and forgive ৳1,000', bn: 'সময় দিন, ৳১,০০০ মাফ করুন' } }
        ], onChange: (v) => {
          if (v === 'fee') { if (!feeTried) nudge(-10, -10); feeTried = true; }
          else {
            month = v;
            if (v === 'demand') nudge(-15, -25);
            if (v === 'time') nudge(15, 15);
            if (v === 'forgive') { forgiven = 1000; nudge(20, 25); }
          }
          s3.draw(); s4.draw();
        } }),
        feeTried && !month ? say(false, { en: 'A late fee that comes to you is riba, and the debt starts to grow. Choose another way.', bn: 'দেরির চার্জ আপনার পকেটে গেলে সেটা সুদ, আর দেনা বাড়তে শুরু করে। অন্য পথ বেছে নিন।' }) : null,
        month ? outcome[month] : null,
        month && !repaid ? h('button', { type: 'button', class: 'btn primary', onClick: () => {
          repaid = true; if (month !== 'demand') nudge(10, 5);
          s3.draw(); s4.draw();
          if (!gave) { gave = true; api.done(); }
        } }, month === 'demand' ? { en: 'See how it ends', bn: 'শেষটা দেখুন' } : { en: 'Two months later...', bn: 'আরও দুই মাস পর...' }) : null,
        repaid ? h('div', { class: 'stack' },
          stats([
            { label: { en: 'You lent', bn: 'ধার দিয়েছিলেন' }, value: money(AMOUNT), tone: 'sky' },
            { label: { en: 'Came back', bn: 'ফেরত এলো' }, value: money(month === 'demand' ? AMOUNT : back), tone: 'mint' },
            { label: { en: 'Forgiven', bn: 'মাফ করেছেন' }, value: money(forgiven), tone: 'violet' }
          ]),
          month === 'demand'
            ? say(null, { en: 'The money came back, and that was your right. But a little patience would have cost you nothing and kept a friend.', bn: 'টাকা ফেরত এসেছে, আর সেটা আপনার অধিকারই ছিল। কিন্তু একটু ধৈর্যে আপনার কিছুই হারাত না, বন্ধুও থেকে যেত।' })
            : h('div', { class: 'stack' },
              say(true, L({ en: '{f} pays back {b}, a little early, and also hands you a box of sweets you never asked for.', bn: '{f} নির্ধারিত সময়ের একটু আগেই {b} ফেরত দিল, সাথে এক বাক্স মিষ্টি, যা আপনি কখনো চাননি।' }, { f: friend, b: money(back) })),
              say(null, { en: 'Is the sweet box riba? Many scholars say a gift that was never a condition, given freely when repaying, is different from interest. A hadith below is about repaying well. What makes it riba is setting the extra as a condition, or an extra both sides expect.', bn: 'মিষ্টির বাক্সটা কি সুদ? অনেক আলেম বলেন, যা কখনো শর্ত ছিল না, শোধের সময় খুশি হয়ে দেওয়া এমন উপহার সুদ থেকে আলাদা। নিচের একটি হাদিস ভালোভাবে ঋণ শোধ করা নিয়ে। সুদ হয় তখন, যখন বাড়তিটা শর্ত করা হয়, বা দুই পক্ষই সেটা আশা করে বসে থাকে।' }))) : null);
    });

    // Step 4: the borrower's side
    const s4 = area(() => {
      if (!repaid) return null;
      const items = R.shuffle([
        { label: { en: 'Borrow only for a real need', bn: 'শুধু সত্যিকারের প্রয়োজনে ধার নেওয়া' }, bin: 'good', why: { en: 'Yes. Debt is heavy; keep it for needs.', bn: 'ঠিক। ঋণ ভারী জিনিস, প্রয়োজনের জন্যই রাখুন।' } },
        { label: { en: 'Borrow with a clear plan to repay', bn: 'শোধের স্পষ্ট পরিকল্পনা নিয়ে ধার নেওয়া' }, bin: 'good', why: { en: 'Yes. The intention to repay matters, and a plan makes it real.', bn: 'ঠিক। শোধ করার নিয়ত জরুরি, আর পরিকল্পনা সেটাকে বাস্তব করে।' } },
        { label: { en: 'Tell the lender early if you need more time', bn: 'বাড়তি সময় লাগলে আগেভাগে ঋণদাতাকে জানানো' }, bin: 'good', why: { en: 'Yes. Silence breaks trust faster than a late payment.', bn: 'ঠিক। দেরির চেয়েও চুপ থাকা বেশি দ্রুত বিশ্বাস ভাঙে।' } },
        { label: { en: 'Repay on time or early, and with thanks', bn: 'সময়মতো বা আগেই, ধন্যবাদসহ শোধ করা' }, bin: 'good', why: { en: 'Yes. Repaying well keeps doors open for the next person in need.', bn: 'ঠিক। ভালোভাবে শোধ করলে পরের বিপদগ্রস্ত মানুষের জন্যও দরজা খোলা থাকে।' } },
        { label: { en: 'Borrow to buy the newest phone', bn: 'নতুন মডেলের ফোন কিনতে ধার নেওয়া' }, bin: 'bad', why: { en: 'A want is not a need. Save for it instead.', bn: 'শখ তো প্রয়োজন নয়। বরং জমিয়ে কিনুন।' } },
        { label: { en: 'Avoid the lender\'s calls when you cannot pay', bn: 'শোধ করতে না পারলে ঋণদাতার ফোন এড়িয়ে চলা' }, bin: 'bad', why: { en: 'Hiding makes it worse. Talk, and pay what you can.', bn: 'লুকালে অবস্থা আরও খারাপ হয়। কথা বলুন, যতটুকু পারেন দিন।' } },
        { label: { en: 'Spend the loan on a trip, then think about repaying', bn: 'ধারের টাকায় ঘুরে আসা, পরে শোধের কথা ভাবা' }, bin: 'bad', why: { en: 'Taking people\'s money with no plan to repay is a serious wrong.', bn: 'শোধের পরিকল্পনা ছাড়া মানুষের টাকা নেওয়া গুরুতর অন্যায়।' } }
      ]).slice(0, 6);
      let res = null;
      const out = area(() => res == null ? null : say(res.r === res.n, L({ en: 'You sorted {r} of {n} right. Being a good borrower is half of qard hasan.', bn: '{n}টির মধ্যে {r}টি ঠিক জায়গায়। ভালো ঋণগ্রহীতা হওয়াই কর্জে হাসানার অর্ধেক।' }, { r: res.r, n: res.n })));
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, { en: '4. Now you are the borrower. Sort the habits.', bn: '৪. এবার আপনিই ঋণগ্রহীতা। অভ্যাসগুলো ভাগ করুন।' }),
        sorter({ items, bins: [{ id: 'good', label: { en: 'A good borrower', bn: 'ভালো ঋণগ্রহীতা' } }, { id: 'bad', label: { en: 'Avoid this', bn: 'এটা এড়িয়ে চলুন' } }],
          onDone: (r, n) => { res = { r, n }; out.draw(); } }),
        out);
    });

    root.append(
      bubble(L({ en: 'Can you lend me ৳5,000? {r}. I will pay you back, I promise.', bn: 'আমাকে ৳৫,০০০ ধার দিতে পারবে? {r}। কথা দিচ্ছি, ফেরত দেব।' }, { r: reason }), friend),
      meters,
      h('p', { class: 'step' }, { en: '1. How will you help?', bn: '১. কীভাবে সাহায্য করবেন?' }),
      s1, s2, s3, s4
    );
  },
  learn: {
    en: '<p><b>Qard hasan</b> means a good loan: you lend to help, and you take back exactly what you gave, nothing more. Its reward is with Allah, not in an extra from your friend. The verse below is about this. It is good practice to <b>write the loan down</b>: the amount, the dates and a witness. That protects the friendship. If the borrower is in real hardship, the lender is encouraged to <b>give more time</b>, or to forgive part or all of it. The verse and hadiths below speak about this too.</p><p>The borrower has duties as well: borrow only for a real need, borrow with a sincere <b>intention to repay</b>, keep in touch, and repay on time or early. An extra that is set as a condition, even a small one or a favour, turns the loan into riba. Many scholars say a gift the borrower chooses to give at repayment, never promised or expected, is different. The hadiths below are about repaying.</p>',
    bn: '<p><b>কর্জে হাসানা</b> মানে উত্তম ঋণ: সাহায্যের জন্য ধার দেবেন, আর ফেরত নেবেন ঠিক যতটা দিয়েছিলেন, এক টাকাও বেশি নয়। এর প্রতিদান আল্লাহর কাছে, বন্ধুর দেওয়া বাড়তি টাকায় নয়। নিচের আয়াতটি এ বিষয়েই। ঋণ <b>লিখে রাখা</b> ভালো অভ্যাস: টাকার অঙ্ক, তারিখ আর একজন সাক্ষী। এতে বন্ধুত্ব রক্ষা পায়। ঋণগ্রহীতা সত্যিই কষ্টে পড়লে ঋণদাতাকে উৎসাহ দেওয়া হয়েছে <b>আরও সময় দিতে</b>, অথবা কিছু বা পুরোটা মাফ করে দিতে। নিচের আয়াত আর হাদিসগুলো এ নিয়েও।</p><p>ঋণগ্রহীতারও দায়িত্ব আছে: শুধু সত্যিকারের প্রয়োজনে ধার নেওয়া, আন্তরিকভাবে <b>শোধের নিয়ত</b> রাখা, যোগাযোগ রাখা, আর সময়মতো বা আগেই শোধ করা। বাড়তি কিছু শর্ত করলে, ছোট হোক বা কোনো সুবিধা হোক, ঋণটা সুদ হয়ে যায়। অনেক আলেম বলেন, শোধের সময় ঋণগ্রহীতা নিজে থেকে যে উপহার দেন, যা কখনো প্রতিশ্রুত বা প্রত্যাশিত ছিল না, তা আলাদা। নিচের হাদিসগুলো ঋণ শোধ করা নিয়ে।</p>'
  },
  checks: [
    (R) => {
      const a = R.person(), b = R.person(a); const x = R.int(2, 10) * 1000;
      const perk = R.pick([
        { en: 'let me use your motorbike every weekend until you pay', bn: 'শোধ না করা পর্যন্ত প্রতি সপ্তাহে তোমার মোটরসাইকেলটা আমাকে চালাতে দেবে' },
        { en: 'do my assignments for free until you pay', bn: 'শোধ না করা পর্যন্ত আমার অ্যাসাইনমেন্টগুলো বিনা পয়সায় করে দেবে' },
        { en: 'buy me lunch every Friday until you pay', bn: 'শোধ না করা পর্যন্ত প্রতি শুক্রবার আমাকে দুপুরে খাওয়াবে' }
      ]);
      return {
        kind: { en: 'Is this riba?', bn: 'এটা কি সুদ?' },
        story: L({ en: '{a} lends {b} {x} with no extra money, but adds: "You must {p}."', bn: '{a} বাড়তি টাকা ছাড়াই {b}-কে {x} ধার দিলেন, কিন্তু জুড়ে দিলেন: "তবে {p}।"' }, { a, b, x: money(x), p: perk }),
        ask: { en: 'Is this still qard hasan?', bn: 'এটা কি এখনো কর্জে হাসানা?' },
        options: [
          { text: { en: 'No. A benefit set as a condition on a loan counts as riba', bn: 'না। ঋণের শর্ত হিসেবে রাখা সুবিধাও সুদের মধ্যে পড়ে' }, ok: true },
          { text: { en: 'Yes, because no extra money is paid', bn: 'হ্যাঁ, কারণ বাড়তি টাকা তো দিতে হচ্ছে না' } },
          { text: { en: 'Yes, as long as they are close friends', bn: 'হ্যাঁ, যদি তারা কাছের বন্ধু হন' } }
        ],
        why: { en: 'Riba is not only extra cash. Any extra benefit the lender sets as a condition makes the loan a paid one. A good loan comes back as the same amount, with no strings.', bn: 'সুদ শুধু বাড়তি নগদ টাকা নয়। ঋণদাতা যেকোনো বাড়তি সুবিধা শর্ত করলেই ঋণটা আর বিনা লাভের থাকে না। উত্তম ঋণ ফেরত আসে একই অঙ্কে, কোনো শর্ত ছাড়া।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a); const x = R.int(3, 15) * 1000;
      return {
        kind: { en: 'The better choice', bn: 'ভালো সিদ্ধান্ত কোনটা' },
        story: L({ en: '{b} borrowed {x} from {a}. The date has come, but {b} lost a tuition job and truly cannot pay yet.', bn: '{b} {a}-এর কাছ থেকে {x} ধার নিয়েছিলেন। শোধের দিন এসে গেছে, কিন্তু {b}-এর টিউশনিটা চলে গেছে, এখন সত্যিই দিতে পারছেন না।' }, { a, b, x: money(x) }),
        ask: L({ en: 'What is the best thing {a} can do?', bn: '{a}-এর জন্য সবচেয়ে ভালো কাজ কোনটা?' }, { a }),
        options: [
          { text: { en: 'Give more time until things ease, or forgive some of it', bn: 'অবস্থা সহজ হওয়া পর্যন্ত সময় দেওয়া, বা কিছুটা মাফ করে দেওয়া' }, ok: true },
          { text: { en: 'Add a small charge for each late week', bn: 'দেরির প্রতি সপ্তাহে ছোট একটা চার্জ বসানো' } },
          { text: { en: 'Post about it in the class group to shame them', bn: 'লজ্জা দিতে ক্লাসের গ্রুপে পোস্ট করা' } },
          { text: { en: 'Take their phone until they pay', bn: 'শোধ না করা পর্যন্ত তার ফোন রেখে দেওয়া' } }
        ],
        why: { en: 'For a borrower in real hardship, the encouraged path is more time, and forgiving is even better. A late charge would be riba, and shaming breaks a person.', bn: 'সত্যিকারের কষ্টে থাকা ঋণগ্রহীতার জন্য উৎসাহিত পথ হলো সময় দেওয়া, আর মাফ করা আরও উত্তম। দেরির চার্জ হতো সুদ, আর লজ্জা দেওয়া মানুষকে ভেঙে দেয়।' }
      };
    },
    (R) => {
      const x = R.int(4, 12) * 1000; const f = R.int(1, 3) * 500; const p = R.int(1, Math.floor((x - f) / 1000) - 1) * 1000;
      const a = R.person();
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'You lent {a} {x} as qard hasan. In a hard month you forgave {f}. Since then {a} has paid back {p}.', bn: 'আপনি {a}-কে {x} কর্জে হাসানা দিয়েছিলেন। এক কঠিন মাসে {f} মাফ করে দিয়েছেন। এরপর {a} ফেরত দিয়েছেন {p}।' }, { a, x: money(x), f: money(f), p: money(p) }),
        ask: { en: 'How much is still owed, in taka?', bn: 'এখনো কত টাকা বাকি?' },
        answer: x - f - p, tolerance: 0,
        why: L({ en: '{x} − {f} forgiven − {p} paid = {r}. Nothing is ever added for the time that passed.', bn: '{x} − মাফ করা {f} − ফেরত {p} = {r}। সময় যত গড়াক, কিছুই যোগ হয় না।' }, { x: money(x), f: money(f), p: money(p), r: money(x - f - p) })
      };
    },
    (R) => {
      const a = R.person(); const x = R.int(2, 8) * 1000;
      return {
        kind: { en: 'You are the borrower', bn: 'আপনি ঋণগ্রহীতা' },
        story: L({ en: 'You borrowed {x} from {a}, due this Friday. You can only pay half by then.', bn: 'আপনি {a}-এর কাছ থেকে {x} ধার নিয়েছেন, শোধের দিন এই শুক্রবার। ততদিনে অর্ধেকের বেশি দিতে পারবেন না।' }, { a, x: money(x) }),
        ask: { en: 'What should you do?', bn: 'আপনার কী করা উচিত?' },
        options: [
          { text: { en: 'Tell them before Friday, pay half, and agree a date for the rest', bn: 'শুক্রবারের আগেই জানানো, অর্ধেক দেওয়া, বাকিটার একটা তারিখ ঠিক করা' }, ok: true },
          { text: { en: 'Stay quiet and hope they forget', bn: 'চুপ থেকে আশা করা যে সে ভুলে যাবে' } },
          { text: { en: 'Wait until you have it all, without saying anything', bn: 'কিছু না বলে পুরোটা জোগাড় হওয়া পর্যন্ত অপেক্ষা করা' } },
          { text: { en: 'Borrow from a lender who charges interest to pay on time', bn: 'সময়মতো দিতে সুদের ঋণ নেওয়া' } }
        ],
        why: { en: 'A good borrower keeps the lender informed and pays what they can. Silence hurts trust, and an interest loan only swaps one problem for a bigger one.', bn: 'ভালো ঋণগ্রহীতা ঋণদাতাকে খবর দেন, আর যতটুকু পারেন দেন। চুপ থাকলে বিশ্বাস নষ্ট হয়, আর সুদের ঋণ একটা সমস্যার বদলে আরও বড় সমস্যা ডেকে আনে।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a), c = R.person([a, b]); const x = R.int(3, 10) * 1000;
      return {
        kind: { en: 'Spot the difference', bn: 'পার্থক্যটা ধরুন' },
        story: L({ en: '{a} and {c} each lent {b} {x}. {a} had said at the start: "Bring a box of sweets when you return it." {c} asked for nothing. When repaying, {b} gives each of them a box of sweets.', bn: '{a} আর {c} দুজনেই {b}-কে {x} করে ধার দিয়েছিলেন। {a} শুরুতেই বলেছিলেন: "ফেরত দেওয়ার সময় এক বাক্স মিষ্টি এনো।" {c} কিছুই চাননি। শোধের সময় {b} দুজনকেই এক বাক্স করে মিষ্টি দিলেন।' }, { a, b, c, x: money(x) }),
        ask: { en: 'Which box is a problem?', bn: 'কোন বাক্সটা সমস্যা?' },
        options: [
          { text: L({ en: 'Only {a}\'s, because it was set as a condition', bn: 'শুধু {a}-এরটা, কারণ সেটা শর্ত করা ছিল' }, { a }), ok: true },
          { text: { en: 'Both, any gift at all is riba', bn: 'দুটোই, যেকোনো উপহারই সুদ' } },
          { text: { en: 'Neither, sweets are not money', bn: 'কোনোটাই নয়, মিষ্টি তো টাকা নয়' } },
          { text: L({ en: 'Only {c}\'s, because it was a surprise', bn: 'শুধু {c}-এরটা, কারণ সেটা হঠাৎ দেওয়া' }, { c }) }
        ],
        why: { en: 'An extra the lender sets as a condition is riba, sweets included. Many scholars say a gift freely given at repayment, never promised, is different.', bn: 'ঋণদাতা শর্ত করে যে বাড়তি নেন, মিষ্টি হলেও, তা সুদ। অনেক আলেম বলেন, শোধের সময় খুশি হয়ে দেওয়া, কখনো প্রতিশ্রুত নয় এমন উপহার আলাদা।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a); const x = R.int(5, 20) * 1000;
      return {
        kind: { en: 'Write it down', bn: 'লিখে রাখুন' },
        story: L({ en: '{a} is lending {b} {x} for three months, and they want to write a short note.', bn: '{a} তিন মাসের জন্য {b}-কে {x} ধার দিচ্ছেন, আর তারা একটা ছোট নোট লিখতে চান।' }, { a, b, x: money(x) }),
        ask: { en: 'Which note is right?', bn: 'কোন নোটটা ঠিক?' },
        options: [
          { text: { en: 'The amount, the dates, and a witness both trust', bn: 'টাকার অঙ্ক, তারিখগুলো, আর দুজনেরই বিশ্বস্ত একজন সাক্ষী' }, ok: true },
          { text: { en: 'The amount, the date, and ৳200 extra for each late week', bn: 'টাকার অঙ্ক, তারিখ, আর দেরির প্রতি সপ্তাহে ৳২০০ বাড়তি' } },
          { text: { en: 'Nothing written, friends should not need paper', bn: 'কিছুই লেখা নয়, বন্ধুদের কাগজের দরকার নেই' } },
          { text: { en: 'The amount, and a promised share of the borrower\'s salary', bn: 'টাকার অঙ্ক, আর ঋণগ্রহীতার বেতনের একটা প্রতিশ্রুত ভাগ' } }
        ],
        why: { en: 'A clear note with the amount, the dates and a witness protects both people. Anything extra for the lender, a late charge or a share of salary, turns it into riba.', bn: 'অঙ্ক, তারিখ আর সাক্ষীসহ পরিষ্কার একটা নোট দুজনকেই রক্ষা করে। ঋণদাতার জন্য বাড়তি যেকোনো কিছু, দেরির চার্জ হোক বা বেতনের ভাগ, ঋণটাকে সুদে পরিণত করে।' }
      };
    }
  ]
};
