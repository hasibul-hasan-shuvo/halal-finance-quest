import { h, area, pills, bar, stats, say, bubble } from '../core/ui.js';
import { L, money, pct, R } from '../core/lib.js';

const SEASONS = {
  good: { label: { en: 'Good season', bn: 'ভালো মৌসুম' }, rate: 0.2 },
  slow: { label: { en: 'Slow season', bn: 'মন্দা মৌসুম' }, rate: 0.06 },
  loss: { label: { en: 'Loss', bn: 'লোকসান' }, rate: -0.1 }
};
const TONES = ['sky', 'amber', 'violet'];
const FLAT_UNIT = 400000, UNITS = 10, RENT = 20000; // the flat is worth ৳40,00,000; full rent ৳20,000 a month

export default {
  id: 'musharaka',
  sources: [],
  scholar: true,
  story: {
    en: 'You and your friends want to open a small stationery shop near campus. Everyone puts in some money, and you will run the counter. How do you share what comes?',
    bn: 'আপনি আর বন্ধুরা মিলে ক্যাম্পাসের পাশে একটা ছোট স্টেশনারির দোকান খুলতে চান। সবাই কিছু টাকা দেবেন, আর কাউন্টার সামলাবেন আপনি। যা আসবে, তা ভাগ হবে কীভাবে?'
  },
  play(root, api) {
    const you = { en: 'You', bn: 'আপনি' };
    const a = R.person(); const others = R.chance(0.5) ? [a] : [a, R.person(a)];
    const P = [{ who: you, cap: R.int(2, 6) * 10000 }, ...others.map((o) => ({ who: o, cap: R.int(2, 8) * 10000 }))];
    const total = P.reduce((s, p) => s + p.cap, 0);
    const capShare = P.map((p) => Math.round(p.cap / total * 100));
    capShare[0] = 100 - capShare.slice(1).reduce((s, v) => s + v, 0);
    const workShare = (() => {
      const rest = 100 - capShare[0];
      if (rest <= 10) return capShare.slice();
      const o = capShare.slice(1).map((v) => Math.round(v * (rest - 10) / rest));
      return [100 - o.reduce((s, v) => s + v, 0), ...o];
    })();
    let ratio = null, log = [], earned = P.map(() => 0), bag = R.shuffle(['good', 'slow', 'loss']), gave = false;
    let units = 2, paidUnits = 0, paidRent = 0;

    const shares = () => ratio === 'work' ? workShare : capShare;

    const season = () => {
      const k = bag.length ? bag.shift() : R.pick(['good', 'good', 'slow', 'loss']);
      const amt = Math.round(total * SEASONS[k].rate / 100) * 100;
      const parts = amt >= 0
        ? (() => { const s = shares(); const x = s.slice(1).map((v) => Math.round(amt * v / 100)); return [amt - x.reduce((q, v) => q + v, 0), ...x]; })()
        : (() => { const x = P.slice(1).map((p) => Math.round(amt * p.cap / total)); return [amt - x.reduce((q, v) => q + v, 0), ...x]; })();
      parts.forEach((v, i) => { earned[i] += v; });
      log.push({ k, amt, parts });
      if (log.length === 1) ratioArea.draw();
      out.draw();
      if (log.length >= 3 && !gave) { gave = true; api.done(); }
    };

    const setup = h('div', { class: 'stack' },
      h('div', { class: 'grid3' }, P.map((p, i) => h('div', { class: 'tile stack' },
        h('b', null, p.who), h('p', { class: 'big' }, money(p.cap)),
        h('p', { class: 'muted' }, L({ en: '{s} of the money', bn: 'মোট টাকার {s}' }, { s: pct(capShare[i]) })),
        i === 0 ? h('span', { class: 'chipx ok' }, { en: 'Runs the shop every day', bn: 'রোজ দোকান চালান' }) : null))),
      bar({ label: { en: 'Total money in the shop', bn: 'দোকানে মোট টাকা' }, value: money(total), frac: 1, tone: 'mint' }));

    const split = (arr) => ({ en: arr.map((v) => pct(v).en).join(' / '), bn: arr.map((v) => pct(v).bn).join(' / ') });
    const ratioArea = area(() => h('div', { class: 'stack' },
      log.length
        ? say(null, L({ en: 'Agreed and written before the first season: profit split {s}. It stays fixed now.', bn: 'প্রথম মৌসুমের আগেই ঠিক করে লেখা হয়েছে: লাভের ভাগ {s}। এখন এটা আর বদলাবে না।' }, { s: split(shares()) }))
        : pills({ cols: 2, value: ratio, options: [
          { value: 'cap', label: L({ en: 'Profit by money share ({s})', bn: 'টাকার অনুপাতে লাভ ({s})' }, { s: split(capShare) }) },
          { value: 'work', label: L({ en: 'A bit more for you, since you run it ({s})', bn: 'আপনি চালান বলে আপনার একটু বেশি ({s})' }, { s: split(workShare) }) }
        ], onChange: (v) => { ratio = v; ratioArea.draw(); out.draw(); } }),
      ratio === 'work' ? say(null, { en: 'Many scholars allow a bigger profit share for a partner who works more, if everyone agrees at the start. Some tie profit to the money. Either way, loss still follows the money.', bn: 'অনেক আলেমের মতে, যে অংশীদার বেশি কাজ করেন, শুরুতেই সবাই রাজি থাকলে তাকে লাভের বড় ভাগ দেওয়া যায়। কেউ কেউ লাভকে টাকার অনুপাতেই বাঁধেন। যেভাবেই হোক, লোকসান কিন্তু টাকার অনুপাতেই।' }) : null));

    const out = area(() => {
      if (!ratio) return say(null, { en: 'Agree the profit split first.', bn: 'আগে লাভের ভাগ ঠিক করুন।' });
      const last = log[log.length - 1];
      const max = Math.max(1, ...P.map((p, i) => Math.abs(earned[i])));
      return h('div', { class: 'stack' },
        h('button', { type: 'button', class: 'btn primary', onClick: season }, log.length ? { en: 'Play the next season', bn: 'পরের মৌসুম চালান' } : { en: 'Open the shop: play a season', bn: 'দোকান খুলুন: একটা মৌসুম চালান' }),
        last ? h('div', { class: 'stack' },
          h('p', { class: 'big ' + (last.amt >= 0 ? 'ok' : 'bad') }, L({ en: 'Season {n}: {k}, {a}', bn: 'মৌসুম {n}: {k}, {a}' }, { n: log.length, k: SEASONS[last.k].label, a: money(last.amt) })),
          P.map((p, i) => bar({ label: p.who, value: L({ en: '{s}{v}', bn: '{s}{v}' }, { s: last.parts[i] >= 0 ? '+' : '', v: money(last.parts[i]) }), frac: Math.abs(last.parts[i]) / Math.max(1, Math.abs(last.amt)), tone: last.amt < 0 ? 'coral' : TONES[i] })),
          last.amt >= 0
            ? say(true, L({ en: 'Profit is shared by the split you agreed: {s}.', bn: 'লাভ ভাগ হলো আপনাদের ঠিক করা অনুপাতে: {s}।' }, { s: split(shares()) }))
            : say(false, L({ en: 'Loss follows the money, not the profit split. You put in {c} of the money, so you carry {c} of the loss, whatever your profit share was.', bn: 'লোকসান ভাগ হয় টাকার অনুপাতে, লাভের অনুপাতে নয়। আপনি দিয়েছেন মোট টাকার {c}, তাই লোকসানেরও {c} আপনার, লাভে আপনার ভাগ যা-ই থাকুক।' }, { c: pct(capShare[0]) }))) : null,
        log.length ? h('div', { class: 'stack' },
          h('p', { class: 'step' }, { en: 'Running total for each partner', bn: 'প্রত্যেক অংশীদারের মোট হিসাব' }),
          P.map((p, i) => bar({ label: p.who, value: money(earned[i]), frac: Math.abs(earned[i]) / max, tone: earned[i] >= 0 ? 'mint' : 'coral' })),
          h('div', { class: 'row' }, log.map((l, i) => h('span', { class: 'chipx ' + (l.amt >= 0 ? 'ok' : 'bad') }, L({ en: '{n}. {k}', bn: '{n}. {k}' }, { n: i + 1, k: SEASONS[l.k].label })))),
          log.length >= 3 ? say(null, { en: 'Everyone shared the good and the bad. Nobody was promised a fixed amount, and nobody\'s money was guaranteed. That is what keeps musharaka fair.', bn: 'ভালো-মন্দ সবাই ভাগ করে নিলেন। কাউকে নির্দিষ্ট অঙ্কের কথা দেওয়া হয়নি, কারো টাকার নিশ্চয়তাও দেওয়া হয়নি। এটাই মুশারাকাকে ন্যায্য রাখে।' }) : null) : null);
    });

    const dim = area(() => {
      const theirs = UNITS - units;
      const rent = RENT * theirs / UNITS;
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'You own', bn: 'আপনার মালিকানা' }, value: pct(units * 10), tone: 'mint' },
          { label: { en: 'Rent you pay a month', bn: 'মাসে আপনার ভাড়া' }, value: money(rent), tone: 'amber' },
          { label: { en: 'Paid for shares so far', bn: 'এ পর্যন্ত অংশ কিনতে দিয়েছেন' }, value: money(paidUnits), tone: 'sky' },
          { label: { en: 'Rent paid so far', bn: 'এ পর্যন্ত ভাড়া দিয়েছেন' }, value: money(paidRent), tone: 'violet' }
        ]),
        bar({ label: { en: 'Your part of the flat', bn: 'ফ্ল্যাটে আপনার অংশ' }, value: L({ en: '{u} of {n} parts', bn: '{n} ভাগের {u} ভাগ' }, { u: units, n: UNITS }), frac: units / UNITS, tone: 'mint' }),
        bar({ label: { en: 'The partner\'s part', bn: 'অংশীদারের অংশ' }, value: L({ en: '{u} of {n} parts', bn: '{n} ভাগের {u} ভাগ' }, { u: theirs, n: UNITS }), frac: theirs / UNITS, tone: 'sky' }),
        units < UNITS
          ? h('button', { type: 'button', class: 'btn', onClick: () => { paidRent += rent * 12; paidUnits += FLAT_UNIT; units++; dim.draw(); } }, L({ en: 'One year passes: pay rent and buy one more part ({p})', bn: 'এক বছর গেল: ভাড়া দিন, আরও এক ভাগ কিনুন ({p})' }, { p: money(FLAT_UNIT) }))
          : h('div', { class: 'stack' },
            say(true, { en: 'The flat is fully yours. Each year you owned more, so you paid less rent.', bn: 'ফ্ল্যাটটা এখন পুরোপুরি আপনার। প্রতি বছর মালিকানা বেড়েছে, তাই ভাড়া কমেছে।' }),
            h('button', { type: 'button', class: 'btn', onClick: () => { units = 2; paidUnits = 0; paidRent = 0; dim.draw(); } }, { en: 'Start over', bn: 'আবার শুরু করুন' })),
        say(null, { en: 'Scholars and Islamic banks use this with conditions: the partner must truly own its part and carry an owner\'s risks, and the rent and the sale are separate agreements. Some scholars criticise how it is done in practice, so ask before you sign one.', bn: 'আলেমরা আর ইসলামি ব্যাংকগুলো কিছু শর্তে এটা ব্যবহার করেন: অংশীদারকে সত্যিই নিজের অংশের মালিক হতে হবে আর মালিকের ঝুঁকি বহন করতে হবে, আর ভাড়া ও বিক্রি আলাদা আলাদা চুক্তি। বাস্তবে যেভাবে করা হয়, তার সমালোচনাও কিছু আলেম করেন, তাই সই করার আগে জেনে নিন।' }));
    });

    root.append(
      bubble({ en: 'Same team, same risk. Let us write down how we share it before we open.', bn: 'একই দল, একই ঝুঁকি। দোকান খোলার আগেই লিখে ফেলি, কীভাবে ভাগ হবে।' }, a),
      h('p', { class: 'step' }, { en: '1. Who puts in what', bn: '১. কে কত টাকা দিচ্ছেন' }),
      setup,
      h('p', { class: 'step' }, { en: '2. Agree the profit split, in writing', bn: '২. লাভের ভাগ ঠিক করে লিখে রাখুন' }),
      ratioArea,
      h('p', { class: 'step' }, { en: '3. Play at least three seasons', bn: '৩. অন্তত তিনটি মৌসুম চালান' }),
      out,
      h('p', { class: 'step' }, L({ en: '4. Bonus: diminishing musharaka. You and a partner buy a flat worth {v}. You own 2 of 10 parts and live in it. Full rent would be {r} a month.', bn: '৪. বোনাস: ক্রমহ্রাসমান মুশারাকা। আপনি আর একজন অংশীদার মিলে {v}-এর একটা ফ্ল্যাট কিনলেন। ১০ ভাগের ২ ভাগ আপনার, আর আপনিই সেখানে থাকেন। পুরো ভাড়া হতো মাসে {r}।' }, { v: money(FLAT_UNIT * UNITS), r: money(RENT) })),
      dim
    );
  },
  learn: {
    en: '<p><b>Musharaka</b> comes from <b>shirkah</b>, partnership. Two or more partners each bring money, and usually all of them may work in the business. The profit is shared by a ratio agreed at the start. The loss is shared strictly by each partner\'s share of the money. No partner may promise another a fixed amount, or guarantee that their money comes back. Write the agreement down: who put in what, the profit split, who does which work, and how a partner can leave.</p><p>In <b>diminishing musharaka</b>, one partner buys the other\'s share step by step and pays rent for the part they do not own yet. As their share grows, the rent falls, until they own it all. It is used for homes and vehicles. Scholars and Islamic banks apply it with conditions: real ownership and risk for the partner, and the rent and the sale kept as separate agreements. Some scholars are critical of how it is done in practice, so ask a qualified scholar before you sign.</p>',
    bn: '<p><b>মুশারাকা</b> শব্দটি এসেছে <b>শিরকাহ</b> থেকে, যার মানে অংশীদারি। দুই বা তার বেশি অংশীদার প্রত্যেকে টাকা দেন, আর সাধারণত সবাই ব্যবসায় কাজও করতে পারেন। লাভ ভাগ হয় শুরুতেই ঠিক করা অনুপাতে। লোকসান ভাগ হয় কঠোরভাবে প্রত্যেকের দেওয়া টাকার অনুপাতে। কোনো অংশীদার আরেকজনকে নির্দিষ্ট অঙ্কের কথা দিতে পারেন না, কিংবা টাকা ফেরতের নিশ্চয়তাও দিতে পারেন না। চুক্তিটা লিখে রাখুন: কে কত দিলেন, লাভের ভাগ, কে কোন কাজ করবেন, আর কেউ বেরিয়ে যেতে চাইলে কী হবে।</p><p><b>ক্রমহ্রাসমান মুশারাকায়</b> একজন অংশীদার ধাপে ধাপে অন্যজনের অংশ কিনে নেন, আর যে অংশ এখনো তার নয়, তার জন্য ভাড়া দেন। অংশ যত বাড়ে, ভাড়া তত কমে, একসময় পুরোটা তার হয়ে যায়। বাড়ি আর গাড়ির ক্ষেত্রে এটা ব্যবহার হয়। আলেমরা আর ইসলামি ব্যাংকগুলো এটা শর্তসাপেক্ষে করেন: অংশীদারের সত্যিকারের মালিকানা ও ঝুঁকি থাকতে হবে, আর ভাড়া ও বিক্রি আলাদা চুক্তি হতে হবে। বাস্তবে যেভাবে করা হয়, তা নিয়ে কিছু আলেমের সমালোচনা আছে, তাই সই করার আগে একজন যোগ্য আলেমের কাছে জেনে নিন।</p>'
  },
  checks: [
    (R) => {
      const a = R.person(), b = R.person(a); const x = R.int(1, 6), y = R.int(1, 6); const k = R.int(2, 10);
      const loss = (x + y) * k * 500;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Who carries the loss?', bn: 'লোকসান কার কত?' },
        story: L({ en: '{a} puts {xa} and {b} puts {yb} into a phone repair shop as musharaka. This season the shop loses {l}.', bn: 'মুশারাকা হিসেবে {a} দেন {xa}, আর {b} দেন {yb}, একটা ফোন সারাইয়ের দোকানে। এই মৌসুমে দোকানের লোকসান {l}।' }, { a, b, xa: money(x * 10000), yb: money(y * 10000), l: money(loss) }),
        ask: L({ en: 'How much of the loss does {a} carry, in taka?', bn: 'লোকসানের কত টাকা {a}-এর ভাগে?' }, { a }),
        answer: x * k * 500, tolerance: 1,
        why: L({ en: 'Loss follows the money. {a} put in {x} of every {t} parts, so {a} carries {v}.', bn: 'লোকসান টাকার অনুপাতে। {a} দিয়েছেন মোট {t} ভাগের {x} ভাগ, তাই {a}-এর ভাগে {v}।' }, { a, x, t: x + y, v: money(x * k * 500) })
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a); const s = R.pick([40, 50, 60, 70]); const p = R.int(10, 60) * 1000;
      return {
        type: 'number', prefix: '৳',
        kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{a} and {b} run a musharaka. They agreed {a} gets {s} of the profit. This year\'s profit is {p}.', bn: '{a} আর {b} একটা মুশারাকা চালান। ঠিক হয়েছিল লাভের {s} পাবেন {a}। এ বছরের লাভ {p}।' }, { a, b, s: pct(s), p: money(p) }),
        ask: L({ en: 'How much profit goes to {a}, in taka?', bn: '{a} কত টাকা লাভ পাবেন?' }, { a }),
        answer: p * s / 100, tolerance: 1,
        why: L({ en: '{s} of {p} is {v}. Profit follows the ratio they agreed at the start.', bn: '{p}-এর {s} হলো {v}। লাভ ভাগ হয় শুরুতে ঠিক করা অনুপাতে।' }, { s: pct(s), p: money(p), v: money(p * s / 100) })
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a);
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{a} and {b} each put money into a juice stall and write a musharaka agreement.', bn: '{a} আর {b} দুজনেই একটা জুসের দোকানে টাকা দিলেন আর মুশারাকার চুক্তি লিখলেন।' }, { a, b }),
        ask: { en: 'Which line breaks the rules?', bn: 'কোন লাইনটা নিয়ম ভাঙে?' },
        options: [
          { text: L({ en: '{b} promises {a} will get all their money back even if the stall loses', bn: '{b} কথা দিচ্ছেন, দোকানে লোকসান হলেও {a} পুরো টাকা ফেরত পাবেন' }, { a, b }), ok: true },
          { text: { en: 'Profit is split 50/50', bn: 'লাভ ভাগ হবে ৫০/৫০' } },
          { text: { en: 'Loss is shared by how much money each put in', bn: 'লোকসান ভাগ হবে কে কত টাকা দিয়েছেন সেই অনুপাতে' } },
          { text: L({ en: '{a} buys the fruit and {b} runs the counter', bn: '{a} ফল কিনবেন, আর {b} কাউন্টার সামলাবেন' }, { a, b }) }
        ],
        why: { en: 'In a partnership, nobody\'s money is guaranteed by another partner. A guaranteed return of money turns the deal into a loan, and any extra on it into riba.', bn: 'অংশীদারিতে কোনো অংশীদার আরেকজনের টাকার নিশ্চয়তা দিতে পারেন না। টাকা ফেরতের নিশ্চয়তা থাকলে চুক্তিটা ঋণ হয়ে যায়, আর তার ওপর বাড়তি কিছু হলে সেটা সুদ।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a); const l = R.int(1, 5) * 10000;
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{a} put in 70% of the money and {b} 30%. Because {b} works full time in the shop, they agreed to split profit 50/50. Then the shop loses {l}.', bn: '{a} দিয়েছেন মোট টাকার ৭০%, আর {b} ৩০%। {b} সারাদিন দোকানে কাজ করেন বলে তারা লাভ ৫০/৫০ ভাগ করতে রাজি হয়েছিলেন। তারপর দোকানে লোকসান হলো {l}।' }, { a, b, l: money(l) }),
        ask: { en: 'How is the loss shared?', bn: 'লোকসান কীভাবে ভাগ হবে?' },
        options: [
          { text: { en: '70/30, by the money each put in', bn: '৭০/৩০, যে যত টাকা দিয়েছেন সেই অনুপাতে' }, ok: true },
          { text: { en: '50/50, like the profit', bn: '৫০/৫০, লাভের মতোই' } },
          { text: L({ en: 'All on {b}, who runs the shop', bn: 'পুরোটা {b}-এর, যিনি দোকান চালান' }, { b }) },
          { text: L({ en: 'All on {a}, who put in more', bn: 'পুরোটা {a}-এর, যিনি বেশি দিয়েছেন' }, { a }) }
        ],
        why: { en: 'The profit split can reward work, but loss always follows the money. Here that is 70% and 30%.', bn: 'লাভের ভাগে শ্রমের মূল্য দেওয়া যায়, কিন্তু লোকসান সবসময় টাকার অনুপাতে। এখানে তা ৭০% আর ৩০%।' }
      };
    },
    (R) => {
      const p = R.person(); const u = R.int(2, 6);
      return {
        kind: { en: 'Diminishing musharaka', bn: 'ক্রমহ্রাসমান মুশারাকা' },
        story: L({ en: '{p} co-owns a flat with a partner and lives in it. {p} owns {u} of 10 parts and pays rent on the partner\'s parts. This year {p} buys one more part.', bn: '{p} একজন অংশীদারের সাথে মিলে একটা ফ্ল্যাটের মালিক, আর সেখানেই থাকেন। ১০ ভাগের {u} ভাগ {p}-এর, অংশীদারের ভাগগুলোর জন্য তিনি ভাড়া দেন। এ বছর {p} আরও এক ভাগ কিনলেন।' }, { p, u }),
        ask: { en: 'What happens to the monthly rent?', bn: 'মাসিক ভাড়ার কী হবে?' },
        options: [
          { text: { en: 'It goes down, because the partner now owns less', bn: 'কমবে, কারণ অংশীদারের মালিকানা এখন কম' }, ok: true },
          { text: { en: 'It goes up, because the flat is worth more', bn: 'বাড়বে, কারণ ফ্ল্যাটের দাম বেড়েছে' } },
          { text: { en: 'It stays the same until the end', bn: 'শেষ পর্যন্ত একই থাকবে' } }
        ],
        why: { en: 'Rent is paid only on the part the partner still owns. Each part you buy lowers it, until you own the whole flat.', bn: 'ভাড়া দিতে হয় শুধু সেই অংশের জন্য, যা এখনো অংশীদারের। প্রতিটা ভাগ কিনলে ভাড়া কমে, যতক্ষণ না পুরো ফ্ল্যাট আপনার হয়।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a);
      return {
        kind: { en: 'Which deal is this?', bn: 'এটা কোন চুক্তি?' },
        story: L({ en: '{a} puts in {x} and {b} puts in {y} to start a home bakery. Both bake, both sell, and they split profit by an agreed ratio.', bn: 'একটা হোম বেকারি শুরু করতে {a} দেন {x}, আর {b} দেন {y}। দুজনেই বানান, দুজনেই বিক্রি করেন, আর লাভ ভাগ করেন ঠিক করা অনুপাতে।' }, { a, b, x: money(R.int(2, 6) * 10000), y: money(R.int(2, 6) * 10000) }),
        ask: { en: 'What is this deal called?', bn: 'এই চুক্তির নাম কী?' },
        options: [
          { text: { en: 'Musharaka', bn: 'মুশারাকা' }, ok: true },
          { text: { en: 'Mudaraba', bn: 'মুদারাবা' } },
          { text: { en: 'Murabaha', bn: 'মুরাবাহা' } },
          { text: { en: 'Ijarah', bn: 'ইজারা' } }
        ],
        why: { en: 'Both partners bring money and both work: that is musharaka. In mudaraba only one side brings the money.', bn: 'দুই অংশীদারই টাকা দেন, দুজনেই কাজ করেন: এটাই মুশারাকা। মুদারাবায় টাকা দেন শুধু এক পক্ষ।' }
      };
    }
  ]
};
