import { h, area, pills, bar, stats, say, bubble, icon } from '../core/ui.js';
import { L, R, num, money } from '../core/lib.js';

const ROLES = {
  web: {
    name: { en: 'Junior web developer', bn: 'জুনিয়র ওয়েব ডেভেলপার' },
    good: ['html', 'js', 'english'],
    heads: [
      { v: 'clear', label: { en: 'Junior web developer. I build fast, simple websites.', bn: 'জুনিয়র ওয়েব ডেভেলপার। দ্রুত আর সহজ ওয়েবসাইট বানাই।' } },
      { v: 'vague', label: { en: 'Student | Dreamer | Learner', bn: 'শিক্ষার্থী | স্বপ্নবাজ | শিখছি' } },
      { v: 'buzz', label: { en: 'Tech enthusiast passionate about innovation', bn: 'উদ্ভাবনে আগ্রহী টেক এনথুজিয়াস্ট' } },
      { v: 'fake', label: { en: 'Senior full-stack expert, 5+ years', bn: 'সিনিয়র ফুল-স্ট্যাক এক্সপার্ট, ৫+ বছর' } }
    ]
  },
  design: {
    name: { en: 'Graphic designer', bn: 'গ্রাফিক ডিজাইনার' },
    good: ['figma', 'canva', 'english'],
    heads: [
      { v: 'clear', label: { en: 'Graphic designer. Posters and social posts for small shops.', bn: 'গ্রাফিক ডিজাইনার। ছোট দোকানের পোস্টার আর সোশ্যাল পোস্ট বানাই।' } },
      { v: 'vague', label: { en: 'Creative soul | Art lover', bn: 'সৃজনশীল মন | শিল্পপ্রেমী' } },
      { v: 'buzz', label: { en: 'Visionary visual storyteller', bn: 'দূরদর্শী ভিজ্যুয়াল স্টোরিটেলার' } },
      { v: 'fake', label: { en: 'Award-winning designer for top brands', bn: 'নামী ব্র্যান্ডের পুরস্কারজয়ী ডিজাইনার' } }
    ]
  },
  sales: {
    name: { en: 'Sales executive', bn: 'সেলস এক্সিকিউটিভ' },
    good: ['customer', 'excel', 'english'],
    heads: [
      { v: 'clear', label: { en: 'Sales trainee. I listen first, then help people choose.', bn: 'সেলস ট্রেইনি। আগে শুনি, তারপর মানুষকে বেছে নিতে সাহায্য করি।' } },
      { v: 'vague', label: { en: 'Hardworking | Honest | Punctual', bn: 'পরিশ্রমী | সৎ | সময়ানুবর্তী' } },
      { v: 'buzz', label: { en: 'Growth-driven go-getter', bn: 'গ্রোথ-ড্রিভেন গো-গেটার' } },
      { v: 'fake', label: { en: 'Top seller in Bangladesh, ৳1 crore closed', bn: 'দেশের সেরা বিক্রেতা, ৳১ কোটি বিক্রি' } }
    ]
  }
};
const SKILLS = [
  { id: 'html', label: { en: 'HTML and CSS', bn: 'এইচটিএমএল ও সিএসএস' } },
  { id: 'js', label: { en: 'JavaScript', bn: 'জাভাস্ক্রিপ্ট' } },
  { id: 'figma', label: { en: 'Figma', bn: 'ফিগমা' } },
  { id: 'canva', label: { en: 'Poster design', bn: 'পোস্টার ডিজাইন' } },
  { id: 'english', label: { en: 'Spoken English', bn: 'স্পোকেন ইংলিশ' } },
  { id: 'excel', label: { en: 'Excel', bn: 'এক্সেল' } },
  { id: 'customer', label: { en: 'Customer handling', bn: 'গ্রাহক সামলানো' } },
  { id: 'all', label: { en: 'Expert in everything', bn: 'সব কিছুতে এক্সপার্ট' }, fake: true }
];
const PROOF = [
  { value: 'live', label: { en: 'One real project, with a link and what I did', bn: 'একটা আসল প্রজেক্ট, লিংক আর আমার কাজের বর্ণনাসহ' } },
  { value: 'certs', label: { en: 'A list of 12 online certificates', bn: '১২টা অনলাইন সার্টিফিকেটের তালিকা' } },
  { value: 'soon', label: { en: '"Portfolio coming soon"', bn: '"পোর্টফোলিও শিগগিরই আসছে"' } },
  { value: 'copied', label: { en: 'A tutorial project, shown as my own idea', bn: 'টিউটোরিয়ালের প্রজেক্ট, নিজের আইডিয়া বলে দেখানো' } }
];
const PHOTO = [
  { value: 'clear', label: { en: 'Clear, friendly face photo', bn: 'পরিষ্কার, হাসিমুখের ছবি' } },
  { value: 'group', label: { en: 'Group photo from a picnic', bn: 'পিকনিকের গ্রুপ ছবি' } },
  { value: 'cartoon', label: { en: 'A cartoon avatar', bn: 'কার্টুন অ্যাভাটার' } }
];
const SPECIFIC = {
  web: { en: '"I made websites for 3 local shops. One now gets orders online."', bn: '"পাড়ার ৩টা দোকানের জন্য ওয়েবসাইট বানিয়েছি। একটা এখন অনলাইনে অর্ডার পায়।"' },
  design: { en: '"I made Eid posters for 3 local shops. One sold out its stock that week."', bn: '"পাড়ার ৩টা দোকানের ঈদের পোস্টার বানিয়েছি। একটার সেই সপ্তাহেই সব মাল বিক্রি হয়ে গেছে।"' },
  sales: { en: '"I sold 120 books at our campus fair in two days."', bn: '"ক্যাম্পাসের মেলায় দুই দিনে ১২০টা বই বিক্রি করেছি।"' }
};
const bios = (role) => [
  { value: 'specific', label: SPECIFIC[role] },
  { value: 'generic', label: { en: '"A passionate, hardworking person who loves challenges."', bn: '"চ্যালেঞ্জ ভালোবাসি, পরিশ্রমী আর আগ্রহী একজন মানুষ।"' } },
  { value: 'ceo', label: { en: '"CEO and founder" (of a page with no work yet)', bn: '"সিইও ও ফাউন্ডার" (এমন পেজের, যেখানে এখনো কোনো কাজ নেই)' } }
];
const POSTS = [
  { value: 'teach', label: { en: 'Shared one small lesson I learned, every week', bn: 'প্রতি সপ্তাহে শেখা একটা ছোট বিষয় শেয়ার করেছি' } },
  { value: 'quotes', label: { en: 'Reposted motivational quotes', bn: 'মোটিভেশনাল উক্তি রিপোস্ট করেছি' } },
  { value: 'none', label: { en: 'Posted nothing', bn: 'কিছুই পোস্ট করিনি' } },
  { value: 'bought', label: { en: 'Bought 5,000 followers for ৳1,500', bn: '৳১,৫০০ দিয়ে ৫,০০০ ফলোয়ার কিনেছি' } }
];

