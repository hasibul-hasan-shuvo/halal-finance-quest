import { h, area, range, bar, stats, say, bubble } from '../core/ui.js';
import { L, money, pct, R } from '../core/lib.js';

const CATS = {
  needs: { label: { en: 'Needs', bn: 'দরকার' }, of: { en: 'your needs line', bn: 'দরকারের ভাগ' }, tone: 'sky' },
  saving: { label: { en: 'Saving', bn: 'সঞ্চয়' }, of: { en: 'your saving', bn: 'সঞ্চয়' }, tone: 'mint' },
  giving: { label: { en: 'Giving', bn: 'দান' }, of: { en: 'your giving line', bn: 'দানের ভাগ' }, tone: 'violet' },
  wants: { label: { en: 'Wants', bn: 'শখ' }, of: { en: 'your wants line', bn: 'শখের ভাগ' }, tone: 'amber' }
};
const GUIDE = { needs: 50, saving: 20, giving: 5 }; // wants get the rest, 25%

const NEEDS = [
  { text: { en: 'Printing and binding for an assignment', bn: 'অ্যাসাইনমেন্টের প্রিন্ট আর বাঁধাই' }, a: [200, 400] },
  { text: { en: 'A fever: doctor and medicine', bn: 'জ্বর হলো: ডাক্তার আর ওষুধ' }, a: [500, 900] },
  { text: { en: 'The mess bill went up this month', bn: 'এ মাসে মেসের বিল বেড়ে গেল' }, a: [200, 400] },
  { text: { en: 'A rainy week: rickshaws instead of walking', bn: 'বৃষ্টির সপ্তাহ: হাঁটার বদলে রিকশা' }, a: [200, 350] },
  { text: { en: 'Your phone charger stopped working', bn: 'ফোনের চার্জার নষ্ট হয়ে গেল' }, a: [400, 600] },
  { text: { en: 'A lab fee is due', bn: 'ল্যাব ফি দিতে হবে' }, a: [300, 500] }
];
const WANTS = [
  { text: { en: 'A friend\'s birthday treat', bn: 'বন্ধুর জন্মদিনের ট্রিট' }, a: [400, 600] },
  { text: { en: 'Weekend kacchi with friends', bn: 'ছুটির দিনে বন্ধুদের সাথে কাচ্চি' }, a: [300, 450] },
  { text: { en: 'Headphones on a flash sale', bn: 'ফ্ল্যাশ সেলে হেডফোন' }, a: [800, 1200] },
  { text: { en: 'A season pass in your game', bn: 'গেমের সিজন পাস' }, a: [300, 500] },
  { text: { en: 'A movie with your cousins', bn: 'কাজিনদের সাথে সিনেমা' }, a: [350, 500] }
];
const GIVES = [
  { text: { en: 'A classmate\'s father is in hospital, and the class is collecting money', bn: 'এক সহপাঠীর বাবা হাসপাতালে, ক্লাস থেকে টাকা তোলা হচ্ছে' }, a: [200, 500] },
  { text: { en: 'A neighbour\'s child needs school books', bn: 'প্রতিবেশীর বাচ্চার স্কুলের বই লাগবে' }, a: [250, 400] },
  { text: { en: 'The local mosque is raising money for repairs', bn: 'এলাকার মসজিদ মেরামতের জন্য টাকা তোলা হচ্ছে' }, a: [200, 400] }
];
// The same month on a salary, for the job holder road.
const W_NEEDS = [
  { text: { en: 'A fever: doctor, tests and medicine', bn: 'জ্বর হলো: ডাক্তার, পরীক্ষা আর ওষুধ' }, a: [1500, 3000] },
  { text: { en: 'The electricity and gas bills came in higher', bn: 'বিদ্যুৎ আর গ্যাসের বিল বেশি এল' }, a: [800, 1500] },
  { text: { en: 'Your father needs his monthly medicine early', bn: 'বাবার মাসের ওষুধ আগেভাগেই লাগবে' }, a: [1500, 2500] },
  { text: { en: 'A week of hartal: CNG instead of the bus', bn: 'এক সপ্তাহ হরতাল: বাসের বদলে সিএনজি' }, a: [800, 1500] },
  { text: { en: 'Your work laptop charger died', bn: 'কাজের ল্যাপটপের চার্জার নষ্ট হয়ে গেল' }, a: [1500, 2500] },
  { text: { en: 'The flat\'s water pump needs a repair, your share', bn: 'ফ্ল্যাটের পানির পাম্প সারানো, আপনার ভাগ' }, a: [700, 1200] }
];
const W_WANTS = [
  { text: { en: 'Team dinner at a new restaurant', bn: 'নতুন রেস্টুরেন্টে টিমের ডিনার' }, a: [1200, 2000] },
  { text: { en: 'A smartwatch on a flash sale', bn: 'ফ্ল্যাশ সেলে স্মার্টওয়াচ' }, a: [3000, 5000] },
  { text: { en: 'A weekend trip with friends', bn: 'বন্ধুদের সাথে ছুটির দিনের ভ্রমণ' }, a: [2500, 4000] },
  { text: { en: 'New shoes, though the old pair still works', bn: 'নতুন জুতা, যদিও পুরোনোটা এখনো চলে' }, a: [1800, 3000] },
  { text: { en: 'A cinema night with your cousins', bn: 'কাজিনদের সাথে সিনেমার রাত' }, a: [900, 1500] }
];
const W_GIVES = [
  { text: { en: 'A colleague\'s family has a medical emergency, and the team is collecting', bn: 'এক সহকর্মীর পরিবারে চিকিৎসার জরুরি অবস্থা, টিম থেকে টাকা তোলা হচ্ছে' }, a: [1000, 2000] },
  { text: { en: 'A neighbour\'s child needs school books', bn: 'প্রতিবেশীর বাচ্চার স্কুলের বই লাগবে' }, a: [700, 1200] },
  { text: { en: 'The local mosque is raising money for repairs', bn: 'এলাকার মসজিদ মেরামতের জন্য টাকা তোলা হচ্ছে' }, a: [800, 1500] }
];
let WORK = false;
const round50 = (x) => Math.round(x / 50) * 50;

