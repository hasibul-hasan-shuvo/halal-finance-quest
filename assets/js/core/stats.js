// Anonymous play stats sent to Umami, the same no-cookie counter as hasibulshuvo.com/learn.
// Only runs on hasibulshuvo.com, respects Do Not Track, and sends no personal data.
const UMAMI_ID = '84076794-ade9-499c-9aad-437fde3744b2';
const HOST = 'hasibulshuvo.com';
const live = UMAMI_ID && typeof location !== 'undefined' && (location.hostname === HOST || location.hostname === 'www.' + HOST);
const queue = [];
if (live) {
  const s = document.createElement('script');
  s.defer = true; s.src = 'https://cloud.umami.is/script.js';
  s.setAttribute('data-website-id', UMAMI_ID);
  s.setAttribute('data-domains', HOST + ',www.' + HOST);
  s.setAttribute('data-do-not-track', 'true');
  s.setAttribute('data-exclude-search', 'true');
  s.onload = () => { queue.splice(0).forEach(([n, d]) => window.umami && window.umami.track(n, d)); };
  document.head.appendChild(s);
}
export function track(name, data = {}) {
  const d = Object.assign({ guide: 'halal-finance-quest' }, data);
  if (!live) return;
  if (window.umami && window.umami.track) window.umami.track(name, d); else queue.push([name, d]);
}