function score(role, c) {
  const R0 = ROLES[role];
  const notes = [];
  let clarity = 0, proof = 0, honesty = 100;
  const hd = c.head;
  if (hd === 'clear') { clarity += 40; notes.push([true, { en: 'Clear headline. I know what you do in one second.', bn: 'হেডলাইন পরিষ্কার। এক সেকেন্ডেই বুঝলাম আপনি কী করেন।' }]); }
  if (hd === 'vague') { clarity += 10; notes.push([false, { en: 'The headline says nothing about the job. I skip ahead.', bn: 'হেডলাইনে কাজের কোনো কথাই নেই। আমি এগিয়ে যাই।' }]); }
  if (hd === 'buzz') { clarity += 10; notes.push([false, { en: 'Big words, but what do you actually do?', bn: 'বড় বড় শব্দ, কিন্তু আসলে করেন কী?' }]); }
  if (hd === 'fake') { clarity += 25; honesty -= 45; notes.push([false, { en: 'A student claiming senior level? One question in the interview will show the truth.', bn: 'শিক্ষার্থী হয়ে সিনিয়র লেভেলের দাবি? ইন্টারভিউয়ে একটা প্রশ্নেই সত্যটা বেরিয়ে যাবে।' }]); }
  const rel = c.skills.filter((s) => R0.good.includes(s)).length;
  clarity += rel * 13;
  if (c.skills.includes('all')) { honesty -= 25; notes.push([false, { en: '"Expert in everything" reads like expert in nothing.', bn: '"সব কিছুতে এক্সপার্ট" পড়লে মনে হয় কোনো কিছুতেই না।' }]); }
  else if (rel >= 2) notes.push([true, { en: 'The skills fit this job. Good, focused.', bn: 'দক্ষতাগুলো এই কাজের সাথে মেলে। গোছানো।' }]);
  else notes.push([false, { en: 'These skills do not match the job I am hiring for.', bn: 'যে কাজের জন্য নিচ্ছি, দক্ষতাগুলো তার সাথে মেলে না।' }]);
  if (c.photo === 'clear') clarity += 9;
  if (c.photo === 'group') notes.push([false, { en: 'Which one in the photo is you?', bn: 'ছবিতে আপনি কোনজন?' }]);
  if (c.proof === 'live') { proof += 50; notes.push([true, { en: 'A real project I can open. This is what I wanted to see.', bn: 'খুলে দেখার মতো আসল প্রজেক্ট। ঠিক এটাই দেখতে চাইছিলাম।' }]); }
  if (c.proof === 'certs') { proof += 20; notes.push([null, { en: 'Many certificates, but can you do the work?', bn: 'সার্টিফিকেট অনেক, কিন্তু কাজটা কি পারেন?' }]); }
  if (c.proof === 'soon') { proof += 5; notes.push([false, { en: '"Coming soon" means nothing to show today.', bn: '"শিগগিরই আসছে" মানে আজ দেখানোর কিছু নেই।' }]); }
  if (c.proof === 'copied') { honesty -= 60; notes.push([false, { en: 'I have seen this exact tutorial project before. Trust gone.', bn: 'হুবহু এই টিউটোরিয়াল প্রজেক্ট আগে দেখেছি। ভরসা শেষ।' }]); }
  if (c.bio === 'specific') { clarity += 12; proof += 20; }
  if (c.bio === 'generic') notes.push([null, { en: 'Everyone says "hardworking". Show me instead.', bn: '"পরিশ্রমী" তো সবাই লেখে। বরং দেখান।' }]);
  if (c.bio === 'ceo') { honesty -= 35; notes.push([false, { en: 'CEO of what? Big titles with no work make me careful.', bn: 'কীসের সিইও? কাজ ছাড়া বড় পদবি দেখলে সাবধান হয়ে যাই।' }]); }
  if (c.post === 'teach') { proof += 30; notes.push([true, { en: 'Weekly lessons in public. I can see you learn and help others.', bn: 'প্রতি সপ্তাহে প্রকাশ্যে শেখানো। দেখছি আপনি শেখেন, অন্যকেও সাহায্য করেন।' }]); }
  if (c.post === 'quotes') proof += 5;
  if (c.post === 'bought') { honesty -= 40; notes.push([false, { en: '5,000 followers and 3 likes a post. Bought followers are easy to spot.', bn: '৫,০০০ ফলোয়ার, পোস্টে ৩টা লাইক। কেনা ফলোয়ার সহজেই ধরা পড়ে।' }]); }
  clarity = Math.min(100, clarity); proof = Math.min(100, proof); honesty = Math.max(0, honesty);
  let call = Math.round((clarity + proof) / 2 * honesty / 100);
  if (honesty < 50) call = Math.min(call, 15);
  return { clarity, proof, honesty, call, notes };
}

