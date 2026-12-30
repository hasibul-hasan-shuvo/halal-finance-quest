// The road: zones and stops in order. Each stop's game lives in assets/js/stops/<id>.js.
export const ZONES = [
  { id: 'paycheck', color: 'mint', name: { en: 'Your paycheck', bn: 'আপনার বেতন' }, tag: { en: 'Make your salary work', bn: 'বেতনকে কাজে লাগান' } },
  { id: 'campus', color: 'mint', name: { en: 'Campus', bn: 'ক্যাম্পাস' }, tag: { en: 'Know your money', bn: 'নিজের টাকাকে চিনুন' } },
  { id: 'skills', color: 'sky', name: { en: 'Skill street', bn: 'দক্ষতার গলি' }, tag: { en: 'Earn more, the halal way', bn: 'হালাল পথে বেশি আয়' } },
  { id: 'market', color: 'amber', name: { en: 'Halal market', bn: 'হালাল বাজার' }, tag: { en: 'The rules of halal money', bn: 'হালাল অর্থের নিয়ম' } },
  { id: 'hill', color: 'violet', name: { en: 'Investor hill', bn: 'বিনিয়োগের পাহাড়' }, tag: { en: 'Grow it', bn: 'সম্পদ বাড়ান' } },
  { id: 'city', color: 'coral', name: { en: 'Builder city', bn: 'উদ্যোক্তার শহর' }, tag: { en: 'Build a business', bn: 'ব্যবসা গড়ুন' } },
  { id: 'career', color: 'coral', name: { en: 'Career and side business', bn: 'ক্যারিয়ার ও পাশের ব্যবসা' }, tag: { en: 'Grow your income, build something', bn: 'আয় বাড়ান, নিজের কিছু গড়ুন' } },
  { id: 'gate', color: 'gold', name: { en: 'Freedom gate', bn: 'স্বাধীনতার দরজা' }, tag: { en: 'The finish line', bn: 'শেষ গন্তব্য' } }
];

