// Progress kept in this browser only (localStorage). No account, no server.
const KEY = 'hfq:v1';
const blank = () => ({ stars: {}, played: {}, cleared: {}, at: null, lang: null, liked: false, profile: null });
let S = blank();
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = blank(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };

export const state = {
  get: () => S,
  stars: (id) => S.stars[id] || 0,
  setStars(id, n) { if (n > (S.stars[id] || 0)) S.stars[id] = n; S.played[id] = true; save(); },
  clear(zone) { S.cleared[zone] = true; save(); },
  setAt(id) { S.at = id; save(); },
  setLang(l) { S.lang = l; save(); },
  setLiked(v) { S.liked = v; save(); },
  profile: () => S.profile || 'student',
  setProfile(p) { S.profile = p === 'worker' ? 'worker' : 'student'; S.at = null; save(); },
  total: () => Object.values(S.stars).reduce((a, b) => a + b, 0),
  reset() { S = blank(); save(); }
};
