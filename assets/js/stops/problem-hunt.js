import { h, area, pills, bar, stats, say, bubble } from '../core/ui.js';
import { L, R, num } from '../core/lib.js';

// Each place on the street has two possible complaints; one is picked per walk.
// truth: what people really say when you ask them. p = pain, f = how often, w = will they pay (1 to 3 each).
const STREET = [
  { id: 'tea', icon: '☕', name: { en: 'Tea stall', bn: 'চায়ের দোকান' }, probs: [
    { who: { en: 'Tea stall owner', bn: 'চা-দোকানি মামা' }, short: { en: 'Tea for the offices', bn: 'অফিসে চা পৌঁছানো' }, idea: 'tea',
      say: { en: 'The offices upstairs want tea at 4 pm every day, but I can\'t leave the stall to carry it.', bn: 'ওপরের অফিসগুলো রোজ বিকেল ৪টায় চা চায়, কিন্তু দোকান ফেলে তো আমি নিয়ে যেতে পারি না।' },
      t: [2, 3, 3], note: { en: 'It happens every day, and the offices already pay for tea. A helper who delivers could earn from day one.', bn: 'রোজকার ব্যাপার, আর অফিসগুলো এমনিতেই চায়ের দাম দেয়। কেউ পৌঁছে দেওয়ার কাজ নিলে প্রথম দিন থেকেই আয় করতে পারেন।' } },
    { who: { en: 'A regular customer', bn: 'নিয়মিত এক ক্রেতা' }, short: { en: 'Crowd at the tea stall', bn: 'চায়ের দোকানে ভিড়' },
      say: { en: 'The stall is so crowded at 5 pm that I just walk away.', bn: 'বিকেল ৫টায় এত ভিড় হয় যে আমি চলেই যাই।' },
      t: [1, 3, 1], note: { en: 'A small annoyance, and nobody will pay to skip a crowd for a ৳15 tea. Not much of a business.', bn: 'ছোট্ট বিরক্তি, আর ৳১৫-এর চায়ের ভিড় এড়াতে কেউ টাকা দেবেন না। এখানে ব্যবসা কম।' } }] },
  { id: 'pharmacy', icon: '💊', name: { en: 'Pharmacy', bn: 'ফার্মেসি' }, probs: [
    { who: { en: 'Pharmacist', bn: 'ফার্মেসির ভাই' }, short: { en: 'Medicine refills', bn: 'ওষুধ আবার কেনার কথা মনে করানো' }, idea: 'refill',
      say: { en: 'Older customers run out of their monthly medicine because nobody reminds them to refill.', bn: 'বয়স্ক ক্রেতাদের মাসের ওষুধ ফুরিয়ে যায়, কারণ আবার কেনার কথা কেউ মনে করিয়ে দেয় না।' },
      t: [3, 2, 2], note: { en: 'Running out of medicine really hurts. It comes every month, and families may pay a little for reminders and home delivery.', bn: 'ওষুধ ফুরিয়ে যাওয়া সত্যিই কষ্টের। প্রতি মাসেই হয়, আর মনে করিয়ে দেওয়া ও বাসায় পৌঁছে দেওয়ার জন্য পরিবার কিছু টাকা দিতে পারে।' } },
    { who: { en: 'A parent', bn: 'এক অভিভাবক' }, short: { en: 'No pharmacy open at night', bn: 'রাতে কোনো ফার্মেসি খোলা নেই' },
      say: { en: 'Last month my child got sick at 2 am, and every pharmacy nearby was closed.', bn: 'গত মাসে রাত ২টায় বাচ্চা অসুস্থ হলো, আশপাশের সব ফার্মেসি তখন বন্ধ।' },
      t: [3, 1, 3], note: { en: 'It really hurts and people would pay, but for one family it happens only now and then, and a night pharmacy is a big thing to run.', bn: 'সত্যিই কষ্টের, আর মানুষ টাকাও দেবেন, কিন্তু একটা পরিবারের জন্য এটা কালেভদ্রে ঘটে, আর রাতভর ফার্মেসি চালানো বড় ব্যাপার।' } }] },
  { id: 'tailor', icon: '🧵', name: { en: 'Tailor', bn: 'দর্জির দোকান' }, probs: [
    { who: { en: 'A customer', bn: 'এক ক্রেতা' }, short: { en: '"Is my order ready?"', bn: '"অর্ডার কি তৈরি?"' }, idea: 'ready',
      say: { en: 'I came to the tailor three times and my dress still isn\'t ready. Nobody tells me anything.', bn: 'তিনবার এসেছি, তবু জামাটা তৈরি হয়নি। কেউ কিছু জানায়ও না।' },
      t: [2, 3, 2], note: { en: 'It happens to many customers every day. Tailors lose time and goodwill, so some would pay a small fee for a simple "your order is ready" message.', bn: 'রোজই অনেক ক্রেতার সাথে ঘটে। দর্জির সময় আর সুনাম দুটোই যায়, তাই "আপনার অর্ডার তৈরি" জানানোর একটা সহজ ব্যবস্থার জন্য কেউ কেউ অল্প টাকা দেবেন।' } },
    { who: { en: 'The tailor', bn: 'দর্জি মামা' }, short: { en: 'Too many Eid orders', bn: 'ঈদের সময় অর্ডারের চাপ' },
      say: { en: 'Before Eid I get so many orders that I have to turn people away.', bn: 'ঈদের আগে এত অর্ডার আসে যে মানুষকে ফিরিয়ে দিতে হয়।' },
      t: [2, 1, 3], note: { en: 'Real money is on the table, but only once or twice a year.', bn: 'টাকা আছে ঠিকই, কিন্তু বছরে মাত্র এক-দুইবার।' } }] },
  { id: 'coaching', icon: '📚', name: { en: 'Coaching centre', bn: 'কোচিং সেন্টার' }, probs: [
    { who: { en: 'A student', bn: 'এক শিক্ষার্থী' }, short: { en: 'Two hours on the bus for class', bn: 'এক ক্লাসের জন্য দুই ঘণ্টা বাসে' }, idea: 'batch',
      say: { en: 'I spend two hours on the bus every day for one hour of class.', bn: 'এক ঘণ্টার ক্লাসের জন্য রোজ দুই ঘণ্টা বাসে কাটাই।' },
      t: [3, 3, 2], note: { en: 'Daily and painful. Families already pay for coaching, so a batch closer to home or online could work.', bn: 'রোজকার আর কষ্টের। পরিবারগুলো এমনিতেই কোচিংয়ে টাকা দেয়, তাই বাসার কাছে বা অনলাইনে একটা ব্যাচ চলতে পারে।' } },
    { who: { en: 'A teacher', bn: 'এক শিক্ষক' }, short: { en: 'Lost class notes', bn: 'হারানো ক্লাস নোট' },
      say: { en: 'Students lose their printed notes and ask me for copies again.', bn: 'শিক্ষার্থীরা ছাপানো নোট হারিয়ে আবার কপি চায়।' },
      t: [1, 2, 1], note: { en: 'Mildly annoying, and a free photo of the notes fixes it. Nobody will pay much.', bn: 'সামান্য বিরক্তিকর, আর নোটের একটা ছবি তুলে রাখলেই সমাধান। কেউ তেমন টাকা দেবেন না।' } }] },
  { id: 'bus', icon: '🚌', name: { en: 'Bus stop', bn: 'বাসস্ট্যান্ড' }, probs: [
    { who: { en: 'An office worker', bn: 'এক অফিসকর্মী' }, short: { en: 'Not knowing when the bus comes', bn: 'বাস কখন আসবে জানা নেই' },
      say: { en: 'Nobody knows when the next bus will come. Some days I wait 30 minutes.', bn: 'পরের বাস কখন আসবে কেউ জানে না। কোনো কোনো দিন ৩০ মিনিট দাঁড়িয়ে থাকি।' },
      t: [2, 3, 1], note: { en: 'Painful and daily, but people won\'t pay you for it. Some problems need the city, not a small business.', bn: 'কষ্টের আর রোজকার, কিন্তু এর জন্য মানুষ আপনাকে টাকা দেবেন না। কিছু সমস্যার সমাধান শহর কর্তৃপক্ষের, ছোট ব্যবসার নয়।' } },
    { who: { en: 'An office worker', bn: 'এক অফিসকর্মী' }, short: { en: 'A shared morning ride', bn: 'সকালে একসাথে যাওয়ার গাড়ি' }, idea: 'pickup',
      say: { en: 'Ten of us go from here to the same office area every morning, squeezed on a packed bus.', bn: 'আমরা দশজন রোজ সকালে এখান থেকে একই অফিস এলাকায় যাই, ঠাসা বাসে চিড়েচ্যাপ্টা হয়ে।' },
      t: [2, 3, 3], note: { en: 'Daily, and they already pay for buses and CNGs. A shared monthly pickup could work.', bn: 'রোজকার, আর তারা এমনিতেই বাস-সিএনজিতে টাকা খরচ করেন। মাসিক চুক্তিতে একসাথে যাওয়ার গাড়ি চলতে পারে।' } }] },
  { id: 'mess', icon: '🍛', name: { en: 'Mess and hostel', bn: 'মেস ও হোস্টেল' }, probs: [
    { who: { en: 'A student in a mess', bn: 'মেসে থাকা এক শিক্ষার্থী' }, short: { en: 'Same bad mess food', bn: 'মেসের একঘেয়ে খাবার' }, idea: 'tiffin',
      say: { en: 'The mess food is the same every day, and it\'s badly cooked.', bn: 'মেসের খাবার রোজ একই, রান্নাও ভালো না।' },
      t: [2, 3, 3], note: { en: 'Students eat every day and already pay for meals. Tasty home-style tiffin at a fair price could sell.', bn: 'শিক্ষার্থীরা রোজ খায় আর খাবারের টাকা এমনিতেই দেয়। ন্যায্য দামে ঘরোয়া স্বাদের টিফিন বিক্রি হতে পারে।' } },
    { who: { en: 'The mess manager', bn: 'মেস ম্যানেজার' }, short: { en: 'Chasing the mess bill', bn: 'মেসের বিল তোলার ঝামেলা' },
      say: { en: 'Every month I chase people for the bill and lose track of who paid.', bn: 'প্রতি মাসে বিলের জন্য সবার পেছনে ঘুরি, কে দিল কে দিল না, গুলিয়ে ফেলি।' },
      t: [2, 2, 1], note: { en: 'Annoying once a month, but a free notebook or a group sheet fixes it. Managers rarely pay.', bn: 'মাসে একবার ঝামেলা, কিন্তু একটা খাতা বা গ্রুপে একটা শিটেই সমাধান। ম্যানেজাররা সাধারণত টাকা দেন না।' } }] },
  { id: 'grocery', icon: '🛒', name: { en: 'Small grocery', bn: 'মুদি দোকান' }, probs: [
    { who: { en: 'The grocer', bn: 'মুদি দোকানি' }, short: { en: 'Lost track of baki', bn: 'বাকির হিসাব গুলিয়ে যায়' }, idea: 'baki',
      say: { en: 'I sell on baki (credit) all day and forget who owes what. Some never pay.', bn: 'সারাদিন বাকিতে বেচি, কে কত দেবে ভুলে যাই। কেউ কেউ আর দেয়ই না।' },
      t: [3, 3, 2], note: { en: 'Every day, and it costs real money. Shopkeepers may pay a little for an easy record book, but they are careful with every taka.', bn: 'রোজকার, আর এতে সত্যিকারের টাকা হারায়। সহজ একটা হিসাবের খাতার জন্য দোকানিরা অল্প টাকা দিতে পারেন, তবে প্রতিটা টাকায় তারা হিসেবি।' } },
    { who: { en: 'A customer', bn: 'এক ক্রেতা' }, short: { en: 'No home delivery', bn: 'বাসায় পৌঁছে দেওয়া নেই' }, idea: 'delivery',
      say: { en: 'I want my weekly groceries delivered, but the shop has no one to send.', bn: 'সপ্তাহের বাজারটা বাসায় পেলে ভালো হতো, কিন্তু দোকানে পাঠানোর লোক নেই।' },
      t: [2, 2, 3], note: { en: 'Weekly, and people do pay a small delivery fee. A decent idea if many shops share one delivery person.', bn: 'সাপ্তাহিক, আর মানুষ অল্প ডেলিভারি চার্জ দেনও। কয়েকটা দোকান মিলে একজন ডেলিভারি লোক রাখলে ভালো আইডিয়া।' } }] }
];

