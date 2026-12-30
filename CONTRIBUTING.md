# How a stop is built

Halal Finance Quest is a static site: plain HTML, CSS and JavaScript modules, no build step and no server.
Open `index.html` through any static server (for example `npx serve .`) to try it.

## Files

- `assets/js/data/zones.js` — the zones, each stop's title and one-line game, and the two roads (`ROADS.student`, `ROADS.worker`) that put stops in order.
- `assets/js/data/sources.js` — every hadith and Quran verse shown, copied word for word from a published translation, with its link.
- `assets/js/stops/<id>.js` — one file per stop. The map loads it only when the stop is opened.
- `assets/js/core/` — the engine: `lib.js` (language, numbers, random helpers), `ui.js` (small UI kit), `checks.js` (challenge cards).

## A stop module

```js
import { h, panel, area, pills, range, bar, stats, say, bubble, sorter } from '../core/ui.js';
import { L, money, num, pct, t } from '../core/lib.js';

export default {
  id: 'emergency-fund',              // same as the file name and the id in zones.js
  sources: ['emergency_year'],       // ids from sources.js, shown as cards under "Learn"
  scholar: false,                    // true adds "scholars differ on details, ask a qualified scholar"
  story: { en: '...', bn: '...' },   // 1 to 3 sentences that set the scene
  play(root, api) {                  // build the game into root
    // ... call api.done() once the player has really played (first star)
  },
  learn: { en: '<p>...</p>', bn: '<p>...</p>' },  // short explanation with the proper name in <b>
  checks: [ (R) => ({ ... }), ... ]  // at least 4 challenge templates, see below
};
```

`story` can also be a function of the road, `(profile) => ({ en, bn })`, and `api.profile` is `'student'` or `'worker'`,
so a stop can use an allowance for students and a salary for job holders.

All text is `{ en, bn }`. The page re-renders the stop when the language changes, so read the language
only through `t()` and the kit.

### UI kit (`core/ui.js`)

- `h(tag, props, ...children)` builds an element. Children can be strings, `{en, bn}`, nodes or arrays.
  `onClick` and other `on*` props add listeners. `class`, `style` (object) and attributes work as expected.
- `area(() => nodes)` makes a box you can redraw with `box.draw()` after state changes.
- `pills({ options: [{ value, label }], value, onChange, cols })` single-choice buttons.
- `range({ label, min, max, step, value, fmt: (v) => text, onInput })` slider with a live value.
- `bar({ label, value, frac, tone })` progress bar. Tones: `mint`, `sky`, `amber`, `coral`, `violet`.
- `stats([{ label, value, tone }])` big number tiles.
- `say(ok, text)` feedback line: `true` green, `false` red, `null` neutral.
- `bubble(text, who)` a story line from a character.
- `sorter({ items: [{ label, bin, why }], bins: [{ id, label }], onDone(right, total) })` tap-to-sort game.
- `icon(name)`, `confetti()`.

CSS helpers you can use on your own elements: `stack` (vertical gap), `row` (horizontal, wraps), `grid2` / `grid3`
(columns that stack on phones), `step` (a numbered instruction line), `big` with `ok` / `bad`, `muted`, `tile`
(a small card), `btn` and `btn primary`, `m` (monospace numbers), `chipx ok|bad`.

### Numbers and text (`core/lib.js`)

- `money(12000)` gives `{ en: '৳12,000', bn: '৳১২,০০০' }`. `num()` and `pct()` work the same way.
- `L({ en: 'Pay {a} to {who}', bn: '{who}-কে {a} দিন' }, { a: money(500), who: person })` fills both languages.
  Values can be `{en, bn}`, numbers (Bangla digits added for you) or plain strings.
- `R.int(a, b, step)`, `R.pick(list)`, `R.shuffle(list)`, `R.chance(p)`, `R.person(notThisOne)` (a name in both languages).

### Challenges (`checks`)

Each template gets `R` and returns a fresh challenge, so names and amounts change on every try.
They are drawn at random: 2 at the end of the stop, 5 from the whole zone in the zone challenge.
Make them about situations, not definitions: "which deal is this?", "spot the problem", "what happens next?",
"quick math".

```js
(R) => ({
  kind: { en: 'Spot the problem', bn: 'সমস্যাটা ধরুন' },
  story: { en: '...', bn: '...' },     // optional scene
  ask: { en: '...', bn: '...' },
  options: [{ text: { en, bn }, ok: true }, { text: { en, bn } }, { text: { en, bn } }],  // shuffled
  why: { en: '...', bn: '...' }        // shown after answering, right or wrong
})
// or a number answer:
(R) => ({ type: 'number', prefix: '৳', kind, story, ask, answer: 6300, tolerance: 1, why })
```

## Rules for content

1. **No interest products as advice.** Never suggest bank interest, DPS, FDR, savings certificates or credit cards
   as a way to save or grow money. They may appear only as something to recognise and avoid.
2. **No made-up religious text.** Quran verses and hadith come only from `sources.js`, which holds the published
   translation word for word with its link. Don't quote, paraphrase or summarise what a verse or hadith says in
   your own text. You may point to one ("the hadith below is about planning for your family") and list its id in
   `sources`.
3. **No fatwas.** Explain the widely agreed basics. Where scholars differ, say so and set `scholar: true`.
   Sort only clear cases into "avoid"; anything debated goes to "ask a scholar".
4. **Real numbers for Bangladesh**, in taka, for students and first jobs. Say plainly that this is education,
   not personal financial advice, where it matters.
5. **Bangla is written, not translated word by word.** Natural, warm and clear, using আপনি.
6. Every stop works on a phone and on a desktop, and with a keyboard.
