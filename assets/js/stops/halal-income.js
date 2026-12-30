import { h, area, sorter, stats, say, bubble } from '../core/ui.js';
import { L, R, num, money } from '../core/lib.js';

const BINS = [
  { id: 'halal', label: { en: 'Halal', bn: 'হালাল' } },
  { id: 'avoid', label: { en: 'Avoid', bn: 'বাদ দিন' } },
  { id: 'ask', label: { en: 'Ask a scholar', bn: 'আলেমকে জিজ্ঞেস করুন' } }
];

const JOBS = {
  halal: [
    { label: { en: 'Home tuition for a class 8 student', bn: 'ক্লাস এইটের এক শিক্ষার্থীকে বাসায় পড়ানো' }, why: { en: 'Halal. Teaching is honest work that people really need.', bn: 'হালাল। পড়ানো সৎ কাজ, মানুষের সত্যিই দরকার।' } },
    { label: { en: 'Food delivery rider', bn: 'ফুড ডেলিভারি রাইডার' }, why: { en: 'Halal. You are paid for real effort and time.', bn: 'হালাল। সত্যিকারের পরিশ্রম আর সময়ের বিনিময়ে টাকা পান।' } },
    { label: { en: 'Logo design for a clothing shop', bn: 'কাপড়ের দোকানের লোগো ডিজাইন' }, why: { en: 'Halal. A useful skill sold at a fair, agreed price.', bn: 'হালাল। কাজের দক্ষতা, ঠিক করা ন্যায্য দামে।' } },
    { label: { en: 'Shop assistant at a grocery', bn: 'মুদি দোকানে সহকারী' }, why: { en: 'Halal. Selling halal goods honestly is good trade.', bn: 'হালাল। সততার সাথে হালাল পণ্য বিক্রি ভালো ব্যবসা।' } },
    { label: { en: 'Building websites for small businesses', bn: 'ছোট ব্যবসার জন্য ওয়েবসাইট বানানো' }, why: { en: 'Halal, as long as the business itself is halal.', bn: 'হালাল, যদি ব্যবসাটা নিজে হালাল হয়।' } },
    { label: { en: 'Data entry for a local clinic', bn: 'পাড়ার ক্লিনিকে ডেটা এন্ট্রি' }, why: { en: 'Halal. Plain, honest office work.', bn: 'হালাল। সাধারণ, সৎ অফিসের কাজ।' } },
    { label: { en: 'Selling homemade pickles online, described honestly', bn: 'ঘরে বানানো আচার অনলাইনে বিক্রি, সঠিক বর্ণনায়' }, why: { en: 'Halal. Honest description is what keeps a sale clean.', bn: 'হালাল। সঠিক বর্ণনাই বিক্রিকে পরিষ্কার রাখে।' } },
    { label: { en: 'Teaching children to read the Quran', bn: 'বাচ্চাদের কুরআন পড়া শেখানো' }, why: { en: 'Halal. Taking a fee for teaching is widely accepted today.', bn: 'হালাল। পড়ানোর জন্য সম্মানী নেওয়া আজকাল ব্যাপকভাবে স্বীকৃত।' } },
    { label: { en: 'Fixing phones at a repair stall', bn: 'দোকানে মোবাইল মেরামত' }, why: { en: 'Halal, when you charge fairly and use the parts you say you use.', bn: 'হালাল, যদি ন্যায্য দাম নেন আর যে পার্টস বলেন সেটাই লাগান।' } },
    { label: { en: 'Translating documents for a travel agent', bn: 'ট্রাভেল এজেন্সির কাগজ অনুবাদ' }, why: { en: 'Halal. A real service, honestly done.', bn: 'হালাল। সত্যিকারের সেবা, সততার সাথে।' } }
  ],
  avoid: [
    { label: { en: 'Selling alcohol at a bar', bn: 'বারে মদ বিক্রি' }, why: { en: 'Avoid. Scholars agree that selling alcohol is haram.', bn: 'বাদ দিন। মদ বিক্রি হারাম, এ বিষয়ে আলেমরা একমত।' } },
    { label: { en: 'Running a betting page', bn: 'বেটিং বা জুয়ার পেজ চালানো' }, why: { en: 'Avoid. Gambling is haram, and so is running it for others.', bn: 'বাদ দিন। জুয়া হারাম, অন্যদের জন্য তা চালানোও।' } },
    { label: { en: 'Writing fake 5-star reviews for money', bn: 'টাকার বিনিময়ে ভুয়া ৫-স্টার রিভিউ লেখা' }, why: { en: 'Avoid. It deceives buyers, and pay for lying is not clean.', bn: 'বাদ দিন। এতে ক্রেতা প্রতারিত হন, আর মিথ্যার পারিশ্রমিক পবিত্র নয়।' } },
    { label: { en: 'Taking money to push a file through faster', bn: 'টাকা নিয়ে ফাইল আগে ছেড়ে দেওয়া' }, why: { en: 'Avoid. That is a bribe, even if "everyone does it".', bn: 'বাদ দিন। এটা ঘুষ, "সবাই তো নেয়" বললেও।' } },
    { label: { en: 'Selling cracked software and pirated keys', bn: 'ক্র্যাক সফটওয়্যার আর পাইরেটেড কি বিক্রি' }, why: { en: 'Avoid. You sell what is not yours to sell, and take the maker\'s right.', bn: 'বাদ দিন। যা বেচার অধিকার আপনার নেই তা বেচছেন, নির্মাতার হক নষ্ট করছেন।' } },
    { label: { en: 'Lending to classmates and charging extra each month', bn: 'সহপাঠীদের ধার দিয়ে মাসে মাসে বাড়তি নেওয়া' }, why: { en: 'Avoid. Extra charged on a loan is riba, however small.', bn: 'বাদ দিন। ধারের ওপর বাড়তি নেওয়াই সুদ, যত সামান্যই হোক।' } },
    { label: { en: 'Selling "leaked" exam questions', bn: '"ফাঁস হওয়া" প্রশ্ন বিক্রি' }, why: { en: 'Avoid. It is cheating, and harms every honest student.', bn: 'বাদ দিন। এটা প্রতারণা, সব সৎ শিক্ষার্থীর ক্ষতি করে।' } },
    { label: { en: 'Recruiting people into a scheme that pays old members with new members\' money', bn: 'নতুন সদস্যের টাকায় পুরনোদের লাভ দেওয়া স্কিমে লোক ঢোকানো' }, why: { en: 'Avoid. It is a fraud that always collapses on the last people in.', bn: 'বাদ দিন। এটা প্রতারণা, শেষে যারা ঢোকেন তারাই সব হারান।' } }
  ],
  ask: [
    { label: { en: 'IT support job at a conventional interest-based bank', bn: 'সুদভিত্তিক প্রচলিত ব্যাংকে আইটি সাপোর্টের চাকরি' }, why: { en: 'Ask a scholar. Most agree that writing or processing interest deals is not allowed. Scholars differ on roles further away from them, so ask about your exact role.', bn: 'আলেমকে জিজ্ঞেস করুন। সুদের চুক্তি লেখা বা প্রক্রিয়া করা চলবে না, এ ব্যাপারে বেশিরভাগ একমত। এর থেকে দূরের পদ নিয়ে মতভেদ আছে, তাই নিজের পদের কথা খুলে জিজ্ঞেস করুন।' } },
    { label: { en: 'Editing videos that have background music', bn: 'ব্যাকগ্রাউন্ড মিউজিকসহ ভিডিও এডিট' }, why: { en: 'Ask a scholar. Scholars hold different views on music. Many editors simply offer videos without music.', bn: 'আলেমকে জিজ্ঞেস করুন। মিউজিক নিয়ে আলেমদের মত ভিন্ন। অনেক এডিটর তাই মিউজিক ছাড়াই ভিডিও বানিয়ে দেন।' } },
    { label: { en: 'Selling policies for a conventional insurance company', bn: 'প্রচলিত বিমা কোম্পানির পলিসি বিক্রি' }, why: { en: 'Ask a scholar. Many scholars object to conventional insurance and prefer takaful, but views differ. Ask before you sign up.', bn: 'আলেমকে জিজ্ঞেস করুন। অনেক আলেম প্রচলিত বিমায় আপত্তি করেন, তাকাফুলকে ভালো বলেন, তবে মতভেদ আছে। যোগ দেওয়ার আগে জেনে নিন।' } },
    { label: { en: 'Trading crypto coins as a side income', bn: 'পার্টটাইম আয় হিসেবে ক্রিপ্টো কেনাবেচা' }, why: { en: 'Ask a scholar. Scholars differ on crypto, and it is also very risky. Learn the rulings before any money goes in.', bn: 'আলেমকে জিজ্ঞেস করুন। ক্রিপ্টো নিয়ে আলেমদের মতভেদ আছে, আর এটা খুব ঝুঁকিপূর্ণও। টাকা দেওয়ার আগে বিধানটা জেনে নিন।' } },
    { label: { en: 'Affiliate links for an online store that also sells some haram items', bn: 'অনলাইন স্টোরের অ্যাফিলিয়েট লিংক, যেখানে কিছু হারাম পণ্যও বিক্রি হয়' }, why: { en: 'Ask a scholar. Earning a commission for honest promotion of halal products is widely allowed. The details here are debated.', bn: 'আলেমকে জিজ্ঞেস করুন। হালাল পণ্যের সৎ প্রচারে কমিশন নেওয়া সাধারণত জায়েয। তবে এই ক্ষেত্রের খুঁটিনাটি নিয়ে মতভেদ আছে।' } }
  ]
};

