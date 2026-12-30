import { h, area, pills, bar, stats, say, bubble, icon } from '../core/ui.js';
import { L, money, num } from '../core/lib.js';

// Hours to a first paid level and a realistic starting income per month in Bangladesh.
// Made-up but grounded numbers, only to show the shape of the idea.
const SKILLS = [
  { id: 'excel', name: { en: 'Excel and office tools', bn: 'এক্সেল ও অফিস টুলস' }, hours: 60, pay: 5000, job: { en: 'part-time office assistant', bn: 'পার্টটাইম অফিস সহকারী' } },
  { id: 'sales', name: { en: 'Sales and communication', bn: 'সেলস ও কমিউনিকেশন' }, hours: 80, pay: 5000, job: { en: 'weekend sales at a shop', bn: 'ছুটির দিনে দোকানে বিক্রির কাজ' } },
  { id: 'english', name: { en: 'Spoken English', bn: 'স্পোকেন ইংলিশ' }, hours: 120, pay: 5000, job: { en: 'spoken English tutor', bn: 'স্পোকেন ইংলিশ টিউটর' } },
  { id: 'video', name: { en: 'Video editing', bn: 'ভিডিও এডিটিং' }, hours: 150, pay: 7000, job: { en: 'editing videos for online shops', bn: 'অনলাইন শপের ভিডিও এডিট' } },
  { id: 'design', name: { en: 'Graphic design', bn: 'গ্রাফিক ডিজাইন' }, hours: 200, pay: 8000, job: { en: 'freelance posters and logos', bn: 'ফ্রিল্যান্স পোস্টার আর লোগো' } },
  { id: 'electric', name: { en: 'Electrician work, with a mentor', bn: 'ইলেকট্রিশিয়ানের কাজ, ওস্তাদের কাছে' }, hours: 250, pay: 9000, job: { en: 'house wiring and repairs', bn: 'বাসার ওয়্যারিং ও মেরামত' } },
  { id: 'coding', name: { en: 'Web coding', bn: 'ওয়েব কোডিং' }, hours: 320, pay: 10000, job: { en: 'small websites, then an internship', bn: 'ছোট ওয়েবসাইট, তারপর ইন্টার্নশিপ' } }
];
const BASE = 3000; // one school tuition, which most students can already do
const RUNGS = [
  { at: 18000, label: { en: 'Ready for a good first job', bn: 'ভালো প্রথম চাকরির জন্য তৈরি' } },
  { at: 13000, label: { en: 'Real freelancer', bn: 'সত্যিকারের ফ্রিল্যান্সার' } },
  { at: 9000, label: { en: 'Steady part-time income', bn: 'নিয়মিত পার্টটাইম আয়' } },
  { at: 6000, label: { en: 'Two small gigs', bn: 'দুটো ছোট কাজ' } },
  { at: 3000, label: { en: 'One tuition', bn: 'একটা টিউশন' } }
];
const COURSE_FEE = 4000;
const round500 = (n) => Math.round(n / 500) * 500;

// Income in a month, given the skills already finished.
function income(doneIds) {
  const done = SKILLS.filter((s) => doneIds.includes(s.id));
  if (!done.length) return { total: BASE, notes: [] };
  const notes = [];
  const pays = done.map((s) => {
    let p = s.pay;
    if (s.id === 'excel' && doneIds.includes('english')) { p = 8000; }
    if (['design', 'video', 'coding'].includes(s.id) && doneIds.includes('english')) p = round500(p * 1.4);
    return p;
  }).sort((a, b) => b - a);
  let total = BASE + pays[0] + (pays[1] ? round500(pays[1] * 0.3) : 0);
  if (doneIds.includes('english') && done.some((s) => ['design', 'video', 'coding'].includes(s.id))) notes.push({ en: 'English + a craft: clients from abroad pay more.', bn: 'ইংরেজি + একটা কাজের দক্ষতা: বিদেশি ক্লায়েন্ট বেশি দেয়।' });
  if (doneIds.includes('english') && doneIds.includes('excel')) notes.push({ en: 'English + Excel: an office internship opens up.', bn: 'ইংরেজি + এক্সেল: অফিসে ইন্টার্নশিপের সুযোগ খোলে।' });
  if (doneIds.includes('sales') && done.length > 1) { total += 2000; notes.push({ en: 'Sales + a skill: you find clients yourself.', bn: 'সেলস + একটা দক্ষতা: ক্লায়েন্ট আপনি নিজেই খুঁজে নেন।' }); }
  return { total, notes };
}