// kind: stop | boss | final. This list is the student road; setRoad() below rebuilds STOPS in place for each road.
const BASE = [
  { id: 'where-money-goes', zone: 'campus', min: 4, title: { en: 'Where does my money go?', bn: 'আমার টাকা যায় কোথায়?' }, game: { en: 'Tap through a month of spending and see what a small daily habit really costs.', bn: 'এক মাসের খরচ ঘেঁটে দেখুন, ছোট একটা রোজকার অভ্যাসের আসল দাম কত।' } },
  { id: 'need-or-want', zone: 'campus', min: 3, title: { en: 'Need or want?', bn: 'দরকার, নাকি শখ?' }, game: { en: 'Sort everyday things into need or want before the timer runs out.', bn: 'সময় শেষ হওয়ার আগে রোজকার জিনিসগুলো দরকার আর শখে ভাগ করুন।' } },
  { id: 'budget', zone: 'campus', min: 5, title: { en: 'Build your budget', bn: 'নিজের বাজেট বানান' }, game: { en: 'Split a monthly allowance with sliders, then watch the month play out.', bn: 'স্লাইডার দিয়ে মাসের হাতখরচ ভাগ করুন, তারপর দেখুন মাসটা কেমন যায়।' } },
  { id: 'emergency-fund', zone: 'campus', min: 5, title: { en: 'Emergency fund', bn: 'বিপদের দিনের সঞ্চয়' }, game: { en: 'Life deals you surprise cards. Is your cushion big enough?', bn: 'জীবন হঠাৎ কিছু কার্ড দেবে। আপনার সঞ্চয় কি যথেষ্ট?' } },
  { id: 'boss-campus', zone: 'campus', kind: 'boss', min: 5, title: { en: 'Campus challenge', bn: 'ক্যাম্পাস চ্যালেঞ্জ' }, game: { en: 'Five random challenges from this zone. Get 4 right to clear it.', bn: 'এই জোনের ৫টি এলোমেলো চ্যালেঞ্জ। ৪টি ঠিক হলে জোন পার।' } },

  { id: 'skills', zone: 'skills', min: 4, title: { en: 'Skills are your first asset', bn: 'দক্ষতাই আপনার প্রথম সম্পদ' }, game: { en: 'Pick what to learn this year and watch your income ladder move.', bn: 'এ বছর কী শিখবেন বেছে নিন, আর দেখুন আয়ের সিঁড়ি কীভাবে বদলায়।' } },
  { id: 'halal-income', zone: 'skills', min: 4, title: { en: 'Is this income halal?', bn: 'এই আয় কি হালাল?' }, game: { en: 'Sort jobs and side gigs into halal, avoid, or ask a scholar.', bn: 'চাকরি আর পার্টটাইম কাজগুলো হালাল, বাদ দিন, নাকি আলেমকে জিজ্ঞেস করুন, এভাবে ভাগ করুন।' } },
  { id: 'personal-brand', zone: 'skills', min: 5, title: { en: 'Your personal brand', bn: 'আপনার পার্সোনাল ব্র্যান্ড' }, game: { en: 'Build a profile card and see what a recruiter notices first.', bn: 'একটা প্রোফাইল কার্ড বানান, দেখুন রিক্রুটার প্রথমে কী খেয়াল করেন।' } },
  { id: 'first-salary', zone: 'skills', min: 4, title: { en: 'Your first salary', bn: 'প্রথম বেতন' }, game: { en: 'Plan your first pay: family, saving, giving and spending.', bn: 'প্রথম বেতনের পরিকল্পনা: পরিবার, সঞ্চয়, দান আর খরচ।' } },
  { id: 'boss-skills', zone: 'skills', kind: 'boss', min: 5, title: { en: 'Skill street challenge', bn: 'দক্ষতার গলির চ্যালেঞ্জ' }, game: { en: 'Five random challenges from this zone. Get 4 right to clear it.', bn: 'এই জোনের ৫টি এলোমেলো চ্যালেঞ্জ। ৪টি ঠিক হলে জোন পার।' } },

  { id: 'riba', zone: 'market', min: 5, title: { en: 'Why riba is out', bn: 'সুদ কেন নয়' }, game: { en: 'Watch a card debt grow month by month, and see why Islam closes that door.', bn: 'কার্ডের ঋণ মাসে মাসে কীভাবে বাড়ে দেখুন, আর বুঝুন ইসলাম কেন এই দরজা বন্ধ করেছে।' } },
  { id: 'qard-hasan', zone: 'market', min: 5, title: { en: 'Qard hasan: the good loan', bn: 'কর্জে হাসানা: উত্তম ঋণ' }, game: { en: 'Lend to a friend in need with no extra, and handle the hard month together.', bn: 'বিপদে পড়া বন্ধুকে বাড়তি ছাড়া ধার দিন, কঠিন মাসটা একসাথে সামলান।' } },
  { id: 'sadaqah', zone: 'market', min: 5, title: { en: 'Giving moves the economy', bn: 'দান অর্থনীতিকে সচল রাখে' }, game: { en: 'Follow one gift of taka as it travels through a town.', bn: 'একটি দানের টাকা কীভাবে পুরো এলাকায় ঘুরে বেড়ায়, তা অনুসরণ করুন।' } },
  { id: 'zakat', zone: 'market', min: 5, title: { en: 'Zakat', bn: 'যাকাত' }, game: { en: 'Count what you own against the nisab and work out your zakat.', bn: 'আপনার সম্পদ নিসাবের সাথে মিলিয়ে যাকাতের হিসাব করুন।' } },
  { id: 'mudaraba', zone: 'market', min: 5, title: { en: 'Mudaraba', bn: 'মুদারাবা' }, game: { en: 'You bring the money, a friend brings the skill. Pick a share and roll a season.', bn: 'আপনি টাকা দিন, বন্ধু দিক দক্ষতা। লাভের ভাগ ঠিক করে একটা মৌসুম চালান।' } },
  { id: 'musharaka', zone: 'market', min: 5, title: { en: 'Musharaka', bn: 'মুশারাকা' }, game: { en: 'Both partners bring money. See how profit and loss are shared.', bn: 'দুই অংশীদারই টাকা আনেন। দেখুন লাভ আর লোকসান কীভাবে ভাগ হয়।' } },
  { id: 'murabaha-ijarah', zone: 'market', min: 5, title: { en: 'Murabaha and ijarah', bn: 'মুরাবাহা ও ইজারা' }, game: { en: 'Get a laptop by cost-plus sale or by renting, and compare with a loan.', bn: 'লাভসহ বিক্রি বা ভাড়ার মাধ্যমে ল্যাপটপ নিন, আর সুদের ঋণের সাথে তুলনা করুন।' } },
  { id: 'boss-market', zone: 'market', kind: 'boss', min: 6, title: { en: 'Halal market challenge', bn: 'হালাল বাজারের চ্যালেঞ্জ' }, game: { en: 'Five random challenges from this zone. Get 4 right to clear it.', bn: 'এই জোনের ৫টি এলোমেলো চ্যালেঞ্জ। ৪টি ঠিক হলে জোন পার।' } },

  { id: 'before-invest', zone: 'hill', min: 4, title: { en: 'Before you invest', bn: 'বিনিয়োগের আগে' }, game: { en: 'Set a goal, a time and your risk. Find out if you are ready.', bn: 'লক্ষ্য, সময় আর ঝুঁকি ঠিক করুন। দেখুন আপনি তৈরি কি না।' } },
  { id: 'shares', zone: 'hill', min: 5, title: { en: 'What is a share?', bn: 'শেয়ার আসলে কী?' }, game: { en: 'Own a slice of a tea stall and watch its profit and price move.', bn: 'একটা চায়ের দোকানের অংশীদার হন, দেখুন লাভ আর দাম কীভাবে ওঠানামা করে।' } },
  { id: 'screening', zone: 'hill', min: 5, title: { en: 'Shariah screening', bn: 'শরিয়াহ স্ক্রিনিং' }, game: { en: 'Screen made-up listed companies: their business, debt and interest income.', bn: 'কাল্পনিক কোম্পানিগুলো যাচাই করুন: তাদের ব্যবসা, ঋণ আর সুদের আয়।' } },
  { id: 'not-gambling', zone: 'hill', min: 5, title: { en: 'Investing, not gambling', bn: 'বিনিয়োগ, জুয়া নয়' }, game: { en: 'A patient investor against a quick trader. Spot where it turns into maysir.', bn: 'ধৈর্যশীল বিনিয়োগকারী বনাম দ্রুত ট্রেডার। কোথায় তা জুয়া হয়ে যায়, ধরুন।' } },
  { id: 'boss-hill', zone: 'hill', kind: 'boss', min: 5, title: { en: 'Investor hill challenge', bn: 'বিনিয়োগ পাহাড়ের চ্যালেঞ্জ' }, game: { en: 'Five random challenges from this zone. Get 4 right to clear it.', bn: 'এই জোনের ৫টি এলোমেলো চ্যালেঞ্জ। ৪টি ঠিক হলে জোন পার।' } },

  { id: 'problem-hunt', zone: 'city', min: 5, title: { en: 'Hunt a problem', bn: 'সমস্যা খুঁজুন' }, game: { en: 'Walk a market street, spot what annoys people and score each problem.', bn: 'বাজারের রাস্তায় হাঁটুন, মানুষের ঝামেলাগুলো খুঁজে প্রতিটির নম্বর দিন।' } },
  { id: 'test-idea', zone: 'city', min: 5, title: { en: 'Test the idea cheaply', bn: 'কম খরচে আইডিয়া যাচাই' }, game: { en: 'Talk to people, take a pre-order and run a small test before spending big.', bn: 'বড় খরচের আগে মানুষের সাথে কথা বলুন, অগ্রিম অর্ডার নিন, ছোট পরীক্ষা চালান।' } },
  { id: 'run-halal', zone: 'city', min: 5, title: { en: 'Run it the halal way', bn: 'হালাল পথে ব্যবসা চালান' }, game: { en: 'Fair prices, honest weights, clean records. Handle the tricky customer moments.', bn: 'ন্যায্য দাম, সঠিক মাপ, পরিষ্কার হিসাব। কঠিন মুহূর্তগুলো সামলান।' } },
  { id: 'boss-city', zone: 'city', kind: 'boss', min: 5, title: { en: 'Builder city challenge', bn: 'উদ্যোক্তার শহরের চ্যালেঞ্জ' }, game: { en: 'Five random challenges from this zone. Get 4 right to clear it.', bn: 'এই জোনের ৫টি এলোমেলো চ্যালেঞ্জ। ৪টি ঠিক হলে জোন পার।' } },

  { id: 'freedom', zone: 'gate', kind: 'final', min: 5, title: { en: 'Your freedom number', bn: 'আপনার স্বাধীনতার সংখ্যা' }, game: { en: 'Find when halal income from what you own can cover your costs, and take your badge.', bn: 'কবে আপনার সম্পদের হালাল আয় দিয়ে খরচ চলবে, তা বের করুন, আর ব্যাজ নিন।' } }
];

