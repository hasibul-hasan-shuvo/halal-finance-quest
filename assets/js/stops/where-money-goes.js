import { h, area, pills, range, bar, stats, say, bubble } from '../core/ui.js';
import { L, money, pct, R } from '../core/lib.js';

// A typical student month. each: [min, max, step] for one time, n: how many times this month.
const ALWAYS = ['mess', 'ride', 'data', 'tea'];
const CARDS = {
  mess: { name: { en: 'Mess or hall meals', bn: 'মেস বা হলের খাবার' }, each: [3000, 3600, 100], n: 1,
    tip: { en: 'A real need. Shared cooking or hall meals are usually the cheapest way to eat well.', bn: 'এটা আসল দরকার। মিলেমিশে রান্না বা হলের খাবারই সাধারণত ভালো খাওয়ার সবচেয়ে সস্তা উপায়।' } },
  ride: { name: { en: 'Rickshaw to campus', bn: 'ক্যাম্পাসে রিকশা' }, each: [40, 60, 10], n: 20,
    tip: { en: 'Walking or taking the bus on a few days can cut this a lot.', bn: 'কয়েকটা দিন হেঁটে বা বাসে গেলে এখানে অনেকটা বাঁচে।' } },
  data: { name: { en: 'Mobile data pack', bn: 'মোবাইল ডেটা প্যাক' }, each: [300, 500, 50], n: 1,
    tip: { en: 'Needed for classes. Check if a smaller pack covers what you really use.', bn: 'ক্লাসের জন্য লাগে। দেখুন, ছোট প্যাকে আপনার আসল ব্যবহার চলে কি না।' } },
  tea: { name: { en: 'Tea and snacks at the tong', bn: 'টং দোকানে চা-নাশতা' }, each: [30, 50, 5], n: 24,
    tip: { en: 'Feels like nothing each time. Now look at the month total.', bn: 'প্রতিবার মনে হয় কিছুই না। এবার মাসের মোট অঙ্কটা দেখুন।' } },
  gift: { name: { en: 'Birthday gift for a friend', bn: 'বন্ধুর জন্মদিনের উপহার' }, each: [500, 800, 50], n: 1,
    tip: { en: 'Giving gifts is a good thing. Plan for it, so it does not catch you by surprise.', bn: 'উপহার দেওয়া ভালো কাজ। আগে থেকে ধরে রাখুন, যাতে হঠাৎ চাপ না পড়ে।' } },
  books: { name: { en: 'Books and photocopies', bn: 'বই আর ফটোকপি' }, each: [400, 700, 50], n: 1,
    tip: { en: 'Spending on learning is spending on yourself. Used books and shared copies help.', bn: 'শেখার পেছনে খরচ মানে নিজের পেছনে খরচ। পুরোনো বই আর ভাগাভাগি করা ফটোকপিতে সাশ্রয় হয়।' } },
  eatout: { name: { en: 'Eating out with friends', bn: 'বন্ধুদের সাথে বাইরে খাওয়া' }, each: [250, 400, 50], n: 4,
    tip: { en: 'Time with friends matters. A cheaper place, or fewer times, keeps both the fun and the money.', bn: 'বন্ধুদের সময় দেওয়া জরুরি। একটু সস্তা জায়গা, বা কয়েক বার কম, তাহলে আনন্দও থাকে, টাকাও।' } },
  topup: { name: { en: 'Game top-up', bn: 'গেমে টপ-আপ' }, each: [100, 200, 20], n: 4,
    tip: { en: 'Many games are built to make you buy a little, again and again.', bn: 'অনেক গেম এমনভাবেই বানানো, যাতে আপনি বারবার অল্প অল্প করে কেনেন।' } },
  delivery: { name: { en: 'Late-night food delivery', bn: 'রাতে ফুড ডেলিভারি' }, each: [200, 300, 20], n: 5,
    tip: { en: 'Delivery fees make the same food cost a lot more.', bn: 'ডেলিভারি চার্জের কারণে একই খাবারের দাম অনেক বেড়ে যায়।' } },
  drinks: { name: { en: 'Cold drinks', bn: 'কোল্ড ড্রিংকস' }, each: [25, 40, 5], n: 15,
    tip: { en: 'A water bottle from home costs almost nothing.', bn: 'বাসা থেকে আনা এক বোতল পানির খরচ প্রায় শূন্য।' } },
  tshirt: { name: { en: 'A T-shirt on sale', bn: 'সেলে একটা টি-শার্ট' }, each: [450, 700, 50], n: 1,
    tip: { en: 'Ask yourself: did I plan this, or did the sale plan it for me?', bn: 'নিজেকে জিজ্ঞেস করুন: এটা কি আমি ঠিক করেছিলাম, নাকি সেলটাই আমাকে দিয়ে কেনাল?' } },
  stream: { name: { en: 'Streaming subscription', bn: 'স্ট্রিমিং সাবস্ক্রিপশন' }, each: [200, 300, 20], n: 1,
    tip: { en: 'Do you watch enough to need it? Many people forget they are paying.', bn: 'এত দেখেন কি যে লাগবেই? অনেকে ভুলেই যান যে টাকা কাটছে।' } },
  bushome: { name: { en: 'Bus fare home on weekends', bn: 'ছুটিতে বাড়ি যাওয়ার বাসভাড়া' }, each: [150, 250, 50], n: 2,
    tip: { en: 'Seeing family matters. Put these trips in your plan.', bn: 'পরিবারের কাছে যাওয়া জরুরি। এই যাতায়াত পরিকল্পনায় রাখুন।' } },
  medicine: { name: { en: 'Medicine for a cold', bn: 'সর্দি-জ্বরের ওষুধ' }, each: [150, 300, 50], n: 1,
    tip: { en: 'Health is a need. This is why a small cushion of savings helps.', bn: 'স্বাস্থ্য তো দরকারই। এ জন্যই হাতে অল্প একটু সঞ্চয় থাকা ভালো।' } }
};