export default {
  id: 'skills',
  sources: ['own_hands', 'firewood'],
  scholar: false,
  story: {
    en: 'You are in second year with one tuition that pays ৳3,000. You have 12 months and a few free hours a week after classes. What you learn now decides where you stand next year.',
    bn: 'আপনি দ্বিতীয় বর্ষে পড়েন, একটা টিউশন থেকে পান ৳৩,০০০। হাতে ১২ মাস, আর ক্লাসের পরে সপ্তাহে অল্প কিছু ফাঁকা ঘণ্টা। এখন যা শিখবেন, তা-ই ঠিক করবে আগামী বছর আপনি কোথায় দাঁড়াবেন।'
  },
  play(root, api) {
    let hpw = 8, mode = 'free', plan = [], month = 0, gave = false;
    const monthly = () => hpw * 4;
    const need = (s) => Math.round(s.hours * (mode === 'course' ? 0.75 : 1));
    // finish month for each planned skill, learned in order
    const schedule = () => { let cum = 0; return plan.map((id) => { const s = SKILLS.find((x) => x.id === id); cum += need(s); return { s, cum, at: Math.ceil(cum / monthly()) }; }); };
    const doneBy = (m) => schedule().filter((x) => x.at <= m).map((x) => x.s.id);
    const earned = (m) => { let sum = 0; for (let i = 1; i <= m; i++) sum += income(doneBy(i - 1)).total; return sum; };

    const setup = area(() => {
      const locked = month > 0;
      const yearHours = monthly() * 12;
      const needAll = schedule().reduce((a, x) => Math.max(a, x.cum), 0);
      return h('div', { class: 'stack' },
        h('p', { class: 'step' }, { en: '3. Tap skills in the order you will learn them', bn: '৩. যে ক্রমে শিখবেন, সেভাবে দক্ষতাগুলোতে চাপুন' }),
        h('div', { class: 'grid2' }, SKILLS.map((s) => {
          const at = plan.indexOf(s.id);
          return h('button', {
            type: 'button', class: 'pill' + (at >= 0 ? ' on' : ''), 'aria-pressed': String(at >= 0), disabled: locked,
            onClick: () => { plan = at >= 0 ? plan.filter((x) => x !== s.id) : [...plan, s.id]; setup.draw(); board.draw(); }
          }, at >= 0 ? L({ en: '{n}. ', bn: '{n}. ' }, { n: at + 1 }) : '', s.name, ' · ', L({ en: '{h} h', bn: '{h} ঘণ্টা' }, { h: need(s) }));
        })),
        plan.length ? bar({
          label: { en: 'Hours your plan needs vs hours you have this year', bn: 'পরিকল্পনায় লাগবে কত ঘণ্টা, আর এ বছর আছে কত' },
          value: L({ en: '{a} / {b} h', bn: '{a} / {b} ঘণ্টা' }, { a: needAll, b: yearHours }),
          frac: needAll / yearHours, tone: needAll > yearHours ? 'coral' : 'sky'
        }) : null,
        needAll > yearHours ? say(false, { en: 'Your plan needs more hours than the year has. The last skill will be half done, and half a skill rarely pays.', bn: 'পরিকল্পনায় বছরের চেয়ে বেশি ঘণ্টা লাগছে। শেষ দক্ষতাটা অর্ধেক থেকে যাবে, আর অর্ধেক দক্ষতায় সাধারণত আয় হয় না।' }) : null
      );
    });

    const board = area(() => {
      if (!plan.length) return say(null, { en: 'Pick at least one skill, then start the year.', bn: 'অন্তত একটা দক্ষতা বেছে নিন, তারপর বছর শুরু করুন।' });
      if (mode === 'loan') return say(false, { en: 'An interest loan for a course is off the table here. The debt grows while you learn, and interest is not halal. Pick free learning or a small course paid from savings.', bn: 'কোর্সের জন্য সুদের ঋণ এখানে চলবে না। আপনি শিখতে শিখতেই দেনা বাড়তে থাকে, আর সুদ হালাল নয়। ফ্রি শেখা অথবা সঞ্চয় থেকে ছোট একটা কোর্স বেছে নিন।' });
      const sch = schedule();
      const now = income(doneBy(month));
      const thisMonth = month > 0 ? income(doneBy(month - 1)).total : BASE;
      const total = earned(month) - (mode === 'course' && month > 0 ? COURSE_FEE : 0);
      const hoursUsed = month * monthly();
      const rungAt = RUNGS.find((r) => now.total >= r.at);
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Month', bn: 'মাস' }, value: L({ en: '{m} / 12', bn: '{m} / ১২' }, { m: month }), tone: 'sky' },
          { label: { en: 'Earned this month', bn: 'এ মাসের আয়' }, value: money(thisMonth), tone: 'mint' },
          { label: { en: 'Earned so far', bn: 'এ পর্যন্ত আয়' }, value: money(total), tone: 'amber' }
        ]),
        h('div', { class: 'grid2' },
          h('div', { class: 'stack' },
            h('p', { class: 'muted' }, { en: 'Your skills', bn: 'আপনার দক্ষতা' }),
            sch.map((x) => {
              const start = x.cum - need(x.s);
              const frac = Math.max(0, Math.min(1, (hoursUsed - start) / need(x.s)));
              return bar({ label: x.s.name, value: frac >= 1 ? { en: 'Done, earning', bn: 'শেষ, আয় চলছে' } : L({ en: '{p}%', bn: '{p}%' }, { p: Math.round(frac * 100) }), frac, tone: frac >= 1 ? 'mint' : 'sky' });
            })),
          h('div', { class: 'stack' },
            h('p', { class: 'muted' }, { en: 'Your income ladder', bn: 'আপনার আয়ের সিঁড়ি' }),
            RUNGS.map((r) => h('div', { class: now.total >= r.at ? 'chipx ok' : 'tile muted' },
              r === rungAt ? icon('star', 14) : null, ' ', r.label, ' · ', L({ en: '{v}+ a month', bn: 'মাসে {v}+' }, { v: money(r.at) }))))),
        now.notes.length ? h('div', { class: 'stack' }, now.notes.map((n) => say(true, n))) : null,
        month > 0 && month < 12 ? say(null, L({ en: 'From next month you can earn about {v} a month.', bn: 'আগামী মাস থেকে মাসে প্রায় {v} আয় করতে পারবেন।' }, { v: money(now.total) })) : null,
        month === 12 ? h('div', { class: 'stack' },
          h('p', { class: 'big ok' }, L({ en: 'Year one: {v} earned, with no debt.', bn: 'প্রথম বছর: আয় {v}, কোনো দেনা ছাড়াই।' }, { v: money(total) })),
          bubble(L({ en: 'Next year I start at {v} a month, not at zero. Every skill I add stacks on top of these.', bn: 'আগামী বছর আমি শুরু করব মাসে {v} থেকে, শূন্য থেকে নয়। নতুন যা শিখব, তা এগুলোর ওপরেই যোগ হবে।' }, { v: money(now.total) }), { en: 'Future you', bn: 'ভবিষ্যতের আপনি' }),
          mode === 'course' ? say(null, L({ en: 'The {f} course fee came from savings and is already taken out.', bn: '{f} কোর্স ফি সঞ্চয় থেকে দেওয়া হয়েছে, হিসাব থেকে বাদ দেওয়া আছে।' }, { f: money(COURSE_FEE) })) : null) : null
      );
    });

    const go = (to) => {
      if (!plan.length || mode === 'loan') { board.draw(); return; }
      month = Math.min(12, to); setup.draw(); board.draw();
      if (month === 12 && !gave) { gave = true; api.done(); }
    };

    root.append(
      h('p', { class: 'step' }, { en: '1. Free hours a week for learning', bn: '১. শেখার জন্য সপ্তাহে ফাঁকা সময়' }),
      pills({ cols: 3, value: hpw, options: [5, 8, 12].map((v) => ({ value: v, label: L({ en: '{v} hours', bn: '{v} ঘণ্টা' }, { v }) })), onChange: (v) => { hpw = v; month = 0; setup.draw(); board.draw(); } }),
      h('p', { class: 'step' }, { en: '2. How you will learn', bn: '২. কীভাবে শিখবেন' }),
      pills({ cols: 3, value: mode, options: [
        { value: 'free', label: { en: 'Free videos, library, practice', bn: 'ফ্রি ভিডিও, লাইব্রেরি, অনুশীলন' } },
        { value: 'course', label: L({ en: 'A {f} course from savings (25% faster)', bn: 'সঞ্চয় থেকে {f}-এর কোর্স (২৫% দ্রুত)' }, { f: money(COURSE_FEE) }) },
        { value: 'loan', label: { en: 'A ৳60,000 bootcamp on an interest loan', bn: 'সুদের ঋণে ৳৬০,০০০-এর বুটক্যাম্প' } }
      ], onChange: (v) => { mode = v; month = 0; setup.draw(); board.draw(); } }),
      setup,
      h('div', { class: 'row' },
        h('button', { type: 'button', class: 'btn primary', onClick: () => go(month + 1) }, { en: 'Next month', bn: 'পরের মাস' }),
        h('button', { type: 'button', class: 'btn', onClick: () => go(12) }, { en: 'Jump to month 12', bn: '১২ নম্বর মাসে যান' }),
        h('button', { type: 'button', class: 'btn', onClick: () => { month = 0; setup.draw(); board.draw(); } }, { en: 'New plan', bn: 'নতুন পরিকল্পনা' })),
      board
    );
  },
  learn: {
    en: '<p>Before money, your first asset is what you can do. That is <b>human capital</b>: skills people will pay for. Unlike a loan, it costs you time, not debt, and nobody can take it from you. Learning that is free or paid from savings is <b>learning without debt</b>. Finish one skill to a paid level before you start the next, because half a skill rarely earns.</p><p>Skills <b>compound</b>. English makes your design worth more to clients abroad. Sales helps you find clients for any craft. Each year you start from a higher step on the ladder. The hadiths below are about the honour of earning with your own hands instead of asking others.</p>',
    bn: '<p>টাকার আগে আপনার প্রথম সম্পদ হলো আপনি কী করতে পারেন। একে বলে <b>মানবসম্পদ</b> বা হিউম্যান ক্যাপিটাল: এমন দক্ষতা, যার জন্য মানুষ টাকা দেয়। ঋণের মতো এতে দেনা লাগে না, লাগে সময়, আর এটা কেউ কেড়েও নিতে পারে না। ফ্রিতে বা নিজের সঞ্চয় থেকে শেখাই <b>দেনামুক্ত শেখা</b>। একটা দক্ষতা আয় করার মতো পর্যায়ে না নেওয়া পর্যন্ত পরেরটা ধরবেন না, কারণ অর্ধেক দক্ষতায় সাধারণত আয় হয় না।</p><p>দক্ষতা <b>একটার ওপর আরেকটা জমে বাড়ে</b>, একে বলে কম্পাউন্ডিং। ইংরেজি জানলে আপনার ডিজাইনের দাম বিদেশি ক্লায়েন্টের কাছে বেড়ে যায়। সেলস জানলে যেকোনো কাজের ক্লায়েন্ট নিজেই খুঁজে নিতে পারেন। প্রতি বছর আপনি সিঁড়ির আরেকটু উঁচু ধাপ থেকে শুরু করেন। নিচের হাদিসগুলো অন্যের কাছে না চেয়ে নিজ হাতে উপার্জনের মর্যাদা নিয়ে।</p>'
  },
  checks: [
    (R) => {
      const who = R.person(); const hpw = R.pick([4, 5, 6, 8, 10]); const weeks = R.int(10, 30); const hours = hpw * weeks;
      const sk = R.pick([{ en: 'video editing', bn: 'ভিডিও এডিটিং' }, { en: 'graphic design', bn: 'গ্রাফিক ডিজাইন' }, { en: 'spoken English', bn: 'স্পোকেন ইংলিশ' }, { en: 'Excel', bn: 'এক্সেল' }]);
      return {
        type: 'number', kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{who} wants to reach a paid level in {sk}, which takes about {h} hours. {who} can give it {p} hours a week.', bn: '{who} {sk} এমন পর্যায়ে শিখতে চান যাতে আয় করা যায়, এতে লাগে প্রায় {h} ঘণ্টা। {who} সপ্তাহে {p} ঘণ্টা দিতে পারেন।' }, { who, sk, h: hours, p: hpw }),
        ask: { en: 'How many weeks will it take?', bn: 'কত সপ্তাহ লাগবে?' },
        answer: weeks, tolerance: 0,
        why: L({ en: '{h} hours ÷ {p} hours a week = {w} weeks. Small, steady hours get you there. Knowing the number helps you plan, and stop starting five things at once.', bn: '{h} ঘণ্টা ÷ সপ্তাহে {p} ঘণ্টা = {w} সপ্তাহ। অল্প অল্প নিয়মিত সময়েই পৌঁছানো যায়। সংখ্যাটা জানলে পরিকল্পনা সহজ হয়, একসাথে পাঁচটা জিনিস শুরু করার ঝোঁকও কমে।' }, { h: hours, p: hpw, w: weeks })
      };
    },
    (R) => {
      const who = R.person(); const fee = R.int(5, 9) * 10000; const small = R.int(2, 5) * 1000;
      return {
        kind: { en: 'Which is the better choice?', bn: 'কোনটা ভালো সিদ্ধান্ত?' },
        story: L({ en: '{who} wants to learn coding. A {fee} bootcamp says "pay with an easy loan, only a small interest". A mentor offers weekly help for {s} a month, and the best lessons online are free.', bn: '{who} কোডিং শিখতে চান। {fee}-এর একটা বুটক্যাম্প বলছে, "সহজ ঋণে দিন, সুদ সামান্য"। একজন মেন্টর মাসে {s}-এ সাপ্তাহিক সাহায্যের প্রস্তাব দিয়েছেন, আর অনলাইনের সেরা লেসনগুলো ফ্রি।' }, { who, fee: money(fee), s: money(small) }),
        ask: L({ en: 'What should {who} do?', bn: '{who}-এর কী করা উচিত?' }, { who }),
        options: [
          { text: { en: 'Learn from free lessons, pay the mentor from savings, and build real projects', bn: 'ফ্রি লেসন থেকে শিখবেন, মেন্টরকে দেবেন সঞ্চয় থেকে, আর সত্যিকারের প্রজেক্ট বানাবেন' }, ok: true },
          { text: { en: 'Take the loan, because the bootcamp promises a job', bn: 'ঋণটা নেবেন, কারণ বুটক্যাম্প চাকরির নিশ্চয়তা দিচ্ছে' } },
          { text: { en: 'Wait until someone pays for a course', bn: 'কেউ কোর্সের টাকা দেবে, সেই অপেক্ষায় থাকবেন' } }
        ],
        why: { en: 'The interest loan is not halal, and the debt grows whether or not the job comes. Free lessons plus a little paid help from savings, with projects to show, teaches the same skill with no debt.', bn: 'সুদের ঋণ হালাল নয়, আর চাকরি হোক বা না হোক, দেনা বাড়তেই থাকে। ফ্রি লেসন, সঞ্চয় থেকে অল্প টাকায় সাহায্য, আর দেখানোর মতো প্রজেক্ট, এভাবে একই দক্ষতা দেনা ছাড়াই শেখা যায়।' }
      };
    },
    (R) => {
      const a = R.person(), b = R.person(a);
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: 'In one year, {a} learns graphic design to a paid level, then spoken English. {b} starts design, coding and video editing at the same time and gets halfway in each.', bn: 'এক বছরে {a} আগে গ্রাফিক ডিজাইন আয় করার মতো পর্যায়ে শেখেন, তারপর স্পোকেন ইংলিশ। {b} একসাথে ডিজাইন, কোডিং আর ভিডিও এডিটিং শুরু করেন, সবগুলোতেই অর্ধেক পর্যন্ত যান।' }, { a, b }),
        ask: { en: 'Who is likely to earn more by the end of the year?', bn: 'বছর শেষে কার আয় বেশি হওয়ার সম্ভাবনা?' },
        options: [
          { text: L({ en: '{a}, because finished skills earn and English makes design worth more', bn: '{a}, কারণ শেষ করা দক্ষতাই আয় আনে, আর ইংরেজি ডিজাইনের দাম বাড়ায়' }, { a }), ok: true },
          { text: L({ en: '{b}, because three skills beat two', bn: '{b}, কারণ তিনটা দক্ষতা দুটোর চেয়ে বেশি' }, { b }) },
          { text: { en: 'Both earn the same, since they spent the same hours', bn: 'দুজনের আয় সমান, কারণ দুজনেই সমান সময় দিয়েছেন' } }
        ],
        why: { en: 'Clients pay for work they can use, so half-finished skills rarely earn. Finished skills that support each other compound.', bn: 'ক্লায়েন্ট টাকা দেন কাজে লাগার মতো কাজের জন্য, তাই অর্ধেক শেখা দক্ষতায় আয় কম। শেষ করা দক্ষতাগুলো একে অপরকে শক্তি দেয়, একটার ওপর আরেকটা জমে বাড়ে।' }
      };
    },
    (R) => {
      const who = R.person(); const pay = R.int(5, 10) * 1000; const start = R.int(3, 8);
      return {
        type: 'number', prefix: '৳', kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{who} finishes learning video editing by the end of month {s}. From the next month, editing for online shops brings {p} a month.', bn: '{s} নম্বর মাসের শেষে {who} ভিডিও এডিটিং শেখা শেষ করেন। পরের মাস থেকে অনলাইন শপের ভিডিও এডিট করে মাসে আসে {p}।' }, { who, s: start, p: money(pay) }),
        ask: { en: 'How much does editing bring in by the end of month 12?', bn: '১২ নম্বর মাসের শেষে এডিটিং থেকে মোট কত আসবে?' },
        answer: pay * (12 - start), tolerance: 0,
        why: L({ en: 'Earning runs from month {a} to month 12, that is {m} months. {m} × {p} = {t}. Finishing a skill two months earlier is worth real money.', bn: 'আয় চলে {a} নম্বর মাস থেকে ১২ পর্যন্ত, মানে {m} মাস। {m} × {p} = {t}। দুই মাস আগে শেষ করতে পারলে সেটাও আসল টাকা।' }, { a: start + 1, m: 12 - start, p: money(pay), t: money(pay * (12 - start)) })
      };
    },
    (R) => {
      const who = R.person(); const hpw = R.pick([4, 5]); const hours = hpw * 12;
      return {
        kind: { en: 'Which is the better choice?', bn: 'কোনটা ভালো সিদ্ধান্ত?' },
        story: L({ en: '{who} needs some income within 3 months to help at home. With classes, {who} has only {p} hours a week, about {h} hours in 3 months.', bn: 'বাসায় সাহায্য করতে {who}-এর ৩ মাসের মধ্যেই কিছু আয় দরকার। ক্লাসের চাপে {who} সপ্তাহে মাত্র {p} ঘণ্টা পান, ৩ মাসে প্রায় {h} ঘণ্টা।' }, { who, p: hpw, h: hours }),
        ask: { en: 'Which skill should come first?', bn: 'কোন দক্ষতা আগে ধরা উচিত?' },
        options: [
          { text: { en: 'Excel and office tools, about 60 hours', bn: 'এক্সেল ও অফিস টুলস, প্রায় ৬০ ঘণ্টা' }, ok: true },
          { text: { en: 'Web coding, about 320 hours', bn: 'ওয়েব কোডিং, প্রায় ৩২০ ঘণ্টা' } },
          { text: { en: 'Electrician work, about 250 hours', bn: 'ইলেকট্রিশিয়ানের কাজ, প্রায় ২৫০ ঘণ্টা' } }
        ],
        why: { en: 'Only the short skill fits in the time and starts paying soon. The bigger skill can come next, paid for by the first one.', bn: 'সময়ের মধ্যে কেবল ছোট দক্ষতাটাই শেষ হয়, আর তাড়াতাড়ি আয় শুরু হয়। বড় দক্ষতাটা পরে ধরা যায়, প্রথমটার আয় দিয়েই।' }
      };
    },
    (R) => {
      const who = R.person(); const hpw = R.pick([3, 4, 5]); const avail = hpw * 4 * 6;
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{who} plans to learn spoken English (120 h), graphic design (200 h) and video editing (150 h) in the next 6 months, at {p} hours a week.', bn: '{who} আগামী ৬ মাসে সপ্তাহে {p} ঘণ্টা করে স্পোকেন ইংলিশ (১২০ ঘণ্টা), গ্রাফিক ডিজাইন (২০০ ঘণ্টা) আর ভিডিও এডিটিং (১৫০ ঘণ্টা) শিখতে চান।' }, { who, p: hpw }),
        ask: { en: 'What is wrong with this plan?', bn: 'পরিকল্পনাটায় সমস্যা কোথায়?' },
        options: [
          { text: L({ en: 'It needs 470 hours, but 6 months give only about {a}', bn: 'লাগবে ৪৭০ ঘণ্টা, অথচ ৬ মাসে পাওয়া যাবে মোটে {a} ঘণ্টার মতো' }, { a: avail }), ok: true },
          { text: { en: 'English is not useful for a designer', bn: 'ডিজাইনারের জন্য ইংরেজি কাজে লাগে না' } },
          { text: { en: 'Video editing cannot be learned without a paid course', bn: 'পেইড কোর্স ছাড়া ভিডিও এডিটিং শেখা যায় না' } }
        ],
        why: L({ en: '{p} hours a week for about 24 weeks is {a} hours. Pick one or two skills that fit, finish them, and add the next one later.', bn: 'সপ্তাহে {p} ঘণ্টা করে প্রায় ২৪ সপ্তাহে হয় {a} ঘণ্টা। যেটুকু সময়ে আঁটে এমন এক-দুটো দক্ষতা বেছে নিন, শেষ করুন, তারপর পরেরটা।' }, { p: hpw, a: avail })
      };
    }
  ]
};
