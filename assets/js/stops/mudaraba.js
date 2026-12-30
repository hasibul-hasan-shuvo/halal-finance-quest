import { h, panel, area, pills, bar, say, bubble } from '../core/ui.js';
import { L, money, pct } from '../core/lib.js';

export default {
  id: 'mudaraba',
  sources: [],
  scholar: true,
  story: {
    en: 'Your cousin Nadia bakes the best cakes in Mirpur but has no money for an oven. You have ৳20,000 saved. Can you team up without a loan?',
    bn: 'আপনার কাজিন নাদিয়া মিরপুরের সেরা কেক বানায়, কিন্তু ওভেন কেনার টাকা নেই। আপনার জমানো আছে ৳২০,০০০। ঋণ ছাড়া কি একসাথে কাজ করা যায়?'
  },
  play(root, api) {
    let share = 40, season = null, rounds = 0;
    const SEASONS = {
      good: { label: { en: 'Good season', bn: 'ভালো মৌসুম' }, profit: 12000 },
      slow: { label: { en: 'Slow season', bn: 'মন্দা মৌসুম' }, profit: 3000 },
      loss: { label: { en: 'Loss', bn: 'লোকসান' }, profit: -5000 }
    };
    const out = area(() => {
      if (!season) return say(null, { en: 'Pick your share, then roll a season.', bn: 'আপনার ভাগ বেছে নিন, তারপর একটা মৌসুম চালান।' });
      const p = SEASONS[season].profit;
      if (p > 0) {
        const you = Math.round(p * share / 100), her = p - you;
        return h('div', { class: 'stack' },
          h('p', { class: 'big ok' }, L({ en: 'Profit: {p}', bn: 'লাভ: {p}' }, { p: money(p) })),
          bar({ label: { en: 'You, the money partner', bn: 'আপনি, টাকার অংশীদার' }, value: L({ en: '+{v}', bn: '+{v}' }, { v: money(you) }), frac: you / p, tone: 'sky' }),
          bar({ label: { en: 'Nadia, the work partner', bn: 'নাদিয়া, শ্রমের অংশীদার' }, value: L({ en: '+{v}', bn: '+{v}' }, { v: money(her) }), frac: her / p, tone: 'amber' }),
          say(null, L({ en: 'Your ৳20,000 comes back, plus {s} of the profit. Nadia earns the rest for her skill and work.', bn: 'আপনার ৳২০,০০০ ফেরত আসে, সাথে লাভের {s}। বাকিটা নাদিয়া পায় তার দক্ষতা আর শ্রমের জন্য।' }, { s: pct(share) })));
      }
      return h('div', { class: 'stack' },
        h('p', { class: 'big bad' }, L({ en: 'Loss: {p}', bn: 'লোকসান: {p}' }, { p: money(-p) })),
        bar({ label: { en: 'You, the money partner', bn: 'আপনি, টাকার অংশীদার' }, value: L({ en: '−{v}', bn: '−{v}' }, { v: money(-p) }), frac: 1, tone: 'coral' }),
        bar({ label: { en: 'Nadia, the work partner', bn: 'নাদিয়া, শ্রমের অংশীদার' }, value: money(0), frac: 0, tone: 'amber' }),
        say(null, { en: 'Your money carries the money loss: ৳15,000 comes back. Nadia loses a season of work and earns nothing. If she had been careless or broken the deal, she would pay.', bn: 'টাকার লোকসান আপনার টাকার ওপরই পড়ে: ফেরত আসে ৳১৫,০০০। নাদিয়া হারায় পুরো মৌসুমের পরিশ্রম, কিছুই পায় না। সে অবহেলা করলে বা চুক্তি ভাঙলে ক্ষতি তাকেই দিতে হতো।' }));
    });
    root.append(
      h('p', { class: 'step' }, { en: '1. Agree your share of the profit', bn: '১. লাভে আপনার ভাগ ঠিক করুন' }),
      pills({ cols: 3, value: share, options: [30, 40, 50].map((v) => ({ value: v, label: pct(v) })), onChange: (v) => { share = v; out.draw(); } }),
      h('p', { class: 'step' }, { en: '2. Roll the season', bn: '২. মৌসুম চালান' }),
      pills({ cols: 3, value: null, options: Object.entries(SEASONS).map(([k, s]) => ({ value: k, label: s.label })), onChange: (v) => { season = v; rounds++; out.draw(); if (rounds >= 2) api.done(); } }),
      out
    );
  },
  learn: {
    en: '<p>This deal is <b>mudaraba</b>. One partner brings the money (<i>rabb al-mal</i>), the other brings skill and work (<i>mudarib</i>). Profit is split by a ratio fixed at the start, like 40/60. It is never a fixed amount like ৳1,000 a month, because a guaranteed return on money is riba.</p><p>If the business loses money and the worker was not careless, the money partner carries the money loss and the worker loses their effort. That shared risk is what makes it fair. Scholars base mudaraba on the practice of the Companions, and they agree on these basics.</p>',
    bn: '<p>এই চুক্তির নাম <b>মুদারাবা</b>। একজন দেন টাকা (<i>রব্বুল মাল</i>), অন্যজন দেন দক্ষতা আর শ্রম (<i>মুদারিব</i>)। লাভ ভাগ হয় শুরুতেই ঠিক করা অনুপাতে, যেমন ৪০/৬০। মাসে ৳১,০০০-এর মতো নির্দিষ্ট অঙ্ক কখনোই নয়, কারণ টাকার ওপর নিশ্চিত মুনাফাই সুদ।</p><p>ব্যবসায় লোকসান হলে আর কর্মী অবহেলা না করলে, টাকার ক্ষতি বহন করেন টাকার মালিক, আর কর্মী হারান তার শ্রম। এই ভাগাভাগি করা ঝুঁকিই চুক্তিটাকে ন্যায্য করে। আলেমরা মুদারাবার ভিত্তি হিসেবে সাহাবিদের আমল উল্লেখ করেন, আর এই মূল কথাগুলোতে তারা একমত।</p>'
  },
  checks: [
    (R) => {
      const a = R.person(), b = R.person(a); const cap = R.int(20, 80, 5) * 1000; const loss = R.int(2, 9) * 1000;
      return {
        kind: { en: 'Who carries the loss?', bn: 'ক্ষতি কার?' },
        story: L({ en: '{a} gives {b} {cap} to run a phone accessories stall as a mudaraba. The season loses {loss}. {b} worked honestly and followed the deal.', bn: '{a} মুদারাবা হিসেবে {b}-কে {cap} দেন মোবাইল এক্সেসরিজের দোকান চালাতে। মৌসুম শেষে লোকসান {loss}। {b} সৎভাবে কাজ করেছেন, চুক্তি মেনেছেন।' }, { a, b, cap: money(cap), loss: money(loss) }),
        ask: { en: 'Who carries the money loss?', bn: 'টাকার লোকসান কে বহন করবেন?' },
        options: [
          { text: L({ en: '{a}, the money partner', bn: '{a}, টাকার অংশীদার' }, { a }), ok: true },
          { text: L({ en: '{b} must pay it back', bn: '{b}-কে তা ফেরত দিতে হবে' }, { b }) },
          { text: { en: 'They split it 50/50', bn: 'দুজনে ৫০/৫০ ভাগ করবেন' } }
        ],
        why: L({ en: 'In mudaraba the money partner carries a money loss unless the worker was careless. {b} already lost a season of work.', bn: 'মুদারাবায় কর্মী অবহেলা না করলে টাকার লোকসান টাকার মালিকের। {b} তো পুরো মৌসুমের শ্রম হারিয়েছেন।' }, { b })
      };
    },
    (R) => {
      const s = R.pick([25, 30, 35, 40, 45, 60]); const p = R.int(8, 40) * 1000; const you = Math.round(p * s / 100);
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'Your share in a mudaraba is {s} of the profit. The season makes {p} profit after costs.', bn: 'একটি মুদারাবায় লাভে আপনার ভাগ {s}। খরচ বাদে মৌসুমের লাভ {p}।' }, { s: pct(s), p: money(p) }),
        ask: { en: 'How much profit is yours, in taka?', bn: 'আপনার ভাগে কত টাকা লাভ?' },
        answer: you, tolerance: 1,
        why: L({ en: '{s} of {p} is {y}. You also get your money back.', bn: '{p}-এর {s} হলো {y}। সাথে আপনার মূল টাকাও ফেরত পাবেন।' }, { s: pct(s), p: money(p), y: money(you) })
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a); const cap = R.int(3, 10) * 10000; const fixed = R.int(1, 4) * 1000;
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{a} gives {b} {cap} to sell scarves online. They write down their deal.', bn: '{a} অনলাইনে স্কার্ফ বিক্রির জন্য {b}-কে {cap} দেন। তারা চুক্তিটা লিখে রাখেন।' }, { a, b, cap: money(cap) }),
        ask: { en: 'Which line breaks the rules of mudaraba?', bn: 'কোন লাইনটা মুদারাবার নিয়ম ভাঙে?' },
        options: [
          { text: L({ en: '{b} pays {a} {f} every month, profit or not.', bn: 'লাভ হোক বা না হোক, {b} প্রতি মাসে {a}-কে {f} দেবেন।' }, { a, b, f: money(fixed) }), ok: true },
          { text: { en: 'Profit is split 40% and 60%.', bn: 'লাভ ভাগ হবে ৪০% ও ৬০%।' } },
          { text: L({ en: '{b} runs the page and the deliveries.', bn: 'পেজ আর ডেলিভারি সামলাবেন {b}।' }, { b }) },
          { text: { en: 'They check the accounts every month.', bn: 'প্রতি মাসে তারা হিসাব মিলিয়ে দেখবেন।' } }
        ],
        why: { en: 'A fixed amount on money, whatever happens, is a guaranteed return. That turns the deal into riba.', bn: 'যা-ই ঘটুক, টাকার ওপর নির্দিষ্ট অঙ্ক মানে নিশ্চিত মুনাফা। এতে চুক্তিটা সুদে পরিণত হয়।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a);
      return {
        kind: { en: 'Which deal is this?', bn: 'এটা কোন চুক্তি?' },
        story: L({ en: '{a} has money but no time. {b} is a skilled tailor with no money. They agree {a} funds the shop and {b} runs it, sharing profit 30/70.', bn: '{a}-এর টাকা আছে, সময় নেই। {b} দক্ষ দর্জি, কিন্তু টাকা নেই। তারা ঠিক করেন {a} দোকানের টাকা দেবেন আর {b} চালাবেন, লাভ ভাগ ৩০/৭০।' }, { a, b }),
        ask: { en: 'What is this deal called?', bn: 'এই চুক্তির নাম কী?' },
        options: [
          { text: { en: 'Mudaraba', bn: 'মুদারাবা' }, ok: true },
          { text: { en: 'Musharaka', bn: 'মুশারাকা' } },
          { text: { en: 'Murabaha', bn: 'মুরাবাহা' } },
          { text: { en: 'Qard hasan', bn: 'কর্জে হাসানা' } }
        ],
        why: { en: 'One side brings money and the other brings work, with profit shared by ratio. That is mudaraba.', bn: 'এক পক্ষ টাকা, অন্য পক্ষ শ্রম, আর লাভ ভাগ অনুপাতে। এটাই মুদারাবা।' }
      };
    }
  ]
};