// A month on a first salary, for the job holder road.
const WORK_ALWAYS = ['rent', 'bazar', 'commute', 'lunch'];
const WORK_CARDS = {
  rent: { name: { en: 'Rent share for the flat', bn: 'ফ্ল্যাট ভাড়ার ভাগ' }, each: [7000, 10000, 500], n: 1,
    tip: { en: 'A real need, and usually the biggest line. Sharing a flat keeps it in check.', bn: 'এটা আসল দরকার, আর সাধারণত সবচেয়ে বড় খরচ। ফ্ল্যাট ভাগ করে নিলে নিয়ন্ত্রণে থাকে।' } },
  bazar: { name: { en: 'Groceries and bazar', bn: 'বাজার-সদাই' }, each: [4000, 6000, 250], n: 1,
    tip: { en: 'A need. A weekly list and one big trip usually beat many small ones.', bn: 'এটা দরকার। সাপ্তাহিক তালিকা করে একবারে বাজার করলে সাধারণত অনেকবার যাওয়ার চেয়ে কম খরচ হয়।' } },
  commute: { name: { en: 'Bus and CNG to the office', bn: 'অফিসে যাওয়ার বাস আর সিএনজি' }, each: [80, 150, 10], n: 22,
    tip: { en: 'Needed for work. Taking the bus on a few more days cuts this a lot.', bn: 'কাজের জন্য লাগে। আরও কয়েকটা দিন বাসে গেলে এখানে অনেকটা বাঁচে।' } },
  lunch: { name: { en: 'Lunch near the office', bn: 'অফিসের কাছে দুপুরের খাবার' }, each: [150, 220, 10], n: 22,
    tip: { en: 'Lunch from home on some days keeps the same meal for half the price.', bn: 'কিছু দিন বাসা থেকে খাবার আনলে একই খাবার অর্ধেক দামে হয়।' } },
  tea: CARDS.tea,
  coffee: { name: { en: 'Café coffee after work', bn: 'অফিস শেষে ক্যাফের কফি' }, each: [180, 280, 20], n: 8,
    tip: { en: 'A treat that slowly became a habit. Choose it, don\'t drift into it.', bn: 'একটা ট্রিট, যা ধীরে ধীরে অভ্যাস হয়ে গেছে। জেনে-বুঝে বেছে নিন, অভ্যাসে ভেসে যাবেন না।' } },
  delivery: CARDS.delivery,
  stream: CARDS.stream,
  online: { name: { en: 'An online sale: shoes and a shirt', bn: 'অনলাইন সেল: জুতা আর শার্ট' }, each: [2000, 3500, 100], n: 1,
    tip: { en: 'Ask yourself: did I plan this, or did the sale plan it for me?', bn: 'নিজেকে জিজ্ঞেস করুন: এটা কি আমি ঠিক করেছিলাম, নাকি সেলটাই আমাকে দিয়ে কেনাল?' } },
  wedding: { name: { en: 'A colleague\'s wedding gift', bn: 'সহকর্মীর বিয়ের উপহার' }, each: [1000, 2000, 100], n: 1,
    tip: { en: 'Gifts are good. Keep a small line for them, so they don\'t catch you by surprise.', bn: 'উপহার দেওয়া ভালো। এর জন্য ছোট একটা ভাগ রাখুন, যাতে হঠাৎ চাপ না পড়ে।' } },
  ride: { name: { en: 'Ride-share when running late', bn: 'দেরি হলে রাইড শেয়ার' }, each: [200, 350, 10], n: 5,
    tip: { en: 'Leaving ten minutes earlier is the cheapest fix.', bn: 'দশ মিনিট আগে বের হওয়াই সবচেয়ে সস্তা সমাধান।' } },
  eatout: { name: { en: 'Dinner out with friends', bn: 'বন্ধুদের সাথে বাইরে রাতের খাবার' }, each: [500, 900, 50], n: 3,
    tip: { en: 'Time with friends matters. A cheaper place, or fewer times, keeps both the fun and the money.', bn: 'বন্ধুদের সময় দেওয়া জরুরি। একটু সস্তা জায়গা, বা কয়েক বার কম, তাহলে আনন্দও থাকে, টাকাও।' } },
  gym: { name: { en: 'Gym you went to twice', bn: 'জিম, গেছেন মাত্র দুবার' }, each: [1500, 2500, 100], n: 1,
    tip: { en: 'Health is worth paying for, if you use it. A walk costs nothing.', bn: 'স্বাস্থ্যের জন্য খরচ ঠিকই আছে, যদি ব্যবহার করেন। হাঁটার খরচ শূন্য।' } },
  medicine: CARDS.medicine
};
const isWorker = (api) => api && api.profile === 'worker';

