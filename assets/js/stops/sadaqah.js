import { h, area, pills, bar, stats, say, bubble, icon } from '../core/ui.js';
import { L, money, num } from '../core/lib.js';

const GIFT = 1000;
const PASS = 0.7; // in this game, each person spends about 70% of what they get inside the town

const ROUTES = {
  rickshaw: {
    label: { en: 'A rickshaw puller\'s family', bn: 'এক রিকশাচালকের পরিবার' },
    hops: [
      { who: { en: 'The rickshaw puller\'s family', bn: 'রিকশাচালকের পরিবার' }, does: { en: 'buys rice, lentils and oil at the corner shop', bn: 'মোড়ের দোকান থেকে চাল, ডাল আর তেল কেনে' } },
      { who: { en: 'The grocer', bn: 'মুদি দোকানি' }, does: { en: 'restocks rice from a wholesaler', bn: 'পাইকারের কাছ থেকে আবার চাল তোলেন' } },
      { who: { en: 'The wholesaler', bn: 'পাইকার' }, does: { en: 'pays a farmer for the next harvest', bn: 'পরের ফসলের জন্য কৃষককে টাকা দেন' } },
      { who: { en: 'The farmer', bn: 'কৃষক' }, does: { en: 'pays a day labourer\'s wages', bn: 'দিনমজুরের মজুরি দেন' } },
      { who: { en: 'The day labourer', bn: 'দিনমজুর' }, does: { en: 'buys a school uniform from a tailor', bn: 'দর্জির কাছ থেকে সন্তানের স্কুল ড্রেস কেনেন' } },
      { who: { en: 'The tailor', bn: 'দর্জি' }, does: { en: 'buys cloth and thread at the market', bn: 'বাজার থেকে কাপড় আর সুতা কেনেন' } }
    ]
  },
  neighbour: {
    label: { en: 'A neighbour in need', bn: 'অভাবী এক প্রতিবেশী' },
    hops: [
      { who: { en: 'Your neighbour', bn: 'আপনার প্রতিবেশী' }, does: { en: 'buys medicine at the pharmacy', bn: 'ফার্মেসি থেকে ওষুধ কেনেন' } },
      { who: { en: 'The pharmacist', bn: 'ফার্মেসির মালিক' }, does: { en: 'pays the shop helper\'s wages', bn: 'দোকানের সহকারীর বেতন দেন' } },
      { who: { en: 'The shop helper', bn: 'দোকানের সহকারী' }, does: { en: 'buys vegetables from a street seller', bn: 'রাস্তার সবজিওয়ালার কাছ থেকে সবজি কেনেন' } },
      { who: { en: 'The vegetable seller', bn: 'সবজি বিক্রেতা' }, does: { en: 'pays a van puller to bring stock from the market', bn: 'বাজার থেকে মাল আনতে ভ্যানচালককে ভাড়া দেন' } },
      { who: { en: 'The van puller', bn: 'ভ্যানচালক' }, does: { en: 'pays for a tyre repair', bn: 'চাকার মেরামতের টাকা দেন' } },
      { who: { en: 'The repair stall', bn: 'মেরামতের দোকান' }, does: { en: 'buys spare parts', bn: 'খুচরা যন্ত্রাংশ কেনে' } }
    ]
  },
  books: {
    label: { en: 'Books for a madrasa student', bn: 'মাদ্রাসার এক ছাত্রের বই' },
    lasting: { en: 'The books do not stop at one student. When they finish, younger students can study from them for years.', bn: 'বইগুলো একজন ছাত্রেই থেমে থাকে না। তার পড়া শেষ হলে ছোটরা বছরের পর বছর সেগুলো থেকে পড়তে পারে।' },
    hops: [
      { who: { en: 'The student', bn: 'ছাত্র' }, does: { en: 'buys the books at a bookshop', bn: 'লাইব্রেরি থেকে বই কেনে' } },
      { who: { en: 'The bookshop', bn: 'বইয়ের দোকান' }, does: { en: 'orders new copies from a printer', bn: 'প্রেস থেকে নতুন কপি অর্ডার দেয়' } },
      { who: { en: 'The printer', bn: 'প্রেস' }, does: { en: 'pays the binding worker', bn: 'বাঁধাইকর্মীর মজুরি দেয়' } },
      { who: { en: 'The binding worker', bn: 'বাঁধাইকর্মী' }, does: { en: 'pays for a bus ride home and groceries', bn: 'বাসভাড়া আর বাজারের খরচ দেন' } },
      { who: { en: 'The grocer', bn: 'মুদি দোকানি' }, does: { en: 'restocks from a supplier', bn: 'সরবরাহকারীর কাছ থেকে আবার মাল তোলেন' } },
      { who: { en: 'The supplier', bn: 'সরবরাহকারী' }, does: { en: 'pays a delivery driver', bn: 'ডেলিভারি চালককে মজুরি দেন' } }
    ]
  },
  clinic: {
    label: { en: 'A local clinic', bn: 'এলাকার একটি ক্লিনিক' },
    lasting: { en: 'Your gift joins others to buy a blood pressure machine. It can check many patients every day for years.', bn: 'আপনার দান অন্যদের দানের সাথে মিলে একটা প্রেশার মাপার যন্ত্র কেনা হলো। বছরের পর বছর রোজ অনেক রোগীর প্রেশার মাপা যাবে।' },
    hops: [
      { who: { en: 'The clinic', bn: 'ক্লিনিক' }, does: { en: 'buys a machine from a medical shop', bn: 'মেডিকেল সামগ্রীর দোকান থেকে যন্ত্র কেনে' } },
      { who: { en: 'The medical shop', bn: 'মেডিকেল সামগ্রীর দোকান' }, does: { en: 'pays a salesman\'s wages', bn: 'বিক্রয়কর্মীর বেতন দেয়' } },
      { who: { en: 'The salesman', bn: 'বিক্রয়কর্মী' }, does: { en: 'pays rent to a landlord', bn: 'বাড়িওয়ালাকে ভাড়া দেন' } },
      { who: { en: 'The landlord', bn: 'বাড়িওয়ালা' }, does: { en: 'hires a mason to fix the roof', bn: 'ছাদ সারাতে রাজমিস্ত্রি ডাকেন' } },
      { who: { en: 'The mason', bn: 'রাজমিস্ত্রি' }, does: { en: 'buys cement at a hardware shop', bn: 'হার্ডওয়্যারের দোকান থেকে সিমেন্ট কেনেন' } },
      { who: { en: 'The hardware shop', bn: 'হার্ডওয়্যারের দোকান' }, does: { en: 'pays a porter to unload', bn: 'মাল নামাতে কুলিকে মজুরি দেয়' } }
    ]
  },
  well: {
    label: { en: 'A tube-well for the village (waqf)', bn: 'গ্রামের জন্য টিউবওয়েল (ওয়াকফ)' },
    lasting: { en: 'Your ৳1,000 joins other gifts to set up a tube-well that belongs to everyone. Families can draw clean water from it every day for years. This is sadaqah jariyah.', bn: 'আপনার ৳১,০০০ অন্যদের দানের সাথে মিলে সবার জন্য একটা টিউবওয়েল বসল। বছরের পর বছর রোজ অনেক পরিবার সেখান থেকে বিশুদ্ধ পানি নিতে পারবে। এটাই সদকায়ে জারিয়া।' },
    hops: [
      { who: { en: 'The village committee', bn: 'গ্রাম কমিটি' }, does: { en: 'buys pipes and a pump at the hardware shop', bn: 'হার্ডওয়্যারের দোকান থেকে পাইপ আর পাম্প কেনে' } },
      { who: { en: 'The hardware shop', bn: 'হার্ডওয়্যারের দোকান' }, does: { en: 'pays a mechanic to install it', bn: 'বসানোর জন্য মিস্ত্রিকে মজুরি দেয়' } },
      { who: { en: 'The mechanic', bn: 'মিস্ত্রি' }, does: { en: 'pays a helper for the digging', bn: 'খোঁড়ার কাজে সহকারীকে মজুরি দেন' } },
      { who: { en: 'The helper', bn: 'সহকারী' }, does: { en: 'buys fish at the village market', bn: 'গ্রামের বাজার থেকে মাছ কেনেন' } },
      { who: { en: 'The fish seller', bn: 'মাছ বিক্রেতা' }, does: { en: 'pays a fisherman for the next catch', bn: 'পরের চালানের জন্য জেলেকে টাকা দেন' } },
      { who: { en: 'The fisherman', bn: 'জেলে' }, does: { en: 'buys a new net', bn: 'নতুন জাল কেনেন' } }
    ]
  }
};