BASE.push(
  { id: 'boss-paycheck', zone: 'paycheck', kind: 'boss', min: 5, title: { en: 'Paycheck challenge', bn: 'বেতনের চ্যালেঞ্জ' }, game: { en: 'Five random challenges from this zone. Get 4 right to clear it.', bn: 'এই জোনের ৫টি এলোমেলো চ্যালেঞ্জ। ৪টি ঠিক হলে জোন পার।' } },
  { id: 'boss-career', zone: 'career', kind: 'boss', min: 5, title: { en: 'Career and business challenge', bn: 'ক্যারিয়ার ও ব্যবসার চ্যালেঞ্জ' }, game: { en: 'Five random challenges from this zone. Get 4 right to clear it.', bn: 'এই জোনের ৫টি এলোমেলো চ্যালেঞ্জ। ৪টি ঠিক হলে জোন পার।' } }
);
export const INFO = Object.fromEntries(BASE.map((s) => [s.id, s]));

// Two roads. Students start on campus; people with a job start with their paycheck.
export const ROADS = {
  student: [
    ['campus', ['where-money-goes', 'need-or-want', 'budget', 'emergency-fund', 'boss-campus']],
    ['skills', ['skills', 'halal-income', 'personal-brand', 'first-salary', 'boss-skills']],
    ['market', ['riba', 'qard-hasan', 'sadaqah', 'zakat', 'mudaraba', 'musharaka', 'murabaha-ijarah', 'boss-market']],
    ['hill', ['before-invest', 'shares', 'screening', 'not-gambling', 'boss-hill']],
    ['city', ['problem-hunt', 'test-idea', 'run-halal', 'boss-city']],
    ['gate', ['freedom']]
  ],
  worker: [
    ['paycheck', ['first-salary', 'where-money-goes', 'budget', 'emergency-fund', 'need-or-want', 'boss-paycheck']],
    ['market', ['riba', 'qard-hasan', 'sadaqah', 'zakat', 'mudaraba', 'musharaka', 'murabaha-ijarah', 'boss-market']],
    ['hill', ['before-invest', 'shares', 'screening', 'not-gambling', 'boss-hill']],
    ['career', ['skills', 'halal-income', 'personal-brand', 'problem-hunt', 'test-idea', 'run-halal', 'boss-career']],
    ['gate', ['freedom']]
  ]
};

export const STOPS = [];
export function setRoad(profile) {
  const road = ROADS[profile] || ROADS.student;
  STOPS.length = 0;
  let n = 0;
  for (const [zone, ids] of road) for (const id of ids) {
    const s = { ...INFO[id], zone, kind: INFO[id].kind || 'stop' };
    if (s.kind === 'stop') s.n = ++n;
    STOPS.push(s);
  }
  return STOPS;
}
export const zonesOnRoad = () => ZONES.filter((z) => STOPS.some((s) => s.zone === z.id));
let saved = null;
try { saved = JSON.parse(localStorage.getItem('hfq:v1') || '{}').profile; } catch (e) { saved = null; }
setRoad(saved);

export const LEVELS = [
  { at: 0, name: { en: 'Student', bn: 'শিক্ষার্থী' } },
  { at: 12, name: { en: 'Saver', bn: 'সঞ্চয়ী' } },
  { at: 26, name: { en: 'Earner', bn: 'উপার্জনকারী' } },
  { at: 42, name: { en: 'Investor', bn: 'বিনিয়োগকারী' } },
  { at: 58, name: { en: 'Builder', bn: 'উদ্যোক্তা' } },
  { at: 72, name: { en: 'Free', bn: 'স্বাধীন' } }
];