export default {
  id: 'halal-income',
  sources: ['own_hands', 'firewood', 'cheats'],
  scholar: true,
  story: {
    en: 'Your friends keep sending you side gig ideas. Some are clean, some are clearly out, and some are honestly unclear. Sort them before you say yes to anything.',
    bn: 'বন্ধুরা একের পর এক পার্টটাইম কাজের আইডিয়া পাঠাচ্ছে। কিছু একদম পরিষ্কার, কিছু স্পষ্টতই বাদ, আর কিছু সত্যিই অস্পষ্ট। কোনোটায় হ্যাঁ বলার আগে ভাগ করে ফেলুন।'
  },
  play(root, api) {
    let round = 0, best = null, gave = false;
    const deal = () => R.shuffle([
      ...R.shuffle(JOBS.halal).slice(0, 5).map((j) => ({ ...j, bin: 'halal' })),
      ...R.shuffle(JOBS.avoid).slice(0, 4).map((j) => ({ ...j, bin: 'avoid' })),
      ...R.shuffle(JOBS.ask).slice(0, 3).map((j) => ({ ...j, bin: 'ask' }))
    ]);
    const game = area(() => {
      round++;
      const result = h('div');
      const s = sorter({
        items: deal(), bins: BINS,
        onDone: (right, total) => {
          best = Math.max(best || 0, right);
          const great = right >= total - 1;
          result.replaceChildren(h('div', { class: 'stack' },
            stats([
              { label: { en: 'Sorted right', bn: 'ঠিক ভাগ' }, value: L({ en: '{r} / {t}', bn: '{r} / {t}' }, { r: right, t: total }), tone: great ? 'mint' : 'amber' },
              { label: { en: 'Best round', bn: 'সেরা রাউন্ড' }, value: num(best), tone: 'sky' }
            ]),
            say(great, great
              ? { en: 'Clear eyes. You can tell clean income from the rest, and you know when to ask.', bn: 'চোখ পরিষ্কার। পরিষ্কার আয় আর বাকিগুলোর পার্থক্য বোঝেন, কখন জিজ্ঞেস করতে হয় তাও জানেন।' }
              : { en: 'Read the reasons on the cards you missed, then try a new round.', bn: 'যেগুলো ভুল হয়েছে সেগুলোর কারণ পড়ে নিন, তারপর নতুন রাউন্ড খেলুন।' }),
            bubble({ en: 'When I am not sure, I wait and ask. A doubtful taka is not worth my peace.', bn: 'নিশ্চিত না হলে আমি অপেক্ষা করি, জিজ্ঞেস করি। সন্দেহের এক টাকাও আমার শান্তির চেয়ে দামি নয়।' }, { en: 'A wise senior', bn: 'বিচক্ষণ এক সিনিয়র' }),
            h('button', { type: 'button', class: 'btn primary', onClick: () => game.draw() }, { en: 'New round, new gigs', bn: 'নতুন রাউন্ড, নতুন কাজ' })));
          if (!gave) { gave = true; api.done(); }
        }
      });
      return h('div', { class: 'stack' },
        h('p', { class: 'muted' }, L({ en: 'Round {n}: 12 gigs. Tap one, then tap its box.', bn: 'রাউন্ড {n}: ১২টি কাজ। একটায় চাপুন, তারপর তার বাক্সে।' }, { n: round })),
        s, result);
    });
    root.append(game);
  },
  learn: {
    en: '<p>Islam cares about how you earn, not only how much. Income from honest work and fair trade is <b>halal rizq</b>, and it blesses what you build with it. Income from haram work, lies, bribes or interest stays unclean, even if you later spend it on good things. The hadiths below are about the honour of earning with your own hands, and about cheating in trade.</p><p>Between the clearly halal and the clearly haram are <b>doubtful matters</b> (<i>shubuhat</i>), where scholars hold different views. In those, do not guess and do not judge others. Learn the details of the job and ask a qualified scholar you trust. Leaving a doubtful thing for a clear one is always safe.</p>',
    bn: '<p>ইসলাম শুধু কত আয় করছেন তা নয়, কীভাবে আয় করছেন সেটাও দেখে। সৎ পরিশ্রম আর ন্যায্য ব্যবসার আয়ই <b>হালাল রিজিক</b>, এতে যা গড়েন তাতে বরকত আসে। হারাম কাজ, মিথ্যা, ঘুষ বা সুদের আয় অপবিত্রই থাকে, পরে ভালো কাজে খরচ করলেও। নিচের হাদিসগুলো নিজ হাতে উপার্জনের মর্যাদা আর ব্যবসায় প্রতারণা নিয়ে।</p><p>স্পষ্ট হালাল আর স্পষ্ট হারামের মাঝে আছে <b>সন্দেহজনক বিষয়</b> (<i>শুবুহাত</i>), যেখানে আলেমদের মত ভিন্ন। এসব ক্ষেত্রে আন্দাজ করবেন না, অন্যকেও বিচার করবেন না। কাজটার খুঁটিনাটি জানুন, আর ভরসা করেন এমন যোগ্য আলেমকে জিজ্ঞেস করুন। সন্দেহের জিনিস ছেড়ে স্পষ্টটা ধরা সব সময়ই নিরাপদ।</p>'
  },
  checks: [
    (R) => {
      const who = R.person(); const per = R.int(15, 40, 5);
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{who} finds a Facebook group with side gigs for students.', bn: '{who} শিক্ষার্থীদের পার্টটাইম কাজের একটা ফেসবুক গ্রুপ খুঁজে পেলেন।' }, { who }),
        ask: { en: 'Which gig should be avoided?', bn: 'কোন কাজটা এড়িয়ে চলা উচিত?' },
        options: [
          { text: L({ en: 'Writing 5-star reviews for a shop you never bought from, {p} each', bn: 'যে দোকান থেকে কখনো কেনেননি, তার জন্য ৫-স্টার রিভিউ, প্রতিটা {p}' }, { p: money(per) }), ok: true },
          { text: { en: 'Typing up handwritten notes for a teacher', bn: 'শিক্ষকের হাতে লেখা নোট টাইপ করে দেওয়া' } },
          { text: { en: 'Delivering lunch boxes to offices', bn: 'অফিসে লাঞ্চবক্স পৌঁছে দেওয়া' } },
          { text: { en: 'Designing a menu card for a restaurant', bn: 'রেস্টুরেন্টের মেনু কার্ড ডিজাইন' } }
        ],
        why: { en: 'A fake review is a lie that tricks buyers. Small pay does not make it small. The others are honest work for a fair price.', bn: 'ভুয়া রিভিউ মানে মিথ্যা দিয়ে ক্রেতাকে ঠকানো। টাকা কম বলে অপরাধ ছোট হয় না। বাকিগুলো ন্যায্য দামে সৎ কাজ।' }
      };
    },
    (R) => {
      const who = R.person(); const tuition = R.int(3, 6) * 1000; const bet = tuition * R.int(3, 5);
      return {
        kind: { en: 'Which is the better choice?', bn: 'কোনটা ভালো সিদ্ধান্ত?' },
        story: L({ en: '{who} has two offers: a tuition for {t} a month, or managing posts for a cricket betting page for {b} a month.', bn: '{who}-এর সামনে দুটো প্রস্তাব: মাসে {t}-এর একটা টিউশন, অথবা মাসে {b}-এ ক্রিকেট বেটিং পেজের পোস্ট সামলানো।' }, { who, t: money(tuition), b: money(bet) }),
        ask: L({ en: 'What should {who} do?', bn: '{who}-এর কী করা উচিত?' }, { who }),
        options: [
          { text: { en: 'Take the tuition, and look for a second honest gig to earn more', bn: 'টিউশনটা নেবেন, বেশি আয়ের জন্য আরেকটা সৎ কাজ খুঁজবেন' }, ok: true },
          { text: { en: 'Take the betting page, and give part of it in charity', bn: 'বেটিং পেজ নেবেন, আয়ের একটা অংশ দান করে দেবেন' } },
          { text: { en: 'Take the betting page for a few months only', bn: 'মাত্র কয়েক মাসের জন্য বেটিং পেজটা নেবেন' } }
        ],
        why: { en: 'Gambling is haram, and helping run it is too. Giving charity from haram income does not clean it. More honest work is the halal way to earn more.', bn: 'জুয়া হারাম, তা চালাতে সাহায্য করাও। হারাম আয় থেকে দান করলে আয়টা পবিত্র হয় না। বেশি আয়ের হালাল পথ হলো আরও সৎ কাজ।' }
      };
    },
    (R) => {
      const who = R.person(); const sal = R.int(30, 45) * 1000;
      return {
        kind: { en: 'Doubtful case', bn: 'সন্দেহজনক বিষয়' },
        story: L({ en: '{who} gets an offer: network engineer at a conventional interest-based bank, {s} a month. {who} is not sure if it is halal.', bn: '{who} একটা প্রস্তাব পেয়েছেন: সুদভিত্তিক প্রচলিত ব্যাংকে নেটওয়ার্ক ইঞ্জিনিয়ার, মাসে {s}। এটা হালাল কি না, {who} নিশ্চিত নন।' }, { who, s: money(sal) }),
        ask: { en: 'What is the wise step?', bn: 'বুদ্ধিমানের কাজ কোনটা?' },
        options: [
          { text: { en: 'Learn exactly what the role does, then ask a qualified scholar before accepting', bn: 'পদটায় ঠিক কী কাজ তা জেনে, গ্রহণ করার আগে যোগ্য আলেমকে জিজ্ঞেস করবেন' }, ok: true },
          { text: { en: 'Accept it, a salary is a salary', bn: 'নিয়ে নেবেন, বেতন তো বেতনই' } },
          { text: { en: 'Post online that everyone working in banks is sinful', bn: 'অনলাইনে লিখবেন যে ব্যাংকে চাকরি করা সবাই গুনাহগার' } }
        ],
        why: { en: 'Scholars differ on jobs inside interest-based lenders that do not write or process interest deals. A doubtful matter calls for asking, not guessing and not judging others.', bn: 'সুদভিত্তিক প্রতিষ্ঠানে যেসব পদে সুদের চুক্তি লেখা বা প্রক্রিয়া করা হয় না, সেগুলো নিয়ে আলেমদের মতভেদ আছে। সন্দেহের বিষয়ে আন্দাজ বা অন্যকে বিচার নয়, জিজ্ঞেস করাই নিয়ম।' }
      };
    },
    (R) => {
      const who = R.person(); const b = R.int(5, 20, 5) * 100;
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{who} works at an office desk. A visitor slips {b} under a file and says, "Just put mine on top. Everyone here does it."', bn: '{who} একটা অফিসের ডেস্কে কাজ করেন। একজন দর্শনার্থী ফাইলের নিচে {b} গুঁজে দিয়ে বললেন, "আমারটা একটু ওপরে রাখুন। এখানে সবাই তো এমনই করে।"' }, { who, b: money(b) }),
        ask: L({ en: 'What should {who} do?', bn: '{who}-এর কী করা উচিত?' }, { who }),
        options: [
          { text: { en: 'Give the money back politely and keep the file in its turn', bn: 'ভদ্রভাবে টাকা ফেরত দিয়ে ফাইলটা নিজের সিরিয়ালেই রাখবেন' }, ok: true },
          { text: { en: 'Keep it, since everyone else does', bn: 'রেখে দেবেন, যেহেতু সবাই রাখে' } },
          { text: { en: 'Keep it but give it to a mosque', bn: 'রেখে দিয়ে মসজিদে দিয়ে দেবেন' } }
        ],
        why: { en: 'This is a bribe. It is haram to take, and it pushes other people\'s turn back unfairly. "Everyone does it" does not change the ruling.', bn: 'এটা ঘুষ। নেওয়া হারাম, আর এতে অন্যদের ন্যায্য সিরিয়াল পিছিয়ে যায়। "সবাই করে" বললে বিধান বদলায় না।' }
      };
    },
    (R) => {
      const who = R.person(); const t1 = R.int(3, 6) * 1000; const rides = R.int(20, 50, 5); const per = R.int(40, 70, 5); const ans = t1 * 2 + rides * per;
      return {
        type: 'number', prefix: '৳', kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: '{who} does two tuitions at {t} each a month, and {r} delivery trips at {p} per trip.', bn: '{who} মাসে {t} করে দুটো টিউশন করেন, আর {p} করে {r}টা ডেলিভারি ট্রিপ দেন।' }, { who, t: money(t1), r: rides, p: money(per) }),
        ask: { en: 'What is the halal income for the month?', bn: 'মাসের হালাল আয় কত?' },
        answer: ans, tolerance: 0,
        why: L({ en: '2 × {t} + {r} × {p} = {a}. Honest work adds up, and every taka of it is clean.', bn: '২ × {t} + {r} × {p} = {a}। সৎ কাজের আয় যোগ হতে থাকে, আর এর প্রতিটা টাকা পবিত্র।' }, { t: money(t1), r: rides, p: money(per), a: money(ans) })
      };
    },
    (R) => {
      const who = R.person(); const price = R.int(8, 20) * 1000;
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{who} sells a used phone online for {p}. The listing has four lines.', bn: '{who} অনলাইনে {p}-এ একটা পুরনো ফোন বিক্রি করছেন। বিজ্ঞাপনে চারটা লাইন।' }, { who, p: money(price) }),
        ask: { en: 'Which line makes the sale not clean?', bn: 'কোন লাইনটা বিক্রিকে অপবিত্র করে?' },
        options: [
          { text: { en: '"Battery is original" (it was replaced with a cheap one)', bn: '"ব্যাটারি অরিজিনাল" (আসলে সস্তা একটা দিয়ে বদলানো)' }, ok: true },
          { text: { en: '"Small scratch on the back, see photo"', bn: '"পেছনে ছোট একটা দাগ আছে, ছবি দেখুন"' } },
          { text: { en: '"Price is fixed"', bn: '"দাম ফিক্সড"' } },
          { text: { en: '"Pickup from Mirpur 10"', bn: '"মিরপুর ১০ থেকে নিতে হবে"' } }
        ],
        why: { en: 'Hiding a fault to get a better price is cheating, and it spoils the money from the sale. Showing the scratch is exactly what an honest seller does.', bn: 'বেশি দাম পেতে ত্রুটি লুকানো প্রতারণা, এতে বিক্রির টাকাটাই নষ্ট হয়। দাগটা দেখিয়ে দেওয়াই সৎ বিক্রেতার কাজ।' }
      };
    },
    (R) => {
      const who = R.person(); const p = R.int(3, 8) * 100;
      return {
        kind: { en: 'Which is halal?', bn: 'কোনটা হালাল?' },
        story: L({ en: '{who} is good with computers and wants to earn from it this month.', bn: '{who} কম্পিউটারে দক্ষ, এ মাসে এ থেকে কিছু আয় করতে চান।' }, { who }),
        ask: { en: 'Which plan is halal?', bn: 'কোন পরিকল্পনাটা হালাল?' },
        options: [
          { text: L({ en: 'Install free and legally licensed software for people, {p} per visit', bn: 'মানুষের কম্পিউটারে ফ্রি আর বৈধ লাইসেন্সের সফটওয়্যার ইনস্টল, প্রতি বার {p}' }, { p: money(p) }), ok: true },
          { text: L({ en: 'Sell cracked copies of paid software, {p} each', bn: 'পেইড সফটওয়্যারের ক্র্যাক কপি বিক্রি, প্রতিটা {p}' }, { p: money(p) }) },
          { text: L({ en: 'Sell a shared streaming login to ten people, {p} each', bn: 'একটা স্ট্রিমিং লগইন দশজনের কাছে বিক্রি, প্রতিজন {p}' }, { p: money(p) }) }
        ],
        why: { en: 'Your time and skill are yours to sell. Someone else\'s software or account is not. Free and properly licensed tools keep the work clean.', bn: 'আপনার সময় আর দক্ষতা আপনি বিক্রি করতে পারেন। অন্যের সফটওয়্যার বা অ্যাকাউন্ট নয়। ফ্রি আর বৈধ লাইসেন্সের টুল দিলে কাজটা পরিষ্কার থাকে।' }
      };
    }
  ]
};