const amounts = () => ROUTES.rickshaw.hops.map((_, i) => Math.round(GIFT * Math.pow(PASS, i) / 10) * 10);

export default {
  id: 'sadaqah',
  sources: ['charity_not_decrease', 'two_angels', 'half_date', 'three_deeds', 'quran_2_261', 'quran_59_7'],
  scholar: false,
  story: {
    en: 'You have ৳1,000 to spare this month. You could leave it in a drawer, or give it. Pick who to give it to, then follow the coin as it travels through town.',
    bn: 'এ মাসে আপনার হাতে বাড়তি ৳১,০০০ আছে। ড্রয়ারে রেখে দিতে পারেন, আবার দানও করতে পারেন। কাকে দেবেন বেছে নিন, তারপর দেখুন টাকাটা এলাকায় কীভাবে ঘুরে বেড়ায়।'
  },
  play(root, api) {
    const AM = amounts();
    let route = null, at = 0, timer = null, gave = false, tried = new Set();
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const finish = () => { stop(); if (!gave) { gave = true; api.done(); } };
    const next = () => {
      if (!route) return;
      at = Math.min(at + 1, AM.length);
      if (at >= AM.length) { tried.add(route); finish(); }
      walk.draw();
    };
    const auto = () => {
      stop();
      if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) { at = AM.length - 1; return next(); }
      timer = setInterval(() => { if (!root.isConnected) return stop(); next(); if (at >= AM.length) stop(); }, 800);
      walk.draw();
    };

    const walk = area(() => {
      if (!route) return say(null, { en: 'Pick who receives your ৳1,000 first.', bn: 'আগে বেছে নিন, আপনার ৳১,০০০ কে পাবেন।' });
      const r = ROUTES[route];
      const shown = r.hops.slice(0, at);
      const total = AM.slice(0, at).reduce((a, b) => a + b, 0);
      const done = at >= AM.length;
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'People reached', bn: 'কতজনের কাছে গেল' }, value: num(at), tone: 'sky' },
          { label: { en: 'Buying and selling it helped', bn: 'কত টাকার কেনাবেচায় কাজে লাগল' }, value: money(total), tone: 'mint' },
          { label: { en: 'In your drawer instead', bn: 'ড্রয়ারে রাখলে' }, value: money(GIFT), tone: 'amber' }
        ]),
        h('div', { class: 'stack' }, shown.map((s, i) => h('div', { class: 'tile row' },
          h('span', { class: 'chipx ' + (i === at - 1 ? 'ok' : '') }, icon('coin', 14), ' ', money(AM[i])),
          h('span', null, h('b', null, s.who), ' ', s.does)))),
        done ? null : h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn primary', onClick: () => { stop(); next(); } }, at ? { en: 'Next hop', bn: 'পরের ধাপ' } : { en: 'Give the ৳1,000', bn: '৳১,০০০ দিয়ে দিন' }),
          h('button', { type: 'button', class: 'btn', disabled: !!timer, onClick: auto }, { en: 'Play it all', bn: 'পুরোটা চালান' })),
        done ? h('div', { class: 'stack' },
          bar({ label: { en: 'Your gift: buying and selling it helped', bn: 'আপনার দান: যত কেনাবেচায় কাজে লাগল' }, value: money(total), frac: 1, tone: 'mint' }),
          bar({ label: { en: 'The drawer: still ৳1,000, and it helped no one this month', bn: 'ড্রয়ার: এখনো ৳১,০০০, এ মাসে কারো কাজে লাগেনি' }, value: money(GIFT), frac: GIFT / total, tone: 'amber' }),
          say(true, L({ en: 'One gift of {g} passed through {n} hands and helped about {t} of buying and selling, because each person spent part of it in town. Each spend was someone else\'s income.', bn: '{g}-এর একটা দান {n}জনের হাত ঘুরে প্রায় {t}-এর কেনাবেচায় কাজে লাগল, কারণ প্রত্যেকে এর একটা অংশ এলাকাতেই খরচ করেছেন। একজনের খরচই আরেকজনের আয়।' }, { g: money(GIFT), n: AM.length, t: money(total) })),
          r.lasting ? say(true, r.lasting) : say(null, { en: 'This gift met a need today. Try the books, the clinic or the tube-well to see a gift that keeps on giving.', bn: 'এই দান আজকের একটা প্রয়োজন মেটাল। বই, ক্লিনিক বা টিউবওয়েল বেছে দেখুন, এমন দান যা চলতেই থাকে।' }),
          h('p', { class: 'muted' }, { en: 'A simple game model: real towns differ, and some money always leaves. The idea holds: money that moves supports more livelihoods than money that sits.', bn: 'এটা খেলার সরল একটা হিসাব: বাস্তবে এলাকাভেদে আলাদা হয়, কিছু টাকা সবসময় বাইরেও চলে যায়। তবে মূল কথাটা ঠিক: পড়ে থাকা টাকার চেয়ে চলমান টাকা বেশি মানুষের জীবিকায় কাজে লাগে।' }),
          tried.size < 3 ? h('p', { class: 'muted' }, { en: 'Pick another place to give and follow it too.', bn: 'আরেকটা জায়গা বেছে নিয়ে সেটাও অনুসরণ করুন।' }) : null) : null);
    });

    root.append(
      bubble({ en: 'Money in a drawer is safe. But is it doing anything?', bn: 'ড্রয়ারের টাকা নিরাপদ, ঠিক আছে। কিন্তু সেটা কি কোনো কাজে লাগছে?' }, { en: 'Coach', bn: 'কোচ' }),
      h('p', { class: 'step' }, { en: '1. Who will you give to?', bn: '১. কাকে দেবেন?' }),
      pills({ cols: 2, value: route, options: Object.entries(ROUTES).map(([k, r]) => ({ value: k, label: r.label })), onChange: (v) => { stop(); route = v; at = 0; walk.draw(); } }),
      h('p', { class: 'step' }, { en: '2. Follow the coin', bn: '২. টাকাটার পেছনে পেছনে চলুন' }),
      walk
    );
  },
  learn: {
    en: '<p><b>Sadaqah</b> is giving by choice, any amount, at any time. <b>Zakat</b> is the yearly share that is a duty on wealth above a limit. Both reach people who spend on real needs: food, medicine, rent, school. That spending becomes income for the grocer, the tailor and the farmer, who spend part of it again. Economists call this the <b>multiplier</b>: money that moves can support many livelihoods, while money that sits supports none. Zakat and sadaqah also help keep wealth from collecting only among the rich.</p><p>Some giving keeps on working after the day you give it. A well, books, a clinic or knowledge that people use is <b>sadaqah jariyah</b>, ongoing charity. When a property is set aside for good forever, like land for a school or a tube-well for a village, it is called <b>waqf</b>. Small gifts count too. The verses and hadiths below are about giving and about wealth.</p>',
    bn: '<p><b>সদকা</b> হলো নিজের ইচ্ছায় দান: যেকোনো অঙ্ক, যেকোনো সময়। <b>যাকাত</b> হলো নির্দিষ্ট সীমার বেশি সম্পদের ওপর বছরে একবার আদায় করা ফরজ অংশ। দুটোই পৌঁছায় এমন মানুষের কাছে, যারা খরচ করেন আসল প্রয়োজনে: খাবার, ওষুধ, ভাড়া, পড়াশোনা। সেই খরচ হয়ে যায় মুদি দোকানি, দর্জি আর কৃষকের আয়, যারা আবার এর কিছু অংশ খরচ করেন। অর্থনীতিবিদরা একে বলেন <b>গুণক প্রভাব (মাল্টিপ্লায়ার)</b>: চলমান টাকা অনেক মানুষের জীবিকায় কাজে লাগতে পারে, অথচ পড়ে থাকা টাকা কারো কাজে লাগে না। যাকাত আর সদকা সম্পদকে শুধু ধনীদের মাঝে আটকে থাকা থেকেও রক্ষা করে।</p><p>কিছু দান যেদিন দিলেন, তার পরেও কাজ করে চলে। কূপ, বই, ক্লিনিক বা এমন জ্ঞান যা মানুষ কাজে লাগায়, এগুলো <b>সদকায়ে জারিয়া</b>, অর্থাৎ চলমান দান। কোনো সম্পদ যখন চিরদিনের জন্য ভালো কাজে আলাদা করে দেওয়া হয়, যেমন স্কুলের জন্য জমি বা গ্রামের জন্য টিউবওয়েল, তাকে বলে <b>ওয়াকফ</b>। ছোট দানেরও মূল্য আছে। নিচের আয়াত আর হাদিসগুলো দান আর সম্পদ নিয়ে।</p>'
  },
  checks: [
    (R) => {
      const g = R.int(2, 10) * 500; const half = g / 2;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'You give {g} to a family in need. They spend all of it at the local grocer. The grocer then spends half of that money with a supplier in town.', bn: 'অভাবী এক পরিবারকে আপনি {g} দিলেন। তারা পুরোটা এলাকার মুদি দোকানে খরচ করল। দোকানি তার অর্ধেক এলাকার এক সরবরাহকারীর কাছে খরচ করলেন।' }, { g: money(g) }),
        ask: { en: 'How much buying and selling did your gift help in total, in taka?', bn: 'আপনার দান মোট কত টাকার কেনাবেচায় কাজে লাগল?' },
        answer: g + half, tolerance: 1,
        why: L({ en: '{g} at the grocer plus {h} with the supplier is {t}. The same money worked twice, and it can keep going.', bn: 'মুদি দোকানে {g}, আর সরবরাহকারীর কাছে {h}, মোট {t}। একই টাকা দুবার কাজ করল, আর এভাবে চলতেই পারে।' }, { g: money(g), h: money(half), t: money(g + half) })
      };
    },
    (R) => {
      const p = R.person(); const x = R.int(5, 20) * 100;
      return {
        kind: { en: 'Which one sits still?', bn: 'কোনটা পড়ে থাকে?' },
        story: L({ en: '{p} has {x} to spare this month.', bn: 'এ মাসে {p}-এর হাতে বাড়তি {x} আছে।' }, { p, x: money(x) }),
        ask: { en: 'Which choice helps no one\'s income this month?', bn: 'কোন সিদ্ধান্তে এ মাসে কারো আয় হয় না?' },
        options: [
          { text: { en: 'Keeping it in a drawer at home', bn: 'বাসার ড্রয়ারে রেখে দেওয়া' }, ok: true },
          { text: { en: 'Giving it to a neighbour who needs medicine', bn: 'ওষুধ দরকার এমন প্রতিবেশীকে দেওয়া' } },
          { text: { en: 'Paying a local tailor to mend clothes', bn: 'এলাকার দর্জিকে দিয়ে কাপড় সারানো' } },
          { text: { en: 'Giving it towards a madrasa student\'s books', bn: 'মাদ্রাসার এক ছাত্রের বইয়ের জন্য দেওয়া' } }
        ],
        why: { en: 'Saving for a goal is good, and a drawer is not wrong. But that money does no work for anyone while it sits. Given or spent, it becomes someone\'s income.', bn: 'লক্ষ্য নিয়ে সঞ্চয় করা ভালো, ড্রয়ারে রাখাও অন্যায় নয়। তবে পড়ে থাকা অবস্থায় টাকাটা কারো কাজে লাগে না। দান বা খরচ করলে সেটা কারো আয় হয়ে যায়।' }
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Keeps on giving', bn: 'যা চলতেই থাকে' },
        story: L({ en: '{p} wants to give something that keeps helping people for years.', bn: '{p} এমন কিছু দান করতে চান, যা বছরের পর বছর মানুষের উপকারে আসে।' }, { p }),
        ask: { en: 'Which gift is sadaqah jariyah, ongoing charity?', bn: 'কোন দানটা সদকায়ে জারিয়া, অর্থাৎ চলমান দান?' },
        options: [
          { text: R.pick([{ en: 'Helping set up a tube-well for a village', bn: 'গ্রামে টিউবওয়েল বসাতে সাহায্য করা' }, { en: 'Books for a library that students borrow', bn: 'লাইব্রেরির জন্য বই, যা ছাত্রছাত্রীরা ধার নেয়' }, { en: 'Planting fruit trees by a school', bn: 'স্কুলের পাশে ফলের গাছ লাগানো' }]), ok: true },
          { text: { en: 'A single meal for a guest', bn: 'একজন মেহমানকে এক বেলা খাওয়ানো' } },
          { text: { en: 'A new phone for yourself', bn: 'নিজের জন্য নতুন ফোন' } },
          { text: { en: 'Sweets for an office party', bn: 'অফিসের পার্টির জন্য মিষ্টি' } }
        ],
        why: { en: 'A meal is a good deed too, but it ends that day. A well, books or trees keep benefiting people long after, which is what sadaqah jariyah means.', bn: 'এক বেলা খাওয়ানোও ভালো কাজ, তবে সেদিনই শেষ। কূপ, বই বা গাছ অনেক দিন ধরে মানুষের উপকার করে যায়। সদকায়ে জারিয়া বলতে এটাই বোঝায়।' }
      };
    },
    (R) => {
      const p = R.person();
      const cases = [
        { ok: 'zakat', s: { en: 'Every lunar year, {p} pays 2.5% of savings that stayed above the nisab to people in need.', bn: 'প্রতি চান্দ্র বছরে {p} নিসাবের ওপরে থাকা সঞ্চয়ের ২.৫% অভাবী মানুষকে দেন।' } },
        { ok: 'sadaqah', s: { en: 'On the way to class, {p} gives ৳100 to an old man selling peanuts, just to help.', bn: 'ক্লাসে যাওয়ার পথে {p} বাদাম বিক্রি করা এক বৃদ্ধকে শুধু সাহায্যের জন্য ৳১০০ দিলেন।' } },
        { ok: 'qard', s: { en: '{p} lends a classmate ৳3,000 to pay an exam fee, to be returned as the same ৳3,000 next month.', bn: '{p} পরীক্ষার ফি দিতে এক সহপাঠীকে ৳৩,০০০ ধার দিলেন, পরের মাসে ঠিক ৳৩,০০০-ই ফেরত দেবে।' } },
        { ok: 'waqf', s: { en: '{p}\'s family sets aside a small shop forever, so its rent always goes to a local madrasa.', bn: '{p}-এর পরিবার একটা ছোট দোকান চিরদিনের জন্য আলাদা করে দিল, যাতে এর ভাড়া সবসময় এলাকার মাদ্রাসায় যায়।' } }
      ];
      const c = R.pick(cases);
      const names = { zakat: { en: 'Zakat', bn: 'যাকাত' }, sadaqah: { en: 'Sadaqah', bn: 'সদকা' }, qard: { en: 'Qard hasan', bn: 'কর্জে হাসানা' }, waqf: { en: 'Waqf', bn: 'ওয়াকফ' } };
      const why = {
        zakat: { en: 'A fixed share, once a lunar year, on wealth above the nisab: that is zakat, a duty.', bn: 'নিসাবের বেশি সম্পদে চান্দ্র বছরে একবার নির্দিষ্ট অংশ: এটাই যাকাত, যা ফরজ।' },
        sadaqah: { en: 'A gift by choice, any amount, any time: that is sadaqah.', bn: 'নিজের ইচ্ছায়, যেকোনো অঙ্কে, যেকোনো সময় দান: এটাই সদকা।' },
        qard: { en: 'Money lent to help and returned as the same amount: that is qard hasan, not a gift.', bn: 'সাহায্যের জন্য ধার, ফেরত আসবে একই অঙ্কে: এটা কর্জে হাসানা, দান নয়।' },
        waqf: { en: 'A property set aside forever so its benefit goes to a good cause: that is waqf.', bn: 'চিরদিনের জন্য আলাদা করা সম্পদ, যার আয় যায় ভালো কাজে: এটাই ওয়াকফ।' }
      };
      return {
        kind: { en: 'Name the giving', bn: 'দানের নামটা বলুন' },
        story: L(c.s, { p }),
        ask: { en: 'What is this called?', bn: 'একে কী বলে?' },
        options: Object.keys(names).map((k) => ({ text: names[k], ok: k === c.ok })),
        why: why[c.ok]
      };
    },
    () => ({
      kind: { en: 'The big picture', bn: 'বড় ছবিটা' },
      ask: { en: 'Why do zakat and sadaqah matter for a whole town, not just for the giver?', bn: 'যাকাত আর সদকা শুধু দাতার জন্য নয়, পুরো এলাকার জন্য কেন গুরুত্বপূর্ণ?' },
      options: [
        { text: { en: 'They move money to people who spend on needs, so it keeps circulating instead of piling up with a few', bn: 'টাকা পৌঁছায় তাদের কাছে, যারা প্রয়োজনে খরচ করেন, ফলে তা কয়েকজনের কাছে জমে না থেকে ঘুরতে থাকে' }, ok: true },
        { text: { en: 'They make every price in town fall', bn: 'এতে এলাকার সব জিনিসের দাম কমে যায়' } },
        { text: { en: 'They mean nobody needs to work anymore', bn: 'এতে আর কাউকে কাজ করতে হয় না' } },
        { text: { en: 'They only help the giver feel good', bn: 'এগুলো শুধু দাতাকে ভালো অনুভব করায়' } }
      ],
      why: { en: 'Giving puts money in the hands of people who spend it on food, rent and medicine. That becomes income for local shops and workers, and wealth does not stay only with the rich.', bn: 'দানের টাকা যায় তাদের হাতে, যারা খাবার, ভাড়া আর ওষুধে খরচ করেন। সেটা হয়ে যায় এলাকার দোকান আর শ্রমিকদের আয়, আর সম্পদ শুধু ধনীদের কাছে আটকে থাকে না।' }
    }),
    (R) => {
      const p = R.person(); const w = R.pick([20, 30, 50, 100]);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Small adds up', bn: 'ছোট থেকেই বড়' },
        story: L({ en: '{p} gives {w} every week, all year, to a fund that buys school supplies for poor children.', bn: '{p} সারা বছর প্রতি সপ্তাহে {w} করে দেন এমন একটা তহবিলে, যা গরিব শিশুদের পড়াশোনার জিনিস কেনে।' }, { p, w: money(w) }),
        ask: { en: 'How much is that in a year of 52 weeks, in taka?', bn: '৫২ সপ্তাহের এক বছরে মোট কত টাকা?' },
        answer: w * 52, tolerance: 0,
        why: L({ en: '{w} × 52 = {t}. A small, steady habit is easy to keep, and it adds up to real help.', bn: '{w} × ৫২ = {t}। ছোট কিন্তু নিয়মিত অভ্যাস ধরে রাখা সহজ, আর মিলে সেটা সত্যিকারের সাহায্য হয়ে দাঁড়ায়।' }, { w: money(w), t: money(w * 52) })
      };
    }
  ]
};