function newEvents() {
  const ev = [
    ...R.shuffle(WORK ? W_NEEDS : NEEDS).slice(0, 3).map((e) => ({ kind: 'need', ...e, amt: R.int(e.a[0], e.a[1], 50) })),
    ...R.shuffle(WORK ? W_WANTS : WANTS).slice(0, 2).map((e) => ({ kind: 'want', ...e, amt: R.int(e.a[0], e.a[1], 50) })),
    ...R.shuffle(WORK ? W_GIVES : GIVES).slice(0, 1).map((e) => ({ kind: 'give', ...e, amt: R.int(e.a[0], e.a[1], 50) }))
  ];
  if (R.chance(0.6)) ev.push(WORK
    ? { kind: 'bonus', text: { en: 'Your office pays a small bonus for a project finished early', bn: 'আগেভাগে প্রজেক্ট শেষ করায় অফিস ছোট একটা বোনাস দিল' }, amt: R.int(2000, 4000, 500) }
    : { kind: 'bonus', text: { en: 'Your tuition student\'s family gives you a gift for the good exam results', bn: 'পরীক্ষার ভালো ফলে টিউশনের ছাত্রের পরিবার কিছু টাকা উপহার দিল' }, amt: R.int(500, 1000, 100) });
  return R.shuffle(ev);
}

