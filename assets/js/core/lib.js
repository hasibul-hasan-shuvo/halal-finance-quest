// Shared helpers: language, numbers in English or Bangla digits, text templates, random picks.

let lang = 'en';
export const getLang = () => lang;
export const setLang = (l) => { lang = l === 'bn' ? 'bn' : 'en'; document.documentElement.lang = lang; };

// t({en, bn}) -> the string for the current language. Plain strings and numbers pass through.
export function t(x) {
  if (x == null) return '';
  if (typeof x === 'string' || typeof x === 'number') return String(x);
  return x[lang] ?? x.en ?? '';
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const bnDigits = (s) => String(s).replace(/[0-9]/g, (d) => BN_DIGITS[d]);

// Indian grouping (1,00,000), the way taka amounts are written in Bangladesh.
function group(n) {
  const neg = n < 0; n = Math.abs(n);
  const [i, f] = String(Math.round(n * 100) / 100).split('.');
  let last3 = i.slice(-3), rest = i.slice(0, -3);
  if (rest) last3 = ',' + last3;
  const out = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + last3 + (f ? '.' + f : '');
  return (neg ? '−' : '') + out;
}
export const num = (n) => ({ en: group(n), bn: bnDigits(group(n)) });
export const money = (n) => ({ en: '৳' + group(n), bn: '৳' + bnDigits(group(n)) });
export const pct = (n) => ({ en: group(n) + '%', bn: bnDigits(group(n)) + '%' });

// L({en:'Pay {a} to {who}', bn:'...'}, {a: money(500), who: person}) -> {en, bn}
export function L(obj, vars = {}) {
  const out = {};
  for (const k of ['en', 'bn']) {
    out[k] = String(obj[k] ?? obj.en).replace(/\{(\w+)\}/g, (_, name) => {
      const v = vars[name];
      if (v == null) return '{' + name + '}';
      if (typeof v === 'number') return k === 'bn' ? bnDigits(group(v)) : group(v);
      if (typeof v === 'string') return v;
      return v[k] ?? v.en;
    });
  }
  return out;
}

// Random helpers for challenges, so every try has new names and amounts.
export const R = {
  int(a, b, step = 1) { const n = Math.floor((b - a) / step) + 1; return a + step * Math.floor(Math.random() * n); },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  chance(p) { return Math.random() < p; },
  person(not) {
    const all = PEOPLE.filter((p) => !not || (Array.isArray(not) ? !not.includes(p) : p !== not));
    return all[Math.floor(Math.random() * all.length)];
  }
};

export const PEOPLE = [
  { en: 'Rafi', bn: 'রাফি' }, { en: 'Nadia', bn: 'নাদিয়া' }, { en: 'Tanvir', bn: 'তানভীর' }, { en: 'Rina', bn: 'রিনা' },
  { en: 'Sabbir', bn: 'সাব্বির' }, { en: 'Mitu', bn: 'মিতু' }, { en: 'Arif', bn: 'আরিফ' }, { en: 'Sumaiya', bn: 'সুমাইয়া' },
  { en: 'Fahim', bn: 'ফাহিম' }, { en: 'Tasnim', bn: 'তাসনিম' }, { en: 'Imran', bn: 'ইমরান' }, { en: 'Lamia', bn: 'লামিয়া' },
  { en: 'Junaid', bn: 'জুনায়েদ' }, { en: 'Farzana', bn: 'ফারজানা' }, { en: 'Mahin', bn: 'মাহিন' }, { en: 'Anika', bn: 'আনিকা' }
];
