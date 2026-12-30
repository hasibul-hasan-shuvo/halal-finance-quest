import { h, area, pills, bar, stats, say, bubble, sorter } from '../core/ui.js';
import { L, money, pct, t, R } from '../core/lib.js';

const N = 'need', W = 'want';
// Twins: the same thing, once as a need and once as an upgrade. This is where "it depends" lives.
const TWINS = [
  [{ label: { en: 'A basic smartphone for classes', bn: 'ক্লাসের জন্য সাধারণ একটা স্মার্টফোন' }, bin: N, why: { en: 'A working phone for classes and calls is a need today.', bn: 'ক্লাস আর যোগাযোগের জন্য চালু একটা ফোন আজকাল দরকারই।' } },
   { label: { en: 'The newest phone model', bn: 'একদম নতুন মডেলের ফোন' }, bin: W, why: { en: 'The phone is a need. The newest model is a want.', bn: 'ফোনটা দরকার, কিন্তু সবচেয়ে নতুন মডেলটা শখ।' } }],
  [{ label: { en: 'One pair of shoes for daily use', bn: 'রোজ পরার এক জোড়া জুতা' }, bin: N, why: { en: 'You need shoes to get around.', bn: 'চলাফেরার জন্য জুতা তো লাগবেই।' } },
   { label: { en: 'A third pair of branded sneakers', bn: 'তৃতীয় জোড়া ব্র্যান্ডের স্নিকার' }, bin: W, why: { en: 'Shoes are a need. The third branded pair is a want.', bn: 'জুতা দরকার, কিন্তু তৃতীয় জোড়া ব্র্যান্ডের স্নিকার শখ।' } }],
  [{ label: { en: 'Bus fare to campus', bn: 'ক্যাম্পাসে যাওয়ার বাসভাড়া' }, bin: N, why: { en: 'Getting to class is a need.', bn: 'ক্লাসে যাওয়াটা দরকার।' } },
   { label: { en: 'A ride-share car every day instead', bn: 'বাসের বদলে রোজ রাইড শেয়ারের গাড়ি' }, bin: W, why: { en: 'Getting there is the need. The comfortable ride every day is a want.', bn: 'পৌঁছানোটা দরকার। রোজ আরামের গাড়িটা শখ।' } }],
  [{ label: { en: 'A used laptop for your coding course', bn: 'কোডিং কোর্সের জন্য পুরোনো একটা ল্যাপটপ' }, bin: N, why: { en: 'If your course needs it, a laptop that does the job is a need.', bn: 'কোর্সে লাগলে কাজ চলে এমন ল্যাপটপ দরকারই।' } },
   { label: { en: 'A gaming laptop for the same course', bn: 'একই কোর্সের জন্য গেমিং ল্যাপটপ' }, bin: W, why: { en: 'The course runs on a basic laptop. The extra power is a want.', bn: 'কোর্স সাধারণ ল্যাপটপেই চলে। বাড়তি শক্তিটা শখ।' } }],
  [{ label: { en: 'Data for online classes', bn: 'অনলাইন ক্লাসের ডেটা' }, bin: N, why: { en: 'Data for study is a need.', bn: 'পড়াশোনার ডেটা দরকার।' } },
   { label: { en: 'The biggest data pack, mostly for reels', bn: 'সবচেয়ে বড় ডেটা প্যাক, বেশিরভাগ রিলস দেখতে' }, bin: W, why: { en: 'Data is a need. The extra, mostly for scrolling, is a want.', bn: 'ডেটা দরকার। মূলত স্ক্রল করার বাড়তিটুকু শখ।' } }],
  [{ label: { en: 'Simple meals at the mess', bn: 'মেসের সাধারণ খাবার' }, bin: N, why: { en: 'Food is a need.', bn: 'খাবার তো দরকার।' } },
   { label: { en: 'Food delivery every night', bn: 'প্রতি রাতে ফুড ডেলিভারি' }, bin: W, why: { en: 'Eating is the need. Delivery every night is a want.', bn: 'খাওয়াটা দরকার। প্রতি রাতের ডেলিভারি শখ।' } }],
  [{ label: { en: 'A warm blanket for winter', bn: 'শীতের জন্য একটা গরম কম্বল' }, bin: N, why: { en: 'Staying warm is a need.', bn: 'শীতে গরম থাকা দরকার।' } },
   { label: { en: 'A designer winter jacket', bn: 'ডিজাইনার শীতের জ্যাকেট' }, bin: W, why: { en: 'Warm clothes are a need. The designer label is a want.', bn: 'গরম কাপড় দরকার, কিন্তু ডিজাইনার লেবেলটা শখ।' } }]
];
const SINGLES = [
  { label: { en: 'Hall or mess rent', bn: 'হল বা মেসের ভাড়া' }, bin: N, why: { en: 'A place to live is a need.', bn: 'থাকার জায়গা দরকার।' } },
  { label: { en: 'Medicine when you are sick', bn: 'অসুস্থ হলে ওষুধ' }, bin: N, why: { en: 'Health is a need.', bn: 'স্বাস্থ্য তো দরকার।' } },
  { label: { en: 'The exam form fee', bn: 'পরীক্ষার ফরম পূরণের ফি' }, bin: N, why: { en: 'Without it you cannot sit the exam.', bn: 'এটা ছাড়া পরীক্ষাই দেওয়া যাবে না।' } },
  { label: { en: 'Soap and toothpaste', bn: 'সাবান আর টুথপেস্ট' }, bin: N, why: { en: 'Basic hygiene is a need.', bn: 'পরিচ্ছন্নতার মৌলিক জিনিস দরকার।' } },
  { label: { en: 'An umbrella in the rainy season', bn: 'বর্ষায় একটা ছাতা' }, bin: N, why: { en: 'In monsoon, a simple umbrella saves your books and your health.', bn: 'বর্ষায় সাধারণ একটা ছাতা বই আর শরীর দুটোই বাঁচায়।' } },
  { label: { en: 'Textbooks for this semester', bn: 'এই সেমিস্টারের পাঠ্যবই' }, bin: N, why: { en: 'Learning is a need. Used copies count too.', bn: 'পড়াশোনা দরকার। পুরোনো বই হলেও চলে।' } },
  { label: { en: 'Gems in a mobile game', bn: 'মোবাইল গেমের জেম' }, bin: W, why: { en: 'Fun, but a want.', bn: 'মজার, তবে শখ।' } },
  { label: { en: 'A second streaming app', bn: 'দ্বিতীয় একটা স্ট্রিমিং অ্যাপ' }, bin: W, why: { en: 'Entertainment is a want, and the second one even more so.', bn: 'বিনোদন শখ, আর দ্বিতীয়টা তো আরও বেশি।' } },
  { label: { en: 'Birthday party at a restaurant', bn: 'রেস্টুরেন্টে জন্মদিনের পার্টি' }, bin: W, why: { en: 'Lovely, but a want. Plan it in the budget.', bn: 'সুন্দর, তবে শখ। বাজেটে আগে থেকে রাখুন।' } },
  { label: { en: 'A new perfume', bn: 'নতুন একটা পারফিউম' }, bin: W, why: { en: 'Nice to have, so a want.', bn: 'থাকলে ভালো, তাই শখ।' } },
  { label: { en: 'Flash-sale headphones', bn: 'ফ্ল্যাশ সেলের হেডফোন' }, bin: W, why: { en: 'A sale makes a want feel urgent. It is still a want.', bn: 'সেল শখকে জরুরি মনে করায়। তবু এটা শখই।' } },
  { label: { en: 'Coffee-shop latte', bn: 'কফিশপের লাতে' }, bin: W, why: { en: 'A treat, so a want.', bn: 'একটা ট্রিট, তাই শখ।' } },
  { label: { en: 'A new phone cover every month', bn: 'প্রতি মাসে নতুন ফোন কভার' }, bin: W, why: { en: 'One cover protects the phone. A new one each month is a want.', bn: 'একটা কভারই ফোন বাঁচায়। প্রতি মাসে নতুনটা শখ।' } }
];
const RACE = 60;