export default {
  id: 'budget',
  sources: ['quran_17_29', 'quran_25_67'],
  scholar: false,
  story: (profile) => profile === 'worker' ? {
    en: 'Your salary just landed in your account. Last month it was gone by the 20th. This time you will give every taka a job before the month starts.',
    bn: 'বেতন এইমাত্র অ্যাকাউন্টে এল। গত মাসে ২০ তারিখেই শেষ হয়ে গিয়েছিল। এবার মাস শুরুর আগেই প্রতিটা টাকার একটা কাজ ঠিক করে দেবেন।'
  } : {
    en: 'Your monthly allowance just landed in your mobile wallet. Last month it was gone by the 20th. This time you will give every taka a job before the month starts.',
    bn: 'মাসের হাতখরচ এইমাত্র মোবাইল ওয়ালেটে এল। গত মাসে ২০ তারিখেই শেষ হয়ে গিয়েছিল। এবার মাস শুরুর আগেই প্রতিটা টাকার একটা কাজ ঠিক করে দেবেন।'
  },
  play(root, api) {
    let A, fixed, plan, pots, events, step, log, borrowed, givenTotal, gave = false, playing = false, end = null;
    WORK = api && api.profile === 'worker';
    const reset = () => {
      A = WORK ? R.int(25, 45) * 1000 : R.int(8000, 12000, 500);
      fixed = round50(A * R.int(42, 48) / 100);
      plan = { needs: 40, saving: 10, giving: 0 };
      playing = false; end = null;
    };
    reset();
    const wants = () => 100 - plan.needs - plan.saving - plan.giving;
    const tk = (p) => round50(A * p / 100);

    const intro = area(() => h('div', { class: 'stack' },
      stats([
        { label: WORK ? { en: 'Salary this month', bn: 'এ মাসের বেতন' } : { en: 'Allowance this month', bn: 'এ মাসের হাতখরচ' }, value: money(A), tone: 'sky' },
        { label: WORK ? { en: 'Fixed costs: rent, bazar, bills, transport', bn: 'নির্দিষ্ট খরচ: ভাড়া, বাজার, বিল, যাতায়াত' } : { en: 'Fixed costs: mess, rent share, transport', bn: 'নির্দিষ্ট খরচ: মেস, ভাড়ার ভাগ, যাতায়াত' }, value: money(fixed), tone: 'violet' }
      ])));

    const controls = area(() => {
      if (playing || end) return null;
      const mk = (k, min, max) => range({ label: CATS[k].label, min, max, step: 5, value: plan[k],
        fmt: (v) => L({ en: '{p} = {a}', bn: '{p} = {a}' }, { p: pct(v), a: money(tk(v)) }),
        onInput: (v) => { plan[k] = v; summary.draw(); } });
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, { en: '1. Give every taka a job', bn: '১. প্রতিটা টাকার কাজ ঠিক করুন' }),
        mk('needs', 30, 80), mk('saving', 0, 40), mk('giving', 0, 20),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn', onClick: () => { Object.assign(plan, GUIDE); controls.draw(); summary.draw(); } }, { en: 'Try the starter guide', bn: 'শুরুর গাইডটা দেখুন' }),
          h('span', { class: 'muted' }, { en: '50% needs, 20% saving, 5% giving, 25% wants. A starting point, not a rule.', bn: '৫০% দরকার, ২০% সঞ্চয়, ৫% দান, ২৫% শখ। শুরুর একটা ধারণা, বাঁধা নিয়ম নয়।' })));
    });

    const summary = area(() => {
      if (playing || end) return null;
      const w = wants(), over = w < 0;
      const tips = [];
      if (over) tips.push(say(false, L({ en: 'You planned {p} more than you have. Lower a slider.', bn: 'যা আছে তার চেয়ে {p} বেশি ভাগ করেছেন। কোনো একটা স্লাইডার কমান।' }, { p: pct(-w) })));
      if (tk(plan.needs) < fixed) tips.push(say(false, L({ en: 'Your needs line ({n}) is below your fixed costs ({f}). Something will have to give.', bn: 'দরকারের ভাগ ({n}) নির্দিষ্ট খরচের ({f}) চেয়ে কম। কোথাও না কোথাও টান পড়বেই।' }, { n: money(tk(plan.needs)), f: money(fixed) })));
      if (plan.saving === 0) tips.push(say(null, { en: 'No saving line yet. Saving "whatever is left" usually means saving nothing.', bn: 'সঞ্চয়ের ভাগ এখনো শূন্য। "যা বাঁচবে তা জমাব" মানে সাধারণত কিছুই না জমানো।' }));
      if (plan.giving === 0) tips.push(say(null, { en: 'No giving line yet. Even a small fixed share makes giving a habit.', bn: 'দানের ভাগ এখনো শূন্য। ছোট একটা নির্দিষ্ট ভাগ রাখলেও দান অভ্যাসে পরিণত হয়।' }));
      return h('div', { class: 'stack' },
        ['needs', 'saving', 'giving'].map((k) => bar({ label: CATS[k].label, value: money(tk(plan[k])), frac: plan[k] / 100, tone: CATS[k].tone })),
        bar({ label: CATS.wants.label, value: over ? money(0) : money(A - tk(plan.needs) - tk(plan.saving) - tk(plan.giving)), frac: Math.max(0, w) / 100, tone: 'amber' }),
        tips,
        h('button', { type: 'button', class: 'btn primary', disabled: over, onClick: startMonth }, { en: '2. Play the month', bn: '২. মাসটা চালান' }));
    });

    function startMonth() {
      pots = { needs: tk(plan.needs), saving: tk(plan.saving), giving: tk(plan.giving) };
      pots.wants = A - pots.needs - pots.saving - pots.giving;
      pots.start = { ...pots };
      borrowed = 0; givenTotal = 0; step = 0; log = [];
      events = [{ kind: 'fixed', text: WORK ? { en: 'Rent, bazar, bills and transport are paid', bn: 'ভাড়া, বাজার, বিল আর যাতায়াতের টাকা দেওয়া হলো' } : { en: 'Mess, rent share and transport are paid', bn: 'মেস, ভাড়ার ভাগ আর যাতায়াতের টাকা দেওয়া হলো' }, amt: fixed }, ...newEvents()];
      playing = true; end = null;
      controls.draw(); summary.draw(); month.draw();
    }

    // Pay from a pot. If it runs dry, take from wants, then saving, then borrow.
    function pay(cat, amt) {
      let need = amt; const from = [];
      for (const k of [...new Set([cat, 'wants', 'saving'])]) {
        if (need <= 0) break;
        const take = Math.min(pots[k], need);
        if (take > 0) { pots[k] -= take; need -= take; from.push({ k, take }); }
      }
      if (need > 0) { borrowed += need; from.push({ k: 'borrow', take: need }); }
      return from;
    }
    const fromText = (from, cat) => {
      const extra = from.filter((f) => f.k !== cat);
      if (!extra.length) return null;
      return extra.map((f) => f.k === 'borrow'
        ? L({ en: 'borrowed {a}', bn: '{a} ধার করতে হলো' }, { a: money(f.take) })
        : L({ en: '{a} came out of {c}', bn: '{c} থেকে গেল {a}' }, { a: money(f.take), c: CATS[f.k].of }));
    };

    function act(choice) {
      const e = events[step]; let line;
      if (e.kind === 'fixed' || e.kind === 'need') {
        const f = pay('needs', e.amt); const x = fromText(f, 'needs');
        line = { ok: !x, text: e.text, amt: e.amt, note: x };
      } else if (e.kind === 'want') {
        if (choice === 'yes') { const f = pay('wants', e.amt); const x = fromText(f, 'wants'); line = { ok: !x, text: e.text, amt: e.amt, note: x }; }
        else line = { ok: true, text: e.text, amt: 0, note: [{ en: 'skipped', bn: 'বাদ দিলেন' }] };
      } else if (e.kind === 'give') {
        if (choice === 'yes') { givenTotal += e.amt; const f = pay('giving', e.amt); const x = fromText(f, 'giving'); line = { ok: !x, text: e.text, amt: e.amt, note: x }; }
        else line = { ok: null, text: e.text, amt: 0, note: [{ en: 'not this time', bn: 'এবার নয়' }] };
      } else {
        if (choice === 'yes') pots.saving += e.amt; else pots.wants += e.amt;
        line = { ok: choice === 'yes', text: e.text, amt: e.amt, note: [choice === 'yes' ? { en: 'added to saving', bn: 'সঞ্চয়ে গেল' } : { en: 'added to wants', bn: 'শখের ভাগে গেল' }] };
      }
      log.push(line); step++;
      if (step >= events.length) finishMonth();
      month.draw();
    }

    function finishMonth() {
      const gaveLeft = pots.giving; pots.giving = 0; givenTotal += gaveLeft;
      const extra = pots.needs + pots.wants; // unspent spending money goes to saving
      const kept = pots.saving + extra;
      const kind = borrowed > 0 ? 'borrowed' : kept < 100 ? 'broke' : 'left';
      end = { kind, kept, gaveLeft, extra, plannedSave: pots.start.saving };
      playing = false;
      controls.draw(); summary.draw();
      if (!gave) { gave = true; api.done(); }
    }

    const potBars = () => ['needs', 'wants', 'saving', 'giving'].map((k) => bar({ label: CATS[k].label, value: money(pots[k]), frac: pots.start[k] ? pots[k] / pots.start[k] : 0, tone: CATS[k].tone }));
    const logView = () => log.slice(-4).map((l) => say(l.ok, h('span', null, l.text, l.amt ? [' (', money(l.amt), ')'] : null, l.note ? [': ', l.note.map((n, i) => [i ? ', ' : '', n])] : null)));

    const month = area(() => {
      if (!playing && !end) return null;
      if (playing) {
        const e = events[step];
        const btns = e.kind === 'want'
          ? [['yes', { en: 'Buy it', bn: 'কিনব' }], ['no', { en: 'Skip it', bn: 'বাদ দেব' }]]
          : e.kind === 'give'
            ? [['yes', { en: 'Give', bn: 'দেব' }], ['no', { en: 'Not this time', bn: 'এবার নয়' }]]
            : e.kind === 'bonus'
              ? [['yes', { en: 'Add to saving', bn: 'সঞ্চয়ে রাখব' }], ['no', { en: 'Spend on wants', bn: 'শখে খরচ করব' }]]
              : [['ok', { en: 'Pay it', bn: 'দিয়ে দিন' }]];
        const tag = { fixed: { en: 'Need', bn: 'দরকার' }, need: { en: 'Surprise need', bn: 'হঠাৎ দরকার' }, want: { en: 'Temptation', bn: 'প্রলোভন' }, give: { en: 'A chance to give', bn: 'দানের সুযোগ' }, bonus: { en: 'Extra money', bn: 'বাড়তি টাকা' } }[e.kind];
        return h('div', { class: 'stack' },
          h('p', { class: 'step' }, L({ en: 'Week by week: event {i} of {n}', bn: 'সপ্তাহে সপ্তাহে: {n}টির মধ্যে {i} নম্বর ঘটনা' }, { i: step + 1, n: events.length })),
          h('div', { class: 'tile stack' }, h('span', { class: 'chipx ' + (e.kind === 'bonus' ? 'ok' : 'bad') }, tag), h('b', null, e.text), h('p', { class: 'big' }, money(e.amt))),
          h('div', { class: 'row' }, btns.map(([v, lab]) => h('button', { type: 'button', class: 'btn' + (btns.length === 1 ? ' primary' : ''), onClick: () => act(v) }, lab))),
          potBars(), logView(),
          borrowed ? say(false, L({ en: 'Borrowed so far: {b}', bn: 'এখন পর্যন্ত ধার: {b}' }, { b: money(borrowed) })) : null);
      }
      const { kind, kept, gaveLeft, plannedSave } = end;
      const head = {
        left: { ok: true, t: { en: 'Month done, money left', bn: 'মাস শেষ, হাতে টাকা আছে' } },
        broke: { ok: false, t: { en: 'Month done, but you are broke', bn: 'মাস শেষ, কিন্তু হাত একদম খালি' } },
        borrowed: { ok: false, t: { en: 'Month done, but you had to borrow', bn: 'মাস শেষ, কিন্তু ধার করতে হলো' } }
      }[kind];
      return h('div', { class: 'stack' },
        h('p', { class: 'big ' + (head.ok ? 'ok' : 'bad') }, head.t),
        stats([
          { label: { en: 'Saved this month', bn: 'এ মাসে জমল' }, value: money(kept), tone: kept >= plannedSave && kept > 0 ? 'mint' : 'amber' },
          { label: { en: 'Borrowed', bn: 'ধার' }, value: money(borrowed), tone: borrowed ? 'coral' : 'mint' },
          { label: { en: 'Given', bn: 'দান' }, value: money(givenTotal), tone: 'violet' }
        ]),
        logView(),
        kind === 'borrowed' ? say(false, { en: 'The plan was too thin somewhere. Usually it is the needs line. Set it to at least your fixed costs, with a little room for surprises.', bn: 'পরিকল্পনার কোথাও টান ছিল। সাধারণত দরকারের ভাগেই। এটাকে অন্তত নির্দিষ্ট খরচের সমান রাখুন, সাথে হঠাৎ খরচের জন্য একটু জায়গা।' }) : null,
        kind === 'broke' ? say(false, { en: 'You did not borrow, but nothing is left, not even savings. One more surprise and you would be in debt.', bn: 'ধার করতে হয়নি, কিন্তু কিছুই বাকি নেই, সঞ্চয়ও না। আর একটা হঠাৎ খরচ এলেই দেনায় পড়তেন।' }) : null,
        kind === 'left' && kept >= plannedSave ? say(true, { en: 'You paid yourself first and the plan held. That is a budget doing its job.', bn: 'আগে নিজের সঞ্চয় সরিয়েছেন, আর পরিকল্পনাও টিকেছে। বাজেট ঠিক এভাবেই কাজ করে।' }) : null,
        kind === 'left' && kept < plannedSave ? say(null, L({ en: 'You planned to save {p} but kept {k}. Surprises ate into it. A slightly bigger needs line next time protects your saving.', bn: 'জমানোর কথা ছিল {p}, থাকল {k}। হঠাৎ খরচে কিছুটা গেছে। পরের বার দরকারের ভাগ একটু বাড়ালে সঞ্চয় নিরাপদ থাকবে।' }, { p: money(plannedSave), k: money(kept) })) : null,
        gaveLeft > 0 ? say(true, L({ en: 'The {g} still in your giving line went to a family in need at the end of the month. Because you set it aside first, giving did not hurt.', bn: 'দানের ভাগে বাকি থাকা {g} মাস শেষে একটা অভাবী পরিবারকে দিলেন। আগেই আলাদা করে রেখেছিলেন বলে দিতে গায়ে লাগল না।' }, { g: money(gaveLeft) })) : null,
        h('button', { type: 'button', class: 'btn', onClick: () => { reset(); intro.draw(); controls.draw(); summary.draw(); month.draw(); } }, { en: 'Plan a new month', bn: 'নতুন মাসের পরিকল্পনা' }));
    });

    root.append(
      bubble({ en: 'A budget is not a cage. It is you telling your money where to go, instead of wondering where it went.', bn: 'বাজেট খাঁচা নয়। টাকা কোথায় গেল ভেবে অবাক হওয়ার বদলে, আপনিই টাকাকে বলে দিচ্ছেন কোথায় যাবে।' }, { en: 'Coach', bn: 'কোচ' }),
      intro, controls, summary, month
    );
  },
  learn: {
    en: '<p>A <b>budget</b> is a plan for your money made before the month starts, not a record of what went wrong after. Split it into needs, saving, giving and wants. The key habit is to <b>pay yourself first</b>: move your saving out the day the money comes in, then live on the rest. If you wait to save "what is left", there is rarely anything left.</p><p>Put <b>giving as a line item</b> too, even a small one. Then a chance to help someone is a joy, not a shock to your month. A common starting guide is about half for needs, a fifth for saving and the rest for wants, with a small share carved out for giving. Adjust it to your life. Aim for balance: not tight-fisted, not wasteful. The verses below are about this balance. This is education, not personal financial advice.</p>',
    bn: '<p><b>বাজেট</b> হলো মাস শুরুর আগে করা টাকার পরিকল্পনা, মাস শেষে কী ভুল হলো তার হিসাব নয়। টাকাকে ভাগ করুন দরকার, সঞ্চয়, দান আর শখে। সবচেয়ে জরুরি অভ্যাস হলো <b>আগে নিজের সঞ্চয়</b> (পে ইয়োরসেল্ফ ফার্স্ট): টাকা হাতে আসার দিনই সঞ্চয়ের অংশ আলাদা করুন, তারপর বাকিটা দিয়ে চলুন। "যা বাঁচবে তা জমাব" ভাবলে প্রায় কখনোই কিছু বাঁচে না।</p><p><b>দানকেও বাজেটের একটা ভাগ</b> হিসেবে রাখুন, ছোট হলেও। তাহলে কাউকে সাহায্যের সুযোগ এলে সেটা আনন্দ হয়, মাসের ওপর চাপ নয়। শুরুর একটা প্রচলিত ধারণা হলো মোটামুটি অর্ধেক দরকারে, পাঁচ ভাগের এক ভাগ সঞ্চয়ে, বাকিটা শখে, আর তার মধ্য থেকে ছোট একটা অংশ দানে। নিজের জীবন অনুযায়ী বদলে নিন। লক্ষ্য হলো ভারসাম্য: হাত গুটিয়েও নয়, অপচয় করেও নয়। নিচের আয়াতগুলো এই ভারসাম্য নিয়েই। এটি শিক্ষামূলক, ব্যক্তিগত আর্থিক পরামর্শ নয়।</p>'
  },
  checks: [
    (R) => {
      const p = R.person(); const a = R.int(8, 15) * 1000; const s = R.pick([10, 15, 20]); const g = R.pick([2, 5]);
      const left = a - a * s / 100 - a * g / 100;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Pay yourself first', bn: 'আগে নিজের সঞ্চয়' },
        story: L({ en: '{p} gets {a} this month. On day one, {p} moves {s} to saving and {g} to giving.', bn: '{p} এ মাসে পেলেন {a}। প্রথম দিনেই {s} সঞ্চয়ে আর {g} দানের জন্য সরিয়ে রাখলেন।' }, { p, a: money(a), s: pct(s), g: pct(g) }),
        ask: { en: 'How much is left for needs and wants, in taka?', bn: 'দরকার আর শখের জন্য কত টাকা বাকি থাকল?' },
        answer: left, tolerance: 1,
        why: L({ en: '{a} minus {s} and {g} leaves {l}. That is the real spending money for the month.', bn: '{a} থেকে {s} আর {g} বাদ দিলে থাকে {l}। এটাই মাসের আসল খরচের টাকা।' }, { a: money(a), s: pct(s), g: pct(g), l: money(left) })
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{p} writes a budget plan for the month.', bn: '{p} মাসের একটা বাজেট পরিকল্পনা লিখলেন।' }, { p }),
        ask: { en: 'Which line is the weak spot?', bn: 'কোন লাইনটা দুর্বল?' },
        options: [
          { text: { en: 'Saving: whatever is left at the end of the month', bn: 'সঞ্চয়: মাস শেষে যা বাঁচবে' }, ok: true },
          { text: { en: 'Needs: mess, rent share and transport first', bn: 'দরকার: আগে মেস, ভাড়ার ভাগ আর যাতায়াত' } },
          { text: { en: 'Giving: a small fixed amount set aside on day one', bn: 'দান: প্রথম দিনেই ছোট একটা নির্দিষ্ট অঙ্ক আলাদা' } },
          { text: { en: 'Wants: a fixed amount for eating out and fun', bn: 'শখ: বাইরে খাওয়া আর আনন্দের জন্য নির্দিষ্ট অঙ্ক' } }
        ],
        why: { en: 'Saving what is left usually means saving nothing. Pay yourself first, on the day the money comes in.', bn: 'যা বাঁচবে তা জমানো মানে সাধারণত কিছুই না জমানো। টাকা আসার দিনই আগে নিজের সঞ্চয় সরান।' }
      };
    },
    (R) => {
      const p = R.person(); const a = R.int(9, 12) * 1000; const f = round50(a * R.int(45, 50) / 100); const n = round50(a * 0.35);
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{p}\'s fixed costs are {f} a month, but {p} set the needs line at only {n} to make room for more wants.', bn: '{p}-এর মাসের নির্দিষ্ট খরচ {f}, কিন্তু শখে বেশি রাখতে দরকারের ভাগ রেখেছেন মাত্র {n}।' }, { p, f: money(f), n: money(n) }),
        ask: { en: 'What is most likely to happen this month?', bn: 'এ মাসে সবচেয়ে সম্ভাব্য কী ঘটবে?' },
        options: [
          { text: { en: 'The needs run short, so the money comes from saving or a loan', bn: 'দরকারের টাকায় টান পড়বে, তাই সঞ্চয় ভাঙতে হবে বা ধার করতে হবে' }, ok: true },
          { text: { en: 'Nothing, because the costs will shrink to fit the plan', bn: 'কিছুই না, খরচ নিজে থেকেই পরিকল্পনামতো কমে যাবে' } },
          { text: { en: 'The extra wants will pay for themselves', bn: 'বাড়তি শখের খরচ নিজেই নিজেকে পুষিয়ে নেবে' } },
          { text: { en: 'The saving line will grow faster', bn: 'সঞ্চয় আরও দ্রুত বাড়বে' } }
        ],
        why: { en: 'A plan has to start from real costs. If the needs line is too small, the gap eats your saving or turns into debt.', bn: 'পরিকল্পনা শুরু করতে হয় আসল খরচ থেকে। দরকারের ভাগ কম হলে ঘাটতিটা সঞ্চয় খেয়ে ফেলে, নয়তো দেনা হয়ে যায়।' }
      };
    },
    (R) => {
      const p = R.person(); const x = R.int(3, 8) * 100;
      return {
        kind: { en: 'Which is better?', bn: 'কোনটা ভালো?' },
        story: L({ en: 'Halfway through the month, {p} has already spent {x} more than the wants line.', bn: 'মাসের অর্ধেক যেতেই {p} শখের ভাগের চেয়ে {x} বেশি খরচ করে ফেলেছেন।' }, { p, x: money(x) }),
        ask: L({ en: 'What should {p} do?', bn: '{p}-এর কী করা উচিত?' }, { p }),
        options: [
          { text: { en: 'Cut back on wants for the rest of the month to cover it', bn: 'মাসের বাকি দিনগুলোতে শখ কমিয়ে ঘাটতি পুষিয়ে নেওয়া' }, ok: true },
          { text: { en: 'Take it from the emergency fund, it is only a little', bn: 'জরুরি তহবিল থেকে নেওয়া, অল্পই তো' } },
          { text: { en: 'Give up on budgeting, it clearly does not work', bn: 'বাজেট করা ছেড়ে দেওয়া, এটা তো কাজই করে না' } },
          { text: { en: 'Pay for the rest of the month with a credit card', bn: 'মাসের বাকিটা ক্রেডিট কার্ডে চালানো' } }
        ],
        why: { en: 'Going over once is normal. Fix it inside the same line, and keep the emergency fund for real emergencies. A credit card would add interest.', bn: 'একবার বেশি হয়ে যাওয়া স্বাভাবিক। ওই ভাগের মধ্যেই সামলে নিন, আর জরুরি তহবিল রাখুন সত্যিকারের বিপদের জন্য। ক্রেডিট কার্ডে গেলে সুদ যোগ হতো।' }
      };
    },
    (R) => {
      const p = R.person();
      return {
        kind: { en: 'Giving as a line item', bn: 'বাজেটে দানের ভাগ' },
        story: L({ en: '{p} wants to give regularly, but only gives "when there is money left". Most months, there is none.', bn: '{p} নিয়মিত দান করতে চান, কিন্তু দেন শুধু "টাকা বাঁচলে"। বেশিরভাগ মাসেই কিছু বাঁচে না।' }, { p }),
        ask: { en: 'What would help most?', bn: 'কোনটা সবচেয়ে কাজে দেবে?' },
        options: [
          { text: { en: 'Set a small fixed share aside for giving on the day money comes in', bn: 'টাকা আসার দিনই দানের জন্য ছোট একটা নির্দিষ্ট ভাগ আলাদা করা' }, ok: true },
          { text: { en: 'Wait until a big salary, then give a lot at once', bn: 'বড় বেতনের অপেক্ষা, তারপর একবারে অনেক দেওয়া' } },
          { text: { en: 'Give only at Eid and forget it the rest of the year', bn: 'শুধু ঈদে দেওয়া, বছরের বাকি সময় ভুলে থাকা' } },
          { text: { en: 'Skip giving until all wants are covered', bn: 'সব শখ মেটার পর তবেই দান' } }
        ],
        why: { en: 'What gets planned gets done. A small, regular share turns giving into a habit, whatever your income.', bn: 'যা পরিকল্পনায় থাকে, তা-ই করা হয়। ছোট কিন্তু নিয়মিত একটা ভাগ আয় যা-ই হোক, দানকে অভ্যাসে পরিণত করে।' }
      };
    },
    (R) => {
      const a = R.int(8, 14) * 1000; const n = round50(a * R.pick([45, 50, 55]) / 100); const s = round50(a * R.pick([10, 15, 20]) / 100); const g = R.pick([200, 300, 500]);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'Allowance: {a}. Needs: {n}. Saving: {s}. Giving: {g}.', bn: 'হাতখরচ: {a}। দরকার: {n}। সঞ্চয়: {s}। দান: {g}।' }, { a: money(a), n: money(n), s: money(s), g: money(g) }),
        ask: { en: 'How much is left for wants, in taka?', bn: 'শখের জন্য কত টাকা থাকে?' },
        answer: a - n - s - g, tolerance: 1,
        why: L({ en: '{a} − {n} − {s} − {g} = {w}. Wants get what is left after the other jobs are done.', bn: '{a} − {n} − {s} − {g} = {w}। অন্য কাজগুলো সারার পর যা থাকে, সেটাই শখের।' }, { a: money(a), n: money(n), s: money(s), g: money(g), w: money(a - n - s - g) })
      };
    },
    (R) => {
      const p = R.person(); const m = R.pick([2, 3]);
      return {
        kind: { en: 'Which plan lasts?', bn: 'কোন পরিকল্পনা টেকে?' },
        story: L({ en: '{p} made a strict budget with zero for wants. After {m} months {p} gave up and spent freely again.', bn: '{p} খুব কড়া একটা বাজেট করলেন, শখে একদম শূন্য। {m} মাস পর হাল ছেড়ে আবার ইচ্ছেমতো খরচ শুরু।' }, { p, m }),
        ask: { en: 'What would work better?', bn: 'কোনটা বেশি কাজ করত?' },
        options: [
          { text: { en: 'Keep a modest wants line, so the plan can last', bn: 'শখের জন্য পরিমিত একটা ভাগ রাখা, যাতে পরিকল্পনা টেকে' }, ok: true },
          { text: { en: 'Make the budget even stricter next time', bn: 'পরের বার বাজেট আরও কড়া করা' } },
          { text: { en: 'Stop saving, so there is more for fun', bn: 'সঞ্চয় বন্ধ, যাতে আনন্দে বেশি খরচ করা যায়' } },
          { text: { en: 'Only budget in the months with exams', bn: 'শুধু পরীক্ষার মাসগুলোতে বাজেট করা' } }
        ],
        why: { en: 'Balance is the goal, not being tight-fisted or wasteful. A small, planned space for wants keeps you on track.', bn: 'লক্ষ্য হলো ভারসাম্য, হাত গুটিয়ে রাখা বা অপচয় নয়। শখের জন্য ছোট একটা পরিকল্পিত জায়গা রাখলে আপনি পথে থাকবেন।' }
      };
    }
  ]
};