const HABITS = [
  { value: 30, label: { en: 'Cold drink ৳30', bn: 'কোল্ড ড্রিংক ৳৩০' } },
  { value: 60, label: { en: 'Tea and singara ৳60', bn: 'চা-শিঙাড়া ৳৬০' } },
  { value: 100, label: { en: 'Rickshaw, not walking ৳100', bn: 'হাঁটার বদলে রিকশা ৳১০০' } },
  { value: 150, label: { en: 'Café coffee ৳150', bn: 'ক্যাফের কফি ৳১৫০' } }
];
const RATE = 200; // tutoring, taka per hour

function newMonth(work) {
  const set = work ? WORK_CARDS : CARDS, always = work ? WORK_ALWAYS : ALWAYS;
  const extra = R.shuffle(Object.keys(set).filter((k) => !always.includes(k))).slice(0, 6);
  return R.shuffle([...always, ...extra]).map((k) => {
    const c = set[k]; const each = R.int(c.each[0], c.each[1], c.each[2]);
    return { k, ...c, each, total: each * c.n, mark: null };
  });
}

export default {
  id: 'where-money-goes',
  sources: ['quran_7_31', 'contentment'],
  scholar: false,
  story: (profile) => profile === 'worker' ? {
    en: 'Salary came on the 1st. It is the 22nd and the account is almost empty again. Nothing big was bought. So where did it all go? Let us walk back through the month.',
    bn: '১ তারিখে বেতন এসেছিল। আজ ২২ তারিখ, অ্যাকাউন্ট আবার প্রায় খালি। বড় কিছু তো কেনা হয়নি। তাহলে টাকা গেল কোথায়? চলুন, মাসটা আবার একটু ঘুরে দেখি।'
  } : {
    en: 'It is the 22nd of the month and your wallet is almost empty again. You did not buy anything big. So where did it all go? Let us walk back through the month.',
    bn: 'মাসের ২২ তারিখ, আর মানিব্যাগ আবার প্রায় খালি। বড় কিছু তো কেনেননি। তাহলে টাকা গেল কোথায়? চলুন, মাসটা আবার একটু ঘুরে দেখি।'
  },
  play(root, api) {
    const work = isWorker(api);
    const income = () => work ? R.int(25, 45) * 1000 : R.int(8000, 12000, 500);
    const rate = () => work ? Math.round(allowance / 176 / 10) * 10 : RATE;
    let allowance = income();
    let cards = newMonth(work), i = 0;
    let habit = null, days = 7, finished = false, gave = false;
    const check = () => { if (!gave && finished && habit != null) { gave = true; api.done(); } };

    const spent = () => cards.filter((c) => c.mark).reduce((s, c) => s + c.total, 0);
    const leaks = () => cards.filter((c) => c.mark === 'leak').reduce((s, c) => s + c.total, 0);

    const meters = area(() => {
      const s = spent(), lk = leaks();
      return h('div', { class: 'stack' },
        bar({ label: L(work ? { en: 'Spent of your {a} salary', bn: '{a} বেতন থেকে খরচ হলো' } : { en: 'Spent of your {a} allowance', bn: '{a} হাতখরচ থেকে খরচ হলো' }, { a: money(allowance) }), value: money(s), frac: s / allowance, tone: s > allowance ? 'coral' : 'sky' }),
        bar({ label: { en: 'Leak meter: what you could cut', bn: 'লিক মিটার: যা কমানো যেত' }, value: money(lk), frac: lk / allowance, tone: 'amber' })
      );
    });

    const deck = area(() => {
      if (i < cards.length) {
        const c = cards[i];
        const prev = i > 0 ? cards[i - 1] : null;
        return h('div', { class: 'stack' },
          h('p', { class: 'muted' }, L({ en: 'Card {i} of {n}', bn: '{n}টির মধ্যে {i} নম্বর কার্ড' }, { i: i + 1, n: cards.length })),
          h('div', { class: 'tile stack' },
            h('b', null, c.name),
            h('span', { class: 'm' }, c.n === 1
              ? L({ en: '{a}, once this month', bn: 'এ মাসে একবার, {a}' }, { a: money(c.each) })
              : L({ en: '{a} each time, {n} times this month', bn: 'প্রতিবার {a}, এ মাসে {n} বার' }, { a: money(c.each), n: c.n })),
            h('p', { class: 'big' }, L({ en: '= {t} this month', bn: '= এ মাসে {t}' }, { t: money(c.total) }))),
          h('div', { class: 'row' },
            h('button', { type: 'button', class: 'btn', onClick: () => mark('keep') }, { en: 'Worth it', bn: 'দরকারি ছিল' }),
            h('button', { type: 'button', class: 'btn', onClick: () => mark('leak') }, { en: 'Could cut', bn: 'কমানো যেত' })),
          prev ? say(null, h('span', null, h('b', null, prev.name, ': '), prev.tip)) : say(null, { en: 'For each card, decide: was it worth it, or could you cut it?', bn: 'প্রতিটা কার্ডে ঠিক করুন: খরচটা দরকারি ছিল, নাকি কমানো যেত?' })
        );
      }
      const s = spent(), lk = leaks(), left = allowance - s;
      const small = cards.filter((c) => c.each < 100 && c.n > 4);
      const smallSum = small.reduce((a, c) => a + c.total, 0);
      const top = cards.slice().sort((a, b) => b.total - a.total).slice(0, 3);
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Spent this month', bn: 'এ মাসের খরচ' }, value: money(s), tone: 'sky' },
          { label: left >= 0 ? { en: 'Left over', bn: 'হাতে রইল' } : { en: 'Short by', bn: 'ঘাটতি' }, value: money(Math.abs(left)), tone: left >= 0 ? 'mint' : 'coral' },
          { label: { en: 'Leaks you spotted', bn: 'আপনার ধরা লিক' }, value: money(lk), tone: 'amber' }
        ]),
        h('p', { class: 'step' }, { en: 'Your three biggest lines', bn: 'সবচেয়ে বড় তিনটা খরচ' }),
        top.map((c) => bar({ label: c.name, value: money(c.total), frac: c.total / s, tone: c.mark === 'leak' ? 'amber' : 'violet' })),
        say(left >= 0 ? true : false, left >= 0
          ? L({ en: 'You finished the month with {l} left. Write it down, so next month you know your real numbers.', bn: 'মাস শেষে হাতে রইল {l}। লিখে রাখুন, তাহলে পরের মাসে আসল হিসাবটা জানা থাকবে।' }, { l: money(left) })
          : L({ en: 'You spent {l} more than you had. That gap usually becomes a loan from a friend.', bn: 'যা ছিল তার চেয়ে {l} বেশি খরচ হয়েছে। এই ঘাটতি সাধারণত বন্ধুর কাছ থেকে ধার হয়ে দাঁড়ায়।' }, { l: money(-left) })),
        small.length ? say(null, L({ en: 'Things under ৳100 each time added up to {s} this month. Small, repeated spends are the quiet leaks.', bn: 'প্রতিবার ৳১০০-এর কম দামের জিনিসগুলো মিলে এ মাসে হলো {s}। ছোট ছোট বারবারের খরচই চুপচাপ টাকা বের করে নেয়।' }, { s: money(smallSum) })) : null,
        lk ? say(null, L({ en: 'If you cut those leaks every month, that is {y} in a year.', bn: 'প্রতি মাসে এই লিকগুলো বন্ধ করলে বছরে বাঁচবে {y}।' }, { y: money(lk * 12) })) : null,
        h('button', { type: 'button', class: 'btn', onClick: () => { allowance = income(); cards = newMonth(work); i = 0; deck.draw(); meters.draw(); } }, { en: 'Try another month', bn: 'আরেকটা মাস দেখুন' })
      );
    });

    function mark(m) {
      cards[i].mark = m; i++;
      if (i >= cards.length && !finished) { finished = true; trueCost.draw(); check(); }
      deck.draw(); meters.draw();
    }

    const trueCost = area(() => {
      if (!finished) return say(null, { en: 'Finish the month first. Then see what one small habit really costs.', bn: 'আগে মাসটা শেষ করুন। তারপর দেখুন, ছোট একটা অভ্যাসের আসল দাম কত।' });
      const out = area(() => {
        if (habit == null) return say(null, { en: 'Pick a habit above.', bn: 'ওপর থেকে একটা অভ্যাস বেছে নিন।' });
        const week = habit * days, year = week * 52, month = Math.round(year / 12 / 10) * 10, five = year * 5;
        const hours = Math.round(year / rate());
        return h('div', { class: 'stack' },
          stats([
            { label: { en: 'A month', bn: 'এক মাসে' }, value: money(month), tone: 'sky' },
            { label: { en: 'A year', bn: 'এক বছরে' }, value: money(year), tone: 'amber' },
            { label: { en: 'In 5 years', bn: '৫ বছরে' }, value: money(five), tone: 'coral' }
          ]),
          bar({ label: L(work ? { en: 'Hours of your work at about ৳{r} an hour, each year', bn: 'ঘণ্টায় প্রায় ৳{r} হিসেবে, বছরে আপনার যত ঘণ্টা কাজ' } : { en: 'Hours of tutoring at ৳{r} an hour, each year', bn: 'ঘণ্টায় ৳{r} টিউশনে, বছরে যত ঘণ্টা' }, { r: rate() }), value: L({ en: '{h} hours', bn: '{h} ঘণ্টা' }, { h: hours }), frac: hours / 300, tone: 'violet' }),
          say(null, L({ en: 'That habit costs you about {h} hours of work a year. Is it worth that much to you? Sometimes yes, and that is fine. The point is to choose it, not to drift into it.', bn: 'এই অভ্যাসের জন্য বছরে প্রায় {h} ঘণ্টা খাটতে হয়। আপনার কাছে কি এতটা মূল্য রাখে? কখনো রাখে, তাতে দোষ নেই। আসল কথা হলো, জেনে-বুঝে বেছে নেওয়া, অভ্যাসে ভেসে যাওয়া নয়।' }, { h: hours })),
          days > 2 ? say(true, L({ en: 'Cut it to 2 days a week and you keep {s} a year.', bn: 'সপ্তাহে ২ দিনে নামালে বছরে বাঁচবে {s}।' }, { s: money(habit * (days - 2) * 52) })) : null
        );
      });
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, { en: '2. The true cost: pick a daily habit', bn: '২. আসল দাম: একটা রোজকার অভ্যাস বেছে নিন' }),
        pills({ cols: 2, value: habit, options: HABITS, onChange: (v) => { habit = v; out.draw(); check(); } }),
        range({ label: { en: 'How many days a week?', bn: 'সপ্তাহে কত দিন?' }, min: 1, max: 7, value: days,
          fmt: (v) => L({ en: '{d} days', bn: '{d} দিন' }, { d: v }), onInput: (v) => { days = v; out.draw(); } }),
        out
      );
    });

    root.append(
      bubble({ en: 'You cannot fix what you do not see. Let us look at every taka first, no guilt.', bn: 'যা চোখে পড়ে না, তা ঠিক করা যায় না। আগে প্রতিটা টাকা দেখি, কোনো অপরাধবোধ ছাড়াই।' }, { en: 'Coach', bn: 'কোচ' }),
      h('p', { class: 'step' }, { en: '1. Walk through your month', bn: '১. মাসটা ঘুরে দেখুন' }),
      meters, deck, trueCost
    );
  },
  learn: {
    en: '<p>Writing down every spend for a month is called <b>tracking your spending</b>. It is the first step of any money plan, because most of us guess wrong about where our money goes. The big bills are easy to remember. The <b>small, repeated spends</b> are not, and they add up quietly. A ৳40 snack every day is more than ৳14,000 a year.</p><p>Thinking of a price in <b>hours of work</b> makes the <b>real cost</b> clear. This is not about never enjoying anything. It is about enjoying good things without excess. The verse below is about excess, and the hadith below is about what real richness is. Tracking helps you spend on what you value and stop the leaks you do not even notice.</p>',
    bn: '<p>এক মাস ধরে প্রতিটা খরচ লিখে রাখাকে বলে <b>খরচের হিসাব রাখা</b> (ট্র্যাকিং)। যেকোনো টাকার পরিকল্পনার এটাই প্রথম ধাপ, কারণ টাকা কোথায় যায়, তা নিয়ে আমাদের বেশিরভাগের ধারণাই ভুল হয়। বড় বিলগুলো মনে থাকে। কিন্তু <b>ছোট ছোট বারবারের খরচ</b> মনে থাকে না, আর সেগুলোই চুপচাপ জমে বড় হয়। রোজ ৳৪০-এর নাশতা মানে বছরে ৳১৪,০০০-এর বেশি।</p><p>কোনো দামকে <b>কত ঘণ্টা খাটতে হয়</b>, সেভাবে ভাবলে <b>আসল দাম</b> পরিষ্কার হয়। এর মানে এই নয় যে কিছুই উপভোগ করা যাবে না। কথা হলো, ভালো জিনিস উপভোগ করুন, তবে সীমা না ছাড়িয়ে। নিচের আয়াতটি অপচয় নিয়ে, আর হাদিসটি আসল ঐশ্বর্য কী, তা নিয়ে। হিসাব রাখলে আপনি যা মূল্য দেন সেখানে খরচ করতে পারবেন, আর অজান্তে বেরিয়ে যাওয়া টাকা আটকাতে পারবেন।</p>'
  },
  checks: [
    (R) => {
      const p = R.person(); const d = R.pick([20, 30, 40, 50, 60]);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{p} says, "It is only {d}." That is a cup of tea and a biscuit every single day.', bn: '{p} বলেন, "মাত্র তো {d}।" রোজ এক কাপ চা আর একটা বিস্কুট, প্রতিদিন।' }, { p, d: money(d) }),
        ask: { en: 'How much is that in one year of 365 days, in taka?', bn: '৩৬৫ দিনের এক বছরে কত টাকা হয়?' },
        answer: d * 365, tolerance: 1,
        why: L({ en: '{d} × 365 = {y}. Small and daily is never really small.', bn: '{d} × ৩৬৫ = {y}। রোজকার ছোট খরচ আসলে কখনো ছোট নয়।' }, { d: money(d), y: money(d * 365) })
      };
    },
    (R) => {
      const p = R.person(); const d = R.pick([40, 60, 80, 100, 120]); const rate = R.pick([200, 300]);
      const ans = (d * 30) / rate;
      return {
        type: 'number',
        kind: { en: 'Hours of work', bn: 'কত ঘণ্টার খাটুনি' },
        story: L({ en: '{p} tutors for {r} an hour. {p} also spends {d} a day on rides that could be a walk.', bn: '{p} ঘণ্টায় {r} পান টিউশন করে। আবার রোজ {d} খরচ করেন রিকশায়, যেখানে হেঁটেই যাওয়া যেত।' }, { p, r: money(rate), d: money(d) }),
        ask: { en: 'In a 30-day month, how many hours of tutoring pay for those rides?', bn: '৩০ দিনের এক মাসে এই রিকশাভাড়া মেটাতে কত ঘণ্টা টিউশন লাগে?' },
        answer: ans, tolerance: 0.5,
        why: L({ en: '{d} × 30 = {m}. Divided by {r} an hour, that is {h} hours of work.', bn: '{d} × ৩০ = {m}। ঘণ্টায় {r} হলে, এটা {h} ঘণ্টার খাটুনি।' }, { d: money(d), m: money(d * 30), r: money(rate), h: Math.round(ans * 10) / 10 })
      };
    },
    (R) => {
      const p = R.person(); const d = R.pick([40, 50, 60]); const g = R.int(400, 700, 50); const b = R.int(300, 600, 50); const s = R.int(200, 300, 50);
      return {
        kind: { en: 'Spot the quiet leak', bn: 'চুপচাপ লিকটা ধরুন' },
        story: L({ en: '{p} looks back at last month.', bn: '{p} গত মাসের খরচ দেখছেন।' }, { p }),
        ask: { en: 'Which line cost the most over the month?', bn: 'পুরো মাসে কোন খরচটা সবচেয়ে বেশি হয়েছে?' },
        options: [
          { text: L({ en: 'Snacks, {d} a day for 30 days', bn: 'নাশতা, ৩০ দিন ধরে রোজ {d}' }, { d: money(d) }), ok: true },
          { text: L({ en: 'A birthday gift, {g} once', bn: 'জন্মদিনের উপহার, একবার {g}' }, { g: money(g) }) },
          { text: L({ en: 'Two books, {b} in total', bn: 'দুটো বই, মোট {b}' }, { b: money(b) }) },
          { text: L({ en: 'A streaming plan, {s} a month', bn: 'স্ট্রিমিং প্ল্যান, মাসে {s}' }, { s: money(s) }) }
        ],
        why: L({ en: 'The snacks came to {t}, more than any one-off item. The spends we repeat are the ones we forget.', bn: 'নাশতায় গেছে {t}, যেকোনো এককালীন খরচের চেয়ে বেশি। যে খরচ বারবার হয়, সেটাই আমরা ভুলে যাই।' }, { t: money(d * 30) })
      };
    },
    (R) => {
      const p = R.person(); const day = R.pick([18, 20, 22]);
      return {
        kind: { en: 'Better first step', bn: 'ভালো প্রথম পদক্ষেপ' },
        story: L({ en: 'Every month {p} runs out of money around day {d}, but cannot say where it went.', bn: 'প্রতি মাসে {d} তারিখের দিকে {p}-এর টাকা শেষ হয়ে যায়, অথচ কোথায় গেল বলতে পারেন না।' }, { p, d: day }),
        ask: L({ en: 'What should {p} do first?', bn: '{p}-এর প্রথমে কী করা উচিত?' }, { p }),
        options: [
          { text: { en: 'Write down every spend for one month, then look', bn: 'এক মাস প্রতিটা খরচ লিখে রাখা, তারপর দেখা' }, ok: true },
          { text: { en: 'Ask the family for a bigger allowance', bn: 'বাসায় বাড়তি হাতখরচ চাওয়া' } },
          { text: { en: 'Skip meals near the end of the month', bn: 'মাসের শেষে খাবার বাদ দেওয়া' } },
          { text: { en: 'Take a small loan from a lending app', bn: 'একটা লোন অ্যাপ থেকে অল্প ধার নেওয়া' } }
        ],
        why: { en: 'You cannot fix a leak you cannot see. Tracking first shows where to cut, without guessing.', bn: 'যে লিক চোখে পড়ে না, তা সারানো যায় না। আগে হিসাব রাখলে বোঝা যায় কোথায় কমাতে হবে, আন্দাজে নয়।' }
      };
    },
    (R) => {
      const p = R.person(); const d = R.pick([25, 30, 40, 50]); const keep = R.pick([4, 5, 8]);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{p} buys a cold drink for {d} every day of a 30-day month. Next month {p} keeps it to {k} days only.', bn: '{p} ৩০ দিনের মাসে রোজ {d} দিয়ে একটা কোল্ড ড্রিংক কেনেন। পরের মাসে ঠিক করলেন, শুধু {k} দিন কিনবেন।' }, { p, d: money(d), k: keep }),
        ask: { en: 'How much does that save in the month, in taka?', bn: 'এতে ওই মাসে কত টাকা বাঁচবে?' },
        answer: d * (30 - keep), tolerance: 1,
        why: L({ en: '{n} fewer drinks × {d} = {s}. Cutting back, not cutting out, still saves a lot.', bn: '{n}টা কম ড্রিংক × {d} = {s}। পুরো বাদ না দিয়ে শুধু কমালেও অনেকটা বাঁচে।' }, { n: 30 - keep, d: money(d), s: money(d * (30 - keep)) })
      };
    },
    (R) => {
      const p = R.person(); const a = R.int(8, 12) * 1000; const s = R.int(4, 8) * 100;
      return {
        kind: { en: 'Which is wiser?', bn: 'কোনটা বেশি বুদ্ধিমানের?' },
        story: L({ en: '{p} tracked a month and found {s} going on food delivery from a {a} allowance. {p} enjoys it, but wants to save.', bn: '{p} এক মাস হিসাব রেখে দেখলেন, {a} হাতখরচের {s} যাচ্ছে ফুড ডেলিভারিতে। খেতে ভালো লাগে, তবে জমাতেও চান।' }, { p, s: money(s), a: money(a) }),
        ask: { en: 'What is the better plan?', bn: 'কোন পরিকল্পনাটা ভালো?' },
        options: [
          { text: { en: 'Keep it for one night a week, and cook or eat at the mess the rest', bn: 'সপ্তাহে এক রাত রাখা, বাকি দিন রান্না বা মেসে খাওয়া' }, ok: true },
          { text: { en: 'Ban all treats forever, starting today', bn: 'আজ থেকে চিরদিনের জন্য সব শখ বন্ধ' } },
          { text: { en: 'Stop tracking, because the number feels bad', bn: 'হিসাব রাখা বন্ধ, কারণ অঙ্কটা দেখে খারাপ লাগে' } },
          { text: { en: 'Order more, since it is already a habit', bn: 'অভ্যাস তো হয়েই গেছে, তাই আরও বেশি অর্ডার' } }
        ],
        why: { en: 'A plan you can keep beats a perfect plan you drop in a week. Enjoy what you value, at a size you choose.', bn: 'যে পরিকল্পনা টেকে, তা এক সপ্তাহে ভেঙে যাওয়া নিখুঁত পরিকল্পনার চেয়ে ভালো। যা ভালো লাগে, উপভোগ করুন, তবে পরিমাণটা নিজে ঠিক করুন।' }
      };
    }
  ]
};