function newRound() {
  const tw = R.shuffle(TWINS).slice(0, 3).flat();
  const needs = R.shuffle(SINGLES.filter((x) => x.bin === N)).slice(0, 3);
  const wants = R.shuffle(SINGLES.filter((x) => x.bin === W)).slice(0, 3);
  return R.shuffle([...tw, ...needs, ...wants]).map((x) => ({ ...x, _placed: false, _bin: null }));
}

export default {
  id: 'need-or-want',
  sources: ['quran_25_67'],
  scholar: false,
  story: {
    en: 'Your friend got a part-time job and says, "I need new sneakers, I need a better phone, I need..." Does your friend really need all that? Let us sort it out.',
    bn: 'বন্ধু পার্টটাইম চাকরি পেয়েই বলছে, "নতুন স্নিকার লাগবে, ভালো ফোন লাগবে, আরও লাগবে..." সত্যিই কি এত কিছু দরকার? চলুন, ভাগ করে দেখি।'
  },
  play(root, api) {
    let mode = 'calm', items = null, left = RACE, timer = null, over = false, result = null, gave = false;
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

    const finish = (right, total) => {
      stop(); over = true;
      const sorted = items.filter((x) => x._placed).length;
      result = { right, total, sorted, time: RACE - left };
      game.draw(); clock.draw();
      if (!gave) { gave = true; api.done(); }
    };

    const clock = area(() => {
      if (!items || mode !== 'race' || over) return null;
      return bar({ label: { en: 'Time left', bn: 'বাকি সময়' }, value: L({ en: '{s} s', bn: '{s} সেকেন্ড' }, { s: left }), frac: left / RACE, tone: left > 20 ? 'mint' : left > 10 ? 'amber' : 'coral' });
    });

    const game = area(() => {
      if (!items) {
        return h('div', { class: 'stack' },
          h('p', { class: 'step' }, { en: '1. Choose how you want to play', bn: '১. কীভাবে খেলবেন, বেছে নিন' }),
          pills({ cols: 2, value: mode, options: [
            { value: 'calm', label: { en: 'Calm: no timer', bn: 'ধীরে-সুস্থে: টাইমার নেই' } },
            { value: 'race', label: L({ en: 'Race: {s} seconds', bn: 'দৌড়: {s} সেকেন্ড' }, { s: RACE }) }
          ], onChange: (v) => { mode = v; } }),
          h('button', { type: 'button', class: 'btn primary', onClick: start }, { en: 'Start sorting', bn: 'ভাগ করা শুরু করুন' }));
      }
      if (!over) {
        return h('div', { class: 'stack' },
          h('p', { class: 'step' }, { en: '2. Tap an item, then tap Need or Want', bn: '২. একটা জিনিসে চাপুন, তারপর দরকার বা শখে' }),
          sorter({
            items,
            bins: [{ id: N, label: { en: 'Need', bn: 'দরকার' } }, { id: W, label: { en: 'Want', bn: 'শখ' } }],
            onDone: (right, total) => { readChoices(); finish(right, total); }
          }));
      }
      const { right, total, sorted } = result;
      const missed = items.length - sorted;
      const upgradesAsNeed = TWINS.flat().filter((t) => t.bin === W).map((t) => t.label.en);
      const creep = items.filter((x) => x._bin === N && upgradesAsNeed.includes(x.label.en)).length;
      const twins = TWINS.filter((pair) => items.some((x) => x.label.en === pair[0].label.en));
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Sorted right', bn: 'ঠিক ভাগ হয়েছে' }, value: L({ en: '{r} of {t}', bn: '{t}টির মধ্যে {r}টি' }, { r: right, t: total }), tone: right >= total - 1 ? 'mint' : right >= total / 2 ? 'amber' : 'coral' },
          mode === 'race' ? { label: { en: 'Time used', bn: 'সময় লেগেছে' }, value: L({ en: '{s} s', bn: '{s} সেকেন্ড' }, { s: result.time }), tone: 'sky' } : { label: { en: 'Score', bn: 'স্কোর' }, value: pct(Math.round(right / total * 100)), tone: 'sky' }
        ]),
        missed ? say(false, L({ en: 'Time ran out with {m} left. No problem, speed is not the point. Try calm mode to think each one through.', bn: 'সময় শেষ, {m}টি বাকি রইল। সমস্যা নেই, তাড়াহুড়া আসল কথা নয়। প্রতিটা ভেবে দেখতে ধীরে-সুস্থে মোডে খেলুন।' }, { m: missed })) : null,
        right === total ? say(true, { en: 'All right! You can tell the thing you need from the upgrade you want.', bn: 'সব ঠিক! দরকারি জিনিস আর শখের আপগ্রেড আলাদা করতে পারছেন।' }) : null,
        h('p', { class: 'step' }, { en: 'Same thing, two answers', bn: 'একই জিনিস, দুই রকম উত্তর' }),
        h('div', { class: 'grid2' }, twins.map((pair) => h('div', { class: 'tile stack' },
          h('span', null, h('span', { class: 'chipx ok' }, { en: 'Need', bn: 'দরকার' }), ' ', pair[0].label),
          h('span', null, h('span', { class: 'chipx bad' }, { en: 'Want', bn: 'শখ' }), ' ', pair[1].label),
          h('span', { class: 'muted' }, pair[1].why)))),
        say(null, creep
          ? { en: 'You put an upgrade into Need. That is exactly how lifestyle creep starts: a want slowly starts to feel like a need.', bn: 'একটা আপগ্রেডকে আপনি দরকারে রেখেছেন। লাইফস্টাইল ক্রিপ ঠিক এভাবেই শুরু হয়: শখ ধীরে ধীরে দরকার মনে হতে থাকে।' }
          : { en: 'When income grows, upgrades start to feel like needs. Watch for that. It is called lifestyle creep.', bn: 'আয় বাড়লে আপগ্রেডগুলো দরকার মনে হতে থাকে। এদিকে খেয়াল রাখুন। একে বলে লাইফস্টাইল ক্রিপ।' }),
        h('button', { type: 'button', class: 'btn', onClick: () => { items = null; over = false; result = null; game.draw(); clock.draw(); } }, { en: 'Play a new round', bn: 'নতুন রাউন্ড খেলুন' })
      );
    });

    function start() {
      items = newRound(); over = false; result = null; left = RACE;
      game.draw();
      if (mode === 'race') {
        stop();
        timer = setInterval(() => {
          if (!root.isConnected || over) { stop(); return; }
          left--; clock.draw();
          if (left <= 0) finish(readChoices().right, items.length);
        }, 1000);
      }
      clock.draw();
    }

    // Read what was placed from the sorter on screen: used for the time-out and to spot lifestyle creep.
    function readChoices() {
      let right = 0;
      items.forEach((x) => { x._placed = false; x._bin = null; });
      [...game.querySelectorAll('.bin')].forEach((b, i) => {
        const id = i === 0 ? N : W;
        b.querySelectorAll('.chipx').forEach((c) => {
          const it = items.find((x) => c.textContent.trim() === t(x.label));
          if (it) { it._placed = true; it._bin = id; if (it.bin === id) right++; }
        });
      });
      return { right };
    }
    game.addEventListener('click', () => { if (items && !over) readChoices(); });

    root.append(
      bubble({ en: 'Ask one question of everything: can I live a decent life without it? If yes, it is a want, and wants are fine when you plan for them.', bn: 'প্রতিটা জিনিসকে একটা প্রশ্ন করুন: এটা ছাড়া কি ভালোভাবে চলা যায়? গেলে এটা শখ। আর পরিকল্পনা করে রাখলে শখে দোষ নেই।' }, { en: 'Coach', bn: 'কোচ' }),
      clock, game
    );
  },
  learn: {
    en: '<p>A <b>need</b> is something you cannot live a decent life without: food, a place to stay, health, getting to class, the tools for your study or work. A <b>want</b> makes life nicer, but you would be fine without it. The same thing can be both. A phone is a need. The newest phone is a want. Wants are not bad. The trouble starts when we treat wants as needs and stop planning for them.</p><p>When income goes up, spending often rises with it, and last year\'s treats become this year\'s "needs". This is called <b>lifestyle creep</b>, and it is why many people with good salaries still save nothing. Aim for the <b>middle way</b>: no waste, and no stinginess either. The verse below is about this.</p>',
    bn: '<p><b>দরকার</b> হলো যা ছাড়া মোটামুটি ভালোভাবে বাঁচা যায় না: খাবার, থাকার জায়গা, স্বাস্থ্য, ক্লাসে যাওয়া, পড়াশোনা বা কাজের উপকরণ। <b>শখ</b> জীবনকে আরও সুন্দর করে, কিন্তু না থাকলেও চলে যায়। একই জিনিস দুটোই হতে পারে। ফোন দরকার, কিন্তু সবচেয়ে নতুন ফোনটা শখ। শখ খারাপ কিছু নয়। ঝামেলা শুরু হয় যখন আমরা শখকে দরকার ভাবতে শুরু করি, আর তার জন্য পরিকল্পনা করি না।</p><p>আয় বাড়লে খরচও প্রায়ই সাথে সাথে বাড়ে, আর গত বছরের শখ এ বছর "দরকার" হয়ে যায়। একে বলে <b>লাইফস্টাইল ক্রিপ</b>। এ কারণেই ভালো বেতন পেয়েও অনেকে কিছুই জমাতে পারেন না। লক্ষ্য রাখুন <b>মধ্যপন্থায়</b>: অপচয়ও নয়, কৃপণতাও নয়। নিচের আয়াতটি এ নিয়েই।</p>'
  },
  checks: [
    (R) => {
      const pair = R.pick(TWINS);
      const other = R.shuffle(TWINS.filter((p) => p !== pair)).slice(0, 2).map((p) => p[1]);
      return {
        kind: { en: 'Find the need', bn: 'দরকারিটা খুঁজুন' },
        ask: { en: 'Only one of these is a need. Which one?', bn: 'এগুলোর মধ্যে কেবল একটা দরকার। কোনটা?' },
        options: [{ text: pair[0].label, ok: true }, { text: pair[1].label }, ...other.map((o) => ({ text: o.label }))],
        why: pair[1].why
      };
    },
    (R) => {
      const p = R.person(); const a = R.int(25, 35) * 1000; const b = a + R.int(8, 15) * 1000;
      return {
        kind: { en: 'Name the pattern', bn: 'ধরনটা চিনুন' },
        story: L({ en: '{p}\'s salary went from {a} to {b}. Within three months {p} moved to a bigger room, takes a car to work and eats out more. Savings are still zero.', bn: '{p}-এর বেতন {a} থেকে বেড়ে {b} হলো। তিন মাসের মধ্যে বড় রুমে উঠলেন, অফিসে গাড়িতে যান, বাইরে খাওয়াও বেড়েছে। সঞ্চয় এখনো শূন্য।' }, { p, a: money(a), b: money(b) }),
        ask: { en: 'What is happening here?', bn: 'এখানে আসলে কী ঘটছে?' },
        options: [
          { text: { en: 'Lifestyle creep: spending rose with income', bn: 'লাইফস্টাইল ক্রিপ: আয়ের সাথে খরচও বেড়েছে' }, ok: true },
          { text: { en: 'Normal saving: the raise is being saved', bn: 'স্বাভাবিক সঞ্চয়: বাড়তি টাকা জমছে' } },
          { text: { en: 'An emergency: these costs could not be avoided', bn: 'বিপদ: এসব খরচ এড়ানো যেত না' } },
          { text: L({ en: 'Bad luck: {p} simply earns too little', bn: 'দুর্ভাগ্য: {p}-এর আয়ই খুব কম' }, { p }) }
        ],
        why: { en: 'The raise went into upgrades that now feel like needs. Saving a part of every raise first stops this.', bn: 'বাড়তি বেতন গেছে আপগ্রেডে, যেগুলো এখন দরকার মনে হয়। প্রতিবার বেতন বাড়লে আগে একটা অংশ জমালে এটা ঠেকানো যায়।' }
      };
    },
    (R) => {
      const p = R.person(); const job = R.pick([
        { en: 'delivers parcels for a living', bn: 'পার্সেল ডেলিভারি করে আয় করেন' },
        { en: 'runs a tutoring route across town', bn: 'শহরের নানা জায়গায় টিউশন করেন' }]);
      return {
        kind: { en: 'It depends', bn: 'পরিস্থিতির ওপর নির্ভর করে' },
        story: { en: 'A motorbike can be a need for one person and a want for another.', bn: 'মোটরবাইক কারো জন্য দরকার, কারো জন্য শখ।' },
        ask: { en: 'In which case is it most clearly a need?', bn: 'কোন ক্ষেত্রে এটা সবচেয়ে স্পষ্টভাবে দরকার?' },
        options: [
          { text: L({ en: '{p} {j}, and the bike is how the work gets done', bn: '{p} {j}, আর বাইক দিয়েই কাজটা হয়' }, { p, j: job }), ok: true },
          { text: { en: 'Most friends in the group already have one', bn: 'গ্রুপের বেশিরভাগ বন্ধুর একটা করে আছে' } },
          { text: { en: 'It would look good in photos on campus', bn: 'ক্যাম্পাসে ছবিতে দারুণ দেখাবে' } },
          { text: { en: 'For long rides with friends on weekends', bn: 'ছুটির দিনে বন্ধুদের সাথে লম্বা ঘোরাঘুরির জন্য' } }
        ],
        why: { en: 'A thing becomes a need when you cannot live or earn without it. What others have does not make it one.', bn: 'যা ছাড়া চলা বা আয় করা যায় না, সেটাই দরকার। অন্যদের আছে বলে কিছু দরকার হয়ে যায় না।' }
      };
    },
    (R) => {
      const p = R.person(); const r = R.int(4, 8) * 1000; const a = R.int(10, 20) * 100, b = R.int(10, 20) * 100, c = R.int(5, 15) * 100;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{p} got a raise of {r} a month. Then came a better room (+{a}), rides to work (+{b}) and more eating out (+{c}).', bn: '{p}-এর বেতন মাসে {r} বাড়ল। তারপর এল ভালো রুম (+{a}), অফিসে গাড়িতে যাওয়া (+{b}) আর বেশি বাইরে খাওয়া (+{c})।' }, { p, r: money(r), a: money(a), b: money(b), c: money(c) }),
        ask: { en: 'How much of the raise is left each month to save, in taka?', bn: 'বাড়তি বেতনের কত টাকা প্রতি মাসে জমানোর জন্য বাকি থাকে?' },
        answer: r - a - b - c, tolerance: 1,
        why: L({ en: '{r} − {s} = {x}. Upgrades eat a raise fast. Saving first, then upgrading, keeps it working for you.', bn: '{r} − {s} = {x}। আপগ্রেড খুব দ্রুত বাড়তি বেতন খেয়ে ফেলে। আগে জমিয়ে তারপর আপগ্রেড করলে টাকাটা আপনার কাজে লাগে।' }, { r: money(r), s: money(a + b + c), x: money(r - a - b - c) })
      };
    },
    (R) => {
      const p = R.person(); const price = R.int(15, 35) * 100;
      return {
        kind: { en: 'Which is wiser?', bn: 'কোনটা বেশি বুদ্ধিমানের?' },
        story: L({ en: '{p} sees a hoodie for {x}, "Flash sale, ends in 1 hour!" {p} has not planned for it this month.', bn: '{p} একটা হুডি দেখলেন {x}-এ, "ফ্ল্যাশ সেল, ১ ঘণ্টায় শেষ!" এ মাসে এটার কথা ভাবা ছিল না।' }, { p, x: money(price) }),
        ask: { en: 'What is the better move?', bn: 'কোন সিদ্ধান্তটা ভালো?' },
        options: [
          { text: { en: 'Wait a day, and buy only if it fits the wants part of the budget', bn: 'একদিন অপেক্ষা, বাজেটের শখের ভাগে জায়গা থাকলে তবেই কেনা' }, ok: true },
          { text: { en: 'Buy now, before the sale ends', bn: 'সেল শেষ হওয়ার আগে এখনই কেনা' } },
          { text: { en: 'Buy two, since the price is so low', bn: 'দাম এত কম, তাই দুটো কেনা' } },
          { text: { en: 'Borrow from a friend to grab it now', bn: 'বন্ধুর কাছ থেকে ধার করে এখনই কেনা' } }
        ],
        why: { en: 'A countdown is made to rush you. A short pause turns a sudden want into a real choice.', bn: 'কাউন্টডাউন বানানোই হয় তাড়া দেওয়ার জন্য। একটু থামলে হঠাৎ জাগা শখ সত্যিকারের সিদ্ধান্তে বদলায়।' }
      };
    },
    (R) => {
      const p = R.person(); const s = R.pick(SINGLES.filter((x) => x.bin === W)); const n = R.pick(SINGLES.filter((x) => x.bin === N));
      return {
        kind: { en: 'Spot the mix-up', bn: 'গোলমালটা ধরুন' },
        story: L({ en: '{p} made a list of needs for the month.', bn: '{p} মাসের দরকারি জিনিসের একটা তালিকা করলেন।' }, { p }),
        ask: { en: 'Which line is really a want?', bn: 'কোন লাইনটা আসলে শখ?' },
        options: [
          { text: s.label, ok: true },
          { text: n.label },
          { text: { en: 'Rice, lentils and vegetables', bn: 'চাল, ডাল আর সবজি' } },
          { text: { en: 'Bus fare to the exam hall', bn: 'পরীক্ষার হলে যাওয়ার বাসভাড়া' } }
        ],
        why: s.why
      };
    }
  ]
};