const SCALES = [
  { k: 0, label: { en: 'How much does it hurt?', bn: 'কতটা কষ্টের?' }, opts: [{ en: 'A little', bn: 'একটু' }, { en: 'Quite a lot', bn: 'বেশ' }, { en: 'Really hurts', bn: 'খুব' }] },
  { k: 1, label: { en: 'How often?', bn: 'কত ঘন ঘন?' }, opts: [{ en: 'Few times a year', bn: 'বছরে কয়েকবার' }, { en: 'Weekly or monthly', bn: 'সপ্তাহে বা মাসে' }, { en: 'Every day', bn: 'প্রতিদিন' }] },
  { k: 2, label: { en: 'Will people pay to fix it?', bn: 'সমাধানে কি টাকা দেবেন?' }, opts: [{ en: 'No', bn: 'না' }, { en: 'Maybe a little', bn: 'হয়তো অল্প' }, { en: 'Yes', bn: 'হ্যাঁ' }] }
];
const score = (v) => v[0] * v[1] * v[2];
const word = (k, n) => SCALES[k].opts[n - 1];

export default {
  id: 'problem-hunt',
  sources: ['relieve_hardship'],
  scholar: false,
  story: {
    en: 'You want to start something of your own, but you have no idea what. Good. Put the phone away and walk down the market street. Every complaint you hear is a business waiting to be born.',
    bn: 'নিজে কিছু শুরু করতে চান, কিন্তু কী করবেন জানেন না। ভালোই তো। ফোনটা পকেটে রেখে বাজারের রাস্তায় একটু হাঁটুন। যত অভিযোগ শুনবেন, প্রতিটাই একটা ব্যবসার বীজ।'
  },
  play(root, api) {
    const walk = STREET.map((p) => ({ place: p, prob: R.pick(p.probs), heard: false, guess: [0, 0, 0], asked: false }));
    let pick = null, gave = false;
    const heard = () => walk.filter((w) => w.heard);
    const rated = () => walk.filter((w) => w.heard && w.guess.every((g) => g > 0));
    const val = (w) => (w.asked ? w.prob.t : w.guess);

    const street = area(() => h('div', { class: 'grid3' }, walk.map((w) => h('button', {
      type: 'button', class: 'tile stack', 'aria-pressed': String(w.heard),
      onClick: () => { if (w.heard) return; w.heard = true; street.draw(); addCard(w); counter.draw(); }
    }, h('b', null, w.place.icon, ' ', w.place.name),
      w.heard ? h('span', { class: 'chipx ok' }, { en: 'In your notebook: ', bn: 'খাতায় উঠেছে: ' }, w.prob.short) : h('span', { class: 'muted' }, { en: 'Tap to listen', bn: 'শুনতে চাপুন' })))));

    const counter = area(() => {
      const n = heard().length;
      return stats([
        { label: { en: 'Problems heard', bn: 'শোনা সমস্যা' }, value: L({ en: '{n} of 7', bn: '৭টির {n}টি' }, { n }), tone: 'sky' },
        { label: { en: 'Scored', bn: 'নম্বর দেওয়া' }, value: num(rated().length), tone: 'amber' },
        { label: { en: 'Asked people', bn: 'মানুষকে জিজ্ঞেস' }, value: num(walk.filter((w) => w.asked).length), tone: 'violet' }
      ]);
    });

    const book = h('div', { class: 'stack' });
    const empty = say(null, { en: 'Your notebook is empty. Tap a shop above.', bn: 'খাতা এখনো খালি। ওপরের কোনো দোকানে চাপুন।' });
    book.append(empty);

    function addCard(w) {
      if (empty.parentNode) empty.remove();
      const out = area(() => {
        const g = w.guess, done = g.every((x) => x > 0);
        const s = done ? score(g) : 0;
        const parts = [bar({ label: { en: 'Your score (pain × how often × will pay)', bn: 'আপনার নম্বর (কষ্ট × কত ঘন ঘন × টাকা দেবেন কি না)' }, value: done ? L({ en: '{s} / 27', bn: '{s} / ২৭' }, { s }) : '…', frac: s / 27, tone: 'amber' })];
        if (w.asked) {
          const t = w.prob.t, ts = score(t);
          const gap = done ? Math.abs(ts - s) : null;
          parts.push(bar({ label: { en: 'What 5 people told you', bn: '৫ জন মানুষ যা বললেন' }, value: L({ en: '{s} / 27', bn: '{s} / ২৭' }, { s: ts }), frac: ts / 27, tone: 'mint' }));
          parts.push(say(null, L({ en: 'They said: Pain: {a} · How often: {b} · Will pay: {c}', bn: 'তারা বললেন: কষ্ট: {a} · কত ঘন ঘন: {b} · টাকা দেবেন: {c}' }, { a: word(0, t[0]), b: word(1, t[1]), c: word(2, t[2]) })));
          parts.push(say(gap == null ? null : gap <= 4, gap == null ? w.prob.note : L({ en: '{m} {n}', bn: '{m} {n}' }, { m: gap <= 4 ? { en: 'Your guess was close.', bn: 'আপনার আন্দাজ কাছাকাছি ছিল।' } : { en: 'Your guess was off. That is why we ask.', bn: 'আন্দাজ মেলেনি। এজন্যই জিজ্ঞেস করতে হয়।' }, n: w.prob.note })));
        }
        return h('div', { class: 'stack' }, parts);
      });
      book.append(h('div', { class: 'tile stack' },
        bubble(w.prob.say, w.prob.who),
        SCALES.map((sc) => [h('span', { class: 'muted' }, sc.label), pills({ cols: 3, value: w.guess[sc.k] || null, options: sc.opts.map((o, i) => ({ value: i + 1, label: o })), onChange: (v) => { w.guess[sc.k] = v; out.draw(); counter.draw(); choose.draw(); } })]),
        h('button', { type: 'button', class: 'btn', onClick: (e) => { w.asked = true; e.currentTarget.disabled = true; out.draw(); counter.draw(); choose.draw(); } }, { en: 'Ask 5 people about it', bn: 'এ নিয়ে ৫ জনকে জিজ্ঞেস করুন' }),
        out));
    }

    const choose = area(() => {
      const list = rated();
      if (!list.length) return say(null, { en: 'Score at least one problem on all three questions, then pick one here.', bn: 'অন্তত একটা সমস্যায় তিনটা প্রশ্নেরই নম্বর দিন, তারপর এখানে একটা বেছে নিন।' });
      const nodes = [pills({ cols: 2, value: pick, options: list.map((w) => ({ value: w.place.id, label: L({ en: '{s} ({n})', bn: '{s} ({n})' }, { s: w.prob.short, n: score(val(w)) }) })), onChange: (v) => { pick = v; choose.draw(); } })];
      const w = walk.find((x) => x.place.id === pick && x.heard && x.guess.every((g) => g > 0));
      if (w) {
        if (heard().length < 3) {
          nodes.push(say(null, { en: 'Hear at least three problems before you decide. The best one is often not the first.', bn: 'সিদ্ধান্তের আগে অন্তত তিনটা সমস্যা শুনুন। সেরাটা প্রায়ই প্রথমটা হয় না।' }));
        } else {
          const best = Math.max(...heard().map((x) => score(x.prob.t)));
          const top = heard().filter((x) => score(x.prob.t) === best);
          const mine = score(w.prob.t);
          if (mine === best) nodes.push(say(true, L({ en: 'Strong pick: {s} out of 27 by what people really said. {n}', bn: 'দারুণ বাছাই: মানুষ যা বলেছেন, সেই হিসাবে ২৭-এ {s}। {n}' }, { s: mine, n: w.prob.note })));
          else nodes.push(say(false, L({ en: 'People rate this one {s} out of 27. {n} On this walk, "{b}" is stronger at {bs}: {bn}', bn: 'মানুষের কথায় এটার নম্বর ২৭-এ {s}। {n} এই হাঁটায় "{b}" আরও শক্ত, নম্বর {bs}: {bn}' }, { s: mine, n: w.prob.note, b: top[0].prob.short, bs: best, bn: top[0].prob.note })));
          if (!w.asked) nodes.push(say(null, { en: 'You chose by your own guess. Before spending a taka, tap "Ask 5 people". Guesses are often wrong about who will pay.', bn: 'আপনি নিজের আন্দাজে বেছেছেন। এক টাকা খরচের আগে "৫ জনকে জিজ্ঞেস করুন" চাপুন। কে টাকা দেবেন, সে আন্দাজ প্রায়ই ভুল হয়।' }));
          if (heard().length < 7) nodes.push(h('p', { class: 'muted' }, L({ en: 'You skipped {n} shop(s). There might be a better problem there.', bn: '{n}টা দোকানে যাননি। সেখানে হয়তো আরও ভালো সমস্যা ছিল।' }, { n: 7 - heard().length })));
          if (w.prob.idea) { try { localStorage.setItem('hfq:city-idea', w.prob.idea); } catch (e) { /* private mode */ } }
          if (!gave) { gave = true; api.done(); }
        }
      }
      return h('div', { class: 'stack' }, nodes);
    });

    root.append(
      bubble({ en: 'Don\'t ask "what can I sell?". Ask "what bothers people, how often, and would they pay to make it stop?"', bn: '"কী বেচব?" জিজ্ঞেস করবেন না। জিজ্ঞেস করুন, "মানুষ কীসে ঝামেলায় পড়ে, কত ঘন ঘন, আর সমাধানে টাকা দেবে কি না?"' }, { en: 'Coach', bn: 'কোচ' }),
      h('p', { class: 'step' }, { en: '1. Walk the street and listen', bn: '১. রাস্তায় হাঁটুন, মন দিয়ে শুনুন' }),
      street, counter,
      h('p', { class: 'step' }, { en: '2. Score each problem in your notebook', bn: '২. খাতায় প্রতিটা সমস্যার নম্বর দিন' }),
      book,
      h('p', { class: 'step' }, { en: '3. Pick the one problem to chase', bn: '৩. কোন সমস্যার পেছনে ছুটবেন, একটা বেছে নিন' }),
      choose
    );
  },
  learn: {
    en: '<p>Good businesses start from a <b>real problem</b>, not from a product you like. Listen to people where they live, study and work. Then judge each problem three ways: how much it hurts, how often it happens, and whether people will pay to fix it. Multiply them and you get a rough <b>problem score</b>. Big pain that nobody pays for, or a rare problem, makes a weak business.</p><p>Your guess is not enough. <b>Talk to people</b> who have the problem and ask about the last time it happened and what they did. Their answers beat your opinion. Easing people\'s hardship matters a great deal in Islam, and the hadith below is about it. A business that solves a real hardship can do good and earn halal income at the same time.</p>',
    bn: '<p>ভালো ব্যবসা শুরু হয় একটা <b>আসল সমস্যা</b> থেকে, নিজের পছন্দের কোনো পণ্য থেকে নয়। মানুষ যেখানে থাকে, পড়ে আর কাজ করে, সেখানে গিয়ে শুনুন। তারপর প্রতিটা সমস্যা তিনভাবে মাপুন: কতটা কষ্ট দেয়, কত ঘন ঘন ঘটে, আর সমাধানের জন্য মানুষ টাকা দেবে কি না। তিনটা গুণ করলে মোটামুটি একটা <b>সমস্যার নম্বর</b> পাবেন। কষ্ট বড় কিন্তু কেউ টাকা দেয় না, অথবা কালেভদ্রে ঘটে, এমন সমস্যায় ব্যবসা দুর্বল হয়।</p><p>শুধু নিজের আন্দাজ যথেষ্ট নয়। যাদের সমস্যাটা আছে, তাদের সাথে <b>কথা বলুন</b>, জিজ্ঞেস করুন শেষবার কবে হয়েছিল আর তখন কী করেছিলেন। আপনার মতামতের চেয়ে তাদের উত্তর অনেক দামি। ইসলামে মানুষের কষ্ট লাঘবের গুরুত্ব অনেক, নিচের হাদিসটা এ নিয়েই। যে ব্যবসা সত্যিকারের কষ্ট দূর করে, তা একই সাথে মানুষের উপকার করে আর হালাল আয় আনে।</p>'
  },
  checks: [
    (R) => {
      const pool = [
        { t: { en: 'Students eat badly cooked mess food every day and would pay for better lunch.', bn: 'শিক্ষার্থীরা রোজ মেসের খারাপ রান্না খান, ভালো দুপুরের খাবারে টাকা দিতে রাজি।' }, s: 18 },
        { t: { en: 'People dislike that the Eid fair happens only once a year.', bn: 'ঈদের মেলা বছরে একবারই হয়, এটা মানুষের পছন্দ না।' }, s: 3 },
        { t: { en: 'Everyone hates waiting at the bus stop, but nobody would pay to fix it.', bn: 'বাসস্ট্যান্ডে অপেক্ষা সবার অপছন্দ, কিন্তু সমাধানে কেউ টাকা দেবে না।' }, s: 6 },
        { t: { en: 'A few people find the shop sign hard to read.', bn: 'দোকানের সাইনবোর্ড পড়তে কয়েকজনের একটু অসুবিধা হয়।' }, s: 2 }
      ];
      const opts = [pool[0], ...R.shuffle(pool.slice(1)).slice(0, 3)];
      return {
        kind: { en: 'Which is the better bet?', bn: 'কোনটায় সম্ভাবনা বেশি?' },
        ask: { en: 'Which problem is the most promising to build a business around?', bn: 'কোন সমস্যাকে ঘিরে ব্যবসা গড়লে সম্ভাবনা সবচেয়ে বেশি?' },
        options: opts.map((o, i) => ({ text: o.t, ok: i === 0 })),
        why: { en: 'It hurts, it happens every day, and people already pay for food. All three together make a strong problem.', bn: 'কষ্ট আছে, রোজ ঘটে, আর মানুষ খাবারে এমনিতেই টাকা দেয়। তিনটা একসাথে থাকলেই সমস্যাটা শক্ত।' }
      };
    },
    (R) => {
      const p = R.int(1, 3), f = R.int(2, 3), w = R.int(1, 3);
      return {
        type: 'number',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'On the street\'s 1 to 3 scale, a problem scores {p} for pain, {f} for how often and {w} for will people pay.', bn: 'রাস্তার ১ থেকে ৩ স্কেলে একটা সমস্যার নম্বর: কষ্টে {p}, কত ঘন ঘন-তে {f}, টাকা দেবেন কি না-তে {w}।' }, { p, f, w }),
        ask: { en: 'What is its problem score (pain × how often × will pay)?', bn: 'সমস্যার নম্বর কত (কষ্ট × কত ঘন ঘন × টাকা দেবেন কি না)?' },
        answer: p * f * w, tolerance: 0,
        why: L({ en: '{p} × {f} × {w} = {s} out of 27. One low number pulls the whole score down, which is why a problem nobody pays for stays weak.', bn: '{p} × {f} × {w} = ২৭-এ {s}। একটা নম্বর কম হলে পুরো নম্বরই নেমে যায়, তাই যে সমস্যায় কেউ টাকা দেয় না, তা দুর্বলই থাকে।' }, { p, f, w, s: p * f * w })
      };
    },
    (R) => {
      const a = R.person();
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{a} loves apps and decides to build one for tea stalls. {a} has not spoken to a single tea stall owner yet, but has already picked a logo.', bn: '{a} অ্যাপ খুব পছন্দ করেন, তাই চায়ের দোকানের জন্য একটা অ্যাপ বানানোর সিদ্ধান্ত নিলেন। এখনো একজন চা-দোকানির সাথেও কথা বলেননি, কিন্তু লোগো ঠিক করে ফেলেছেন।' }, { a }),
        ask: { en: 'What is the biggest mistake here?', bn: 'এখানে সবচেয়ে বড় ভুল কোনটা?' },
        options: [
          { text: { en: 'Starting from a product instead of a real problem', bn: 'আসল সমস্যার বদলে পণ্য দিয়ে শুরু করা' }, ok: true },
          { text: { en: 'Choosing tea stalls instead of restaurants', bn: 'রেস্টুরেন্ট না ধরে চায়ের দোকান ধরা' } },
          { text: { en: 'Not having an office yet', bn: 'এখনো অফিস না থাকা' } },
          { text: { en: 'Picking a logo with the wrong colour', bn: 'ভুল রঙের লোগো বাছা' } }
        ],
        why: { en: 'Maybe tea stall owners don\'t want an app at all. Find the pain first by talking to them, then decide what to build.', bn: 'হয়তো চা-দোকানিরা অ্যাপ চানই না। আগে তাদের সাথে কথা বলে কষ্টটা খুঁজুন, তারপর ঠিক করুন কী বানাবেন।' }
      };
    },
    (R) => {
      const a = R.person(); const n = R.int(3, 5);
      return {
        kind: { en: 'What next?', bn: 'এরপর কী?' },
        story: L({ en: '{a} heard {n} friends in the hostel complain about the food and wants to start a tiffin service.', bn: '{a} হোস্টেলের {n} জন বন্ধুকে খাবার নিয়ে অভিযোগ করতে শুনেছেন, আর টিফিন সার্ভিস শুরু করতে চান।' }, { a, n }),
        ask: L({ en: 'What should {a} do next?', bn: '{a}-এর এরপর কী করা উচিত?' }, { a }),
        options: [
          { text: { en: 'Ask 20 more students what they eat now and what they would pay', bn: 'আরও ২০ জন শিক্ষার্থীকে জিজ্ঞেস করা, এখন কী খান আর কত দিতে রাজি' }, ok: true },
          { text: { en: 'Rent a kitchen right away before someone else does', bn: 'অন্য কেউ করার আগেই এখনই একটা রান্নাঘর ভাড়া নেওয়া' } },
          { text: { en: 'Print 1,000 flyers for the whole area', bn: 'পুরো এলাকার জন্য ১,০০০ লিফলেট ছাপানো' } },
          { text: { en: 'Decide the friends were exaggerating and drop it', bn: 'বন্ধুরা বাড়িয়ে বলেছে ধরে নিয়ে বাদ দেওয়া' } }
        ],
        why: L({ en: '{n} friends is a hint, not proof. Talking to more people costs almost nothing and shows if there is a real market.', bn: '{n} জন বন্ধু একটা ইঙ্গিত, প্রমাণ নয়। আরও মানুষের সাথে কথা বলতে প্রায় কোনো খরচ নেই, আর এতে বোঝা যায় আসলেই বাজার আছে কি না।' }, { n })
      };
    },
    () => ({
      kind: { en: 'Which question?', bn: 'কোন প্রশ্নটা?' },
      story: { en: 'You are interviewing a shopkeeper about keeping track of credit sales.', bn: 'বাকির হিসাব রাখা নিয়ে আপনি এক দোকানির সাথে কথা বলছেন।' },
      ask: { en: 'Which question tells you the most?', bn: 'কোন প্রশ্নে সবচেয়ে বেশি জানা যাবে?' },
      options: [
        { text: { en: '"When did you last lose money on baki, and what did you do about it?"', bn: '"শেষ কবে বাকিতে টাকা হারিয়েছেন, তখন কী করেছিলেন?"' }, ok: true },
        { text: { en: '"Don\'t you think my idea is great?"', bn: '"আমার আইডিয়াটা দারুণ না?"' } },
        { text: { en: '"Would you use an app if I made one?"', bn: '"আমি অ্যাপ বানালে কি ব্যবহার করবেন?"' } },
        { text: { en: '"How much money do you make in a month?"', bn: '"মাসে আপনার কত টাকা আয় হয়?"' } }
      ],
      why: { en: 'Ask about real past events, not opinions or promises. People are polite about ideas, but what they already did shows the true pain.', bn: 'মতামত বা প্রতিশ্রুতি নয়, অতীতের আসল ঘটনা জিজ্ঞেস করুন। আইডিয়া শুনে মানুষ ভদ্রতা করে হ্যাঁ বলে, কিন্তু তারা আসলে কী করেছেন, তাতেই আসল কষ্ট বোঝা যায়।' }
    }),
    (R) => {
      const a = R.person();
      return {
        kind: { en: 'Find the weak spot', bn: 'দুর্বল জায়গাটা খুঁজুন' },
        story: L({ en: '{a} notices that the alley floods after every heavy rain and everyone walking there gets wet feet.', bn: '{a} খেয়াল করলেন, প্রতি ভারী বৃষ্টির পর গলিতে পানি জমে, আর যে-ই হাঁটে তারই পা ভেজে।' }, { a }),
        ask: { en: 'As a small business idea, what is the weak spot?', bn: 'ছোট ব্যবসার আইডিয়া হিসেবে এর দুর্বল জায়গা কোনটা?' },
        options: [
          { text: { en: 'Few people would pay a small business to fix a public drain', bn: 'সরকারি ড্রেন ঠিক করার জন্য খুব কম মানুষই কোনো ছোট ব্যবসাকে টাকা দেবেন' }, ok: true },
          { text: { en: 'It does not hurt anyone', bn: 'এতে কারো কোনো কষ্ট হয় না' } },
          { text: { en: 'It never happens', bn: 'এটা কখনো ঘটে না' } },
          { text: { en: 'Too many people have the problem', bn: 'সমস্যাটা অনেক বেশি মানুষের' } }
        ],
        why: { en: 'Pain and frequency are there, but willingness to pay is missing. A paid service around it, like cheap rain boots sold at the alley mouth, might still work.', bn: 'কষ্ট আর ঘন ঘন ঘটা দুটোই আছে, কিন্তু টাকা দেওয়ার আগ্রহ নেই। তবে এর আশপাশে কোনো পেইড সেবা, যেমন গলির মুখে সস্তা বৃষ্টির জুতা বিক্রি, হয়তো চলতে পারে।' }
      };
    }
  ]
};