export default {
  id: 'personal-brand',
  sources: ['false_garments'],
  scholar: false,
  story: {
    en: 'A job post just went live, and a recruiter will look at your profile for about six seconds. Build your card, then see what they notice first.',
    bn: 'এইমাত্র একটা চাকরির বিজ্ঞাপন এসেছে, আর একজন রিক্রুটার আপনার প্রোফাইলে চোখ রাখবেন মোটে ছয় সেকেন্ড। কার্ডটা বানান, তারপর দেখুন তিনি প্রথমে কী খেয়াল করেন।'
  },
  play(root, api) {
    let role = R.pick(Object.keys(ROLES)), gave = false, shown = false;
    const c = { head: null, skills: [], proof: null, photo: null, bio: null, post: null };
    const reset = () => { Object.assign(c, { head: null, skills: [], proof: null, photo: null, bio: null, post: null }); shown = false; };

    const card = area(() => {
      const hd = ROLES[role].heads.find((x) => x.v === c.head);
      const pick = (list, v) => (list.find((x) => x.value === v) || {}).label;
      return h('div', { class: 'tile stack' },
        h('div', { class: 'row' }, icon('user', 22), h('b', null, hd ? hd.label : { en: 'Your headline', bn: 'আপনার হেডলাইন' })),
        h('p', { class: 'muted' }, pick(PHOTO, c.photo) || { en: 'Photo: not chosen', bn: 'ছবি: বাছাই হয়নি' }),
        h('div', { class: 'row' }, c.skills.length ? c.skills.map((id) => h('span', { class: 'chipx ' + (ROLES[role].good.includes(id) ? 'ok' : 'bad') }, SKILLS.find((s) => s.id === id).label)) : h('span', { class: 'muted' }, { en: 'Skills: none yet', bn: 'দক্ষতা: এখনো নেই' })),
        h('p', null, pick(bios(role), c.bio) || { en: 'Bio: empty', bn: 'পরিচিতি: ফাঁকা' }),
        h('p', { class: 'muted' }, pick(PROOF, c.proof) || { en: 'Proof: none', bn: 'প্রমাণ: নেই' }),
        h('p', { class: 'muted' }, pick(POSTS, c.post) || { en: 'This month in public: not chosen', bn: 'এ মাসে প্রকাশ্যে: বাছাই হয়নি' }));
    });
    const redraw = () => { shown = false; card.draw(); reveal.draw(); };

    const reveal = area(() => {
      if (!shown) return null;
      const missing = !c.head || !c.skills.length || !c.proof || !c.photo || !c.bio || !c.post;
      if (missing) return say(null, { en: 'Fill every part of the card first, then reveal.', bn: 'আগে কার্ডের সব অংশ পূরণ করুন, তারপর দেখুন।' });
      const s = score(role, c);
      const good = s.call >= 70;
      return h('div', { class: 'stack' },
        stats([
          { label: { en: 'Clarity', bn: 'স্পষ্টতা' }, value: num(s.clarity), tone: 'sky' },
          { label: { en: 'Proof', bn: 'প্রমাণ' }, value: num(s.proof), tone: 'violet' },
          { label: { en: 'Honesty', bn: 'সততা' }, value: num(s.honesty), tone: s.honesty >= 80 ? 'mint' : 'coral' }
        ]),
        bar({ label: { en: 'Chance of a call back', bn: 'ডাক পাওয়ার সম্ভাবনা' }, value: L({ en: '{p}%', bn: '{p}%' }, { p: s.call }), frac: s.call / 100, tone: good ? 'mint' : s.call >= 40 ? 'amber' : 'coral' }),
        h('div', { class: 'stack' }, s.notes.map(([ok, n]) => say(ok, n))),
        s.honesty < 50 ? bubble({ en: 'Once I catch one false claim, I stop believing the true ones too.', bn: 'একটা মিথ্যা দাবি ধরা পড়লে, সত্যি কথাগুলোও আর বিশ্বাস করি না।' }, { en: 'The recruiter', bn: 'রিক্রুটার' })
          : good ? bubble({ en: 'Clear, real and honest. I am calling this one.', bn: 'পরিষ্কার, আসল আর সৎ। এই প্রার্থীকেই ফোন দিচ্ছি।' }, { en: 'The recruiter', bn: 'রিক্রুটার' })
            : bubble({ en: 'Honest, but I need to see more real work.', bn: 'সৎ, তবে আরও আসল কাজ দেখতে চাই।' }, { en: 'The recruiter', bn: 'রিক্রুটার' }),
        h('button', { type: 'button', class: 'btn', onClick: () => { role = R.pick(Object.keys(ROLES).filter((k) => k !== role)); reset(); build(); } }, { en: 'Try another job post', bn: 'আরেকটা চাকরির বিজ্ঞাপনে চেষ্টা করুন' }));
    });

    const build = () => {
      const skillBox = area(() => h('div', { class: 'grid2' }, SKILLS.map((s) => {
        const on = c.skills.includes(s.id);
        return h('button', {
          type: 'button', class: 'pill' + (on ? ' on' : ''), 'aria-pressed': String(on),
          onClick: () => { c.skills = on ? c.skills.filter((x) => x !== s.id) : [...c.skills, s.id].slice(-3); skillBox.draw(); redraw(); }
        }, s.label);
      })));
      root.replaceChildren(
        h('p', { class: 'big' }, L({ en: 'The job: {r}', bn: 'চাকরি: {r}' }, { r: ROLES[role].name })),
        h('div', { class: 'grid2' },
          h('div', { class: 'stack' },
            h('p', { class: 'step' }, { en: '1. Headline', bn: '১. হেডলাইন' }),
            pills({ cols: 1, value: c.head, options: ROLES[role].heads.map((x) => ({ value: x.v, label: x.label })), onChange: (v) => { c.head = v; redraw(); } }),
            h('p', { class: 'step' }, { en: '2. Up to 3 skills', bn: '২. সর্বোচ্চ ৩টি দক্ষতা' }),
            skillBox,
            h('p', { class: 'step' }, { en: '3. Your proof', bn: '৩. আপনার প্রমাণ' }),
            pills({ cols: 1, value: c.proof, options: PROOF, onChange: (v) => { c.proof = v; redraw(); } }),
            h('p', { class: 'step' }, { en: '4. Photo', bn: '৪. ছবি' }),
            pills({ cols: 3, value: c.photo, options: PHOTO, onChange: (v) => { c.photo = v; redraw(); } }),
            h('p', { class: 'step' }, { en: '5. Bio line', bn: '৫. পরিচিতির লাইন' }),
            pills({ cols: 1, value: c.bio, options: bios(role), onChange: (v) => { c.bio = v; redraw(); } }),
            h('p', { class: 'step' }, { en: '6. What you did in public this month', bn: '৬. এ মাসে প্রকাশ্যে কী করেছেন' }),
            pills({ cols: 2, value: c.post, options: POSTS, onChange: (v) => { c.post = v; redraw(); } })),
          h('div', { class: 'stack' },
            h('p', { class: 'muted' }, { en: 'Your profile card', bn: 'আপনার প্রোফাইল কার্ড' }),
            card,
            h('button', {
              type: 'button', class: 'btn primary', onClick: () => {
                shown = true; reveal.draw();
                const full = c.head && c.skills.length && c.proof && c.photo && c.bio && c.post;
                if (full && !gave) { gave = true; api.done(); }
              }
            }, { en: 'Reveal the recruiter\'s 6 seconds', bn: 'রিক্রুটারের ৬ সেকেন্ড দেখুন' }),
            reveal)));
      card.draw();
    };
    build();
  },
  learn: {
    en: '<p>A <b>personal brand</b> is simply what people remember about your work. You do not build it with big titles. You build it by showing real, useful work, again and again. A short clear headline, a few skills that fit the job, and one project someone can open are your <b>portfolio</b>, and they speak louder than any list of certificates.</p><p>The strongest habit is <b>helping in public</b>: share one small thing you learned each week. It proves you are learning and it helps someone else. Above all, stay <b>honest</b>. One false claim breaks trust in everything else on the page. The hadith below is about pretending to have what you do not have.</p>',
    bn: '<p><b>পার্সোনাল ব্র্যান্ড</b> মানে আপনার কাজ নিয়ে মানুষ যা মনে রাখে। বড় বড় পদবি দিয়ে এটা গড়ে ওঠে না। গড়ে ওঠে বারবার আসল, কাজের জিনিস দেখিয়ে। ছোট আর পরিষ্কার একটা হেডলাইন, কাজের সাথে মেলে এমন কয়েকটা দক্ষতা, আর খুলে দেখা যায় এমন একটা প্রজেক্ট, এগুলোই আপনার <b>পোর্টফোলিও</b>, আর এগুলো সার্টিফিকেটের লম্বা তালিকার চেয়ে অনেক বেশি কথা বলে।</p><p>সবচেয়ে শক্তিশালী অভ্যাস হলো <b>প্রকাশ্যে সাহায্য করা</b>: প্রতি সপ্তাহে শেখা একটা ছোট বিষয় শেয়ার করুন। এতে বোঝা যায় আপনি শিখছেন, আর অন্য কারো উপকারও হয়। সবার ওপরে, <b>সৎ</b> থাকুন। একটা মিথ্যা দাবি পুরো প্রোফাইলের ওপর ভরসা ভেঙে দেয়। নিচের হাদিসটি যা নেই তা আছে বলে দেখানো নিয়ে।</p>'
  },
  checks: [
    (R) => {
      const who = R.person(); const n = R.int(2, 5);
      return {
        kind: { en: 'Which builds more trust?', bn: 'কোনটায় ভরসা বেশি?' },
        story: L({ en: '{who} is writing the first line of a freelance profile.', bn: '{who} ফ্রিল্যান্স প্রোফাইলের প্রথম লাইনটা লিখছেন।' }, { who }),
        ask: { en: 'Which line will a client trust most?', bn: 'কোন লাইনে ক্লায়েন্ট সবচেয়ে বেশি ভরসা পাবেন?' },
        options: [
          { text: L({ en: '"I design Facebook posts for small shops. {n} shops so far, links below."', bn: '"ছোট দোকানের ফেসবুক পোস্ট ডিজাইন করি। এ পর্যন্ত {n}টা দোকান, লিংক নিচে।"' }, { n }), ok: true },
          { text: { en: '"World-class designer trusted by global brands."', bn: '"বিশ্বমানের ডিজাইনার, গ্লোবাল ব্র্যান্ডের আস্থাভাজন।"' } },
          { text: { en: '"Creative, passionate and hardworking person."', bn: '"সৃজনশীল, আগ্রহী আর পরিশ্রমী মানুষ।"' } }
        ],
        why: { en: 'A clear line with a real number and proof is believable. Big claims without proof, or words everyone uses, are easy to skip.', bn: 'আসল সংখ্যা আর প্রমাণসহ পরিষ্কার লাইন বিশ্বাসযোগ্য। প্রমাণ ছাড়া বড় দাবি, বা সবাই লেখে এমন শব্দ, সহজেই চোখ এড়িয়ে যায়।' }
      };
    },
    (R) => {
      const who = R.person();
      return {
        kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
        story: L({ en: '{who}\'s portfolio has four items.', bn: '{who}-এর পোর্টফোলিওতে চারটা জিনিস আছে।' }, { who }),
        ask: L({ en: 'Which item can hurt {who} the most?', bn: 'কোনটা {who}-এর সবচেয়ে বেশি ক্ষতি করতে পারে?' }, { who }),
        options: [
          { text: { en: 'A weather app copied from a tutorial, called "my own idea"', bn: 'টিউটোরিয়াল থেকে হুবহু বানানো ওয়েদার অ্যাপ, "নিজের আইডিয়া" বলে' }, ok: true },
          { text: { en: 'A small website for an uncle\'s pharmacy, with a link', bn: 'চাচার ফার্মেসির ছোট ওয়েবসাইট, লিংকসহ' } },
          { text: { en: 'A tutorial project, clearly marked "built while learning"', bn: 'একটা টিউটোরিয়াল প্রজেক্ট, স্পষ্ট লেখা "শেখার সময় বানানো"' } },
          { text: { en: 'A short note on what went wrong in a project and the fix', bn: 'একটা প্রজেক্টে কী ভুল হয়েছিল আর কীভাবে ঠিক করলেন, তার ছোট নোট' } }
        ],
        why: { en: 'Practice projects are fine when you label them honestly. Claiming someone else\'s work as your own is a lie, and recruiters often recognise famous tutorials.', bn: 'অনুশীলনের প্রজেক্ট সৎভাবে চিহ্নিত করলে কোনো সমস্যা নেই। অন্যের কাজ নিজের বলে দাবি করা মিথ্যা, আর রিক্রুটাররা জনপ্রিয় টিউটোরিয়াল প্রায়ই চিনে ফেলেন।' }
      };
    },
    (R) => {
      const who = R.person();
      return {
        kind: { en: 'What happens next?', bn: 'এরপর কী হবে?' },
        story: L({ en: '{who}\'s CV says "Fluent in Python", but {who} has only watched a few videos. In the interview, the first question is about Python.', bn: '{who}-এর সিভিতে লেখা "পাইথনে দক্ষ", অথচ {who} মাত্র কয়েকটা ভিডিও দেখেছেন। ইন্টারভিউয়ের প্রথম প্রশ্নই পাইথন নিয়ে।' }, { who }),
        ask: { en: 'What is the most likely result?', bn: 'সবচেয়ে সম্ভাব্য ফল কী?' },
        options: [
          { text: { en: 'The interviewer stops trusting the rest of the CV', bn: 'ইন্টারভিউয়ার সিভির বাকি কথাগুলোতেও আর ভরসা পান না' }, ok: true },
          { text: { en: 'The interviewer is impressed by the confidence', bn: 'আত্মবিশ্বাস দেখে ইন্টারভিউয়ার মুগ্ধ হন' } },
          { text: { en: 'Nothing changes, everyone exaggerates', bn: 'কিছুই হয় না, সবাই তো একটু বাড়িয়ে বলে' } }
        ],
        why: { en: '"Learning Python, built two small scripts" would have been true and still useful. An honest level gets you a fair chance. A false one ends the talk.', bn: '"পাইথন শিখছি, দুটো ছোট স্ক্রিপ্ট বানিয়েছি" লিখলে সত্যিও হতো, কাজেও লাগত। সৎভাবে নিজের লেভেল বললে ন্যায্য সুযোগ মেলে। মিথ্যা বললে কথা ওখানেই শেষ।' }
      };
    },
    (R) => {
      const who = R.person(); const cost = R.int(10, 30) * 100;
      return {
        kind: { en: 'Which is the better choice?', bn: 'কোনটা ভালো সিদ্ধান্ত?' },
        story: L({ en: '{who} wants more people to notice their design work this year.', bn: '{who} চান এ বছর আরও বেশি মানুষ তার ডিজাইনের কাজ খেয়াল করুক।' }, { who }),
        ask: { en: 'Which plan works best, and stays honest?', bn: 'কোন পরিকল্পনা সবচেয়ে কাজে দেবে, আবার সৎও থাকবে?' },
        options: [
          { text: { en: 'Post one short "what I learned" design tip every week', bn: 'প্রতি সপ্তাহে "যা শিখলাম" ধরনের একটা ছোট ডিজাইন টিপ পোস্ট করা' }, ok: true },
          { text: L({ en: 'Buy 5,000 followers for {c}', bn: '{c} দিয়ে ৫,০০০ ফলোয়ার কেনা' }, { c: money(cost) }) },
          { text: { en: 'Wait until the portfolio is perfect, then post everything at once', bn: 'পোর্টফোলিও নিখুঁত হওয়া পর্যন্ত অপেক্ষা, তারপর একবারে সব পোস্ট' } }
        ],
        why: { en: 'Small, steady posts that help others build real trust over time. Bought followers do not hire you and are easy to spot. Waiting for perfect usually means waiting forever.', bn: 'অন্যের উপকারে আসে এমন ছোট, নিয়মিত পোস্ট সময়ের সাথে আসল ভরসা তৈরি করে। কেনা ফলোয়ার আপনাকে কাজ দেয় না, আর সহজেই ধরা পড়ে। নিখুঁতের অপেক্ষা মানে সাধারণত অনন্ত অপেক্ষা।' }
      };
    },
    (R) => {
      const per = R.int(1, 3); const weeks = R.pick([12, 20, 26, 30, 40, 52]); const ans = per * weeks;
      return {
        type: 'number', kind: { en: 'Quick math', bn: 'চট করে হিসাব' },
        story: L({ en: 'You share {p} small lesson posts a week, for {w} weeks.', bn: 'আপনি সপ্তাহে {p}টা করে ছোট শিক্ষামূলক পোস্ট দেন, টানা {w} সপ্তাহ।' }, { p: per, w: weeks }),
        ask: { en: 'How many helpful posts will people find on your profile?', bn: 'আপনার প্রোফাইলে মানুষ কতগুলো কাজের পোস্ট পাবে?' },
        answer: ans, tolerance: 0,
        why: L({ en: '{p} × {w} = {a}. Each one is small, but together they show steady work, which is what a brand really is.', bn: '{p} × {w} = {a}। প্রতিটা ছোট, কিন্তু একসাথে এগুলো নিয়মিত কাজের প্রমাণ, আর ব্র্যান্ড আসলে এটাই।' }, { p: per, w: weeks, a: ans })
      };
    },
    (R) => {
      const who = R.person();
      return {
        kind: { en: 'Which fits the job?', bn: 'কোনটা কাজের সাথে মেলে?' },
        story: L({ en: '{who} is applying for a junior web developer role and can list three skills.', bn: '{who} জুনিয়র ওয়েব ডেভেলপার পদে আবেদন করছেন, তিনটা দক্ষতা লিখতে পারবেন।' }, { who }),
        ask: { en: 'Which three make the clearest profile?', bn: 'কোন তিনটা দিলে প্রোফাইল সবচেয়ে পরিষ্কার হয়?' },
        options: [
          { text: { en: 'HTML and CSS, JavaScript, spoken English', bn: 'এইচটিএমএল ও সিএসএস, জাভাস্ক্রিপ্ট, স্পোকেন ইংলিশ' }, ok: true },
          { text: { en: 'Cooking, cricket, photography', bn: 'রান্না, ক্রিকেট, ফটোগ্রাফি' } },
          { text: { en: 'Expert in everything, fast learner, team player', bn: 'সব কিছুতে এক্সপার্ট, দ্রুত শিখি, টিম প্লেয়ার' } }
        ],
        why: { en: 'Skills that match the job, and that you can show, tell the recruiter in seconds why you fit. Hobbies and vague words can go lower on the page.', bn: 'কাজের সাথে মেলে আর দেখাতে পারেন এমন দক্ষতাই রিক্রুটারকে কয়েক সেকেন্ডে বুঝিয়ে দেয় আপনি কেন উপযুক্ত। শখ আর অস্পষ্ট শব্দ পাতার নিচের দিকে রাখা যায়।' }
      };
    }
  ]
};
