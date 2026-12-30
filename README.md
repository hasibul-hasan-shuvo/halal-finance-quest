# Halal Finance Quest

A free, game-like guide to halal personal finance for students and early job holders, in English and Bangla.
Pick your road first: students start on Campus, people with a job start with their paycheck.
Then walk the road stop by stop, play a small money game at each, learn the proper name for what you just did,
and answer random challenges to earn stars.

**Play:** https://hasibulshuvo.com/halal-finance-quest/ · part of [Hasibul Hasan's free guides](https://hasibulshuvo.com/learn/)

**Student road**

| Zone | Stops |
| --- | --- |
| Campus: know your money | Where does my money go? · Need or want? · Build your budget · Emergency fund |
| Skill street: earn more, the halal way | Skills are your first asset · Is this income halal? · Your personal brand · Your first salary |
| Halal market: the rules of halal money | Why riba is out · Qard hasan · Giving moves the economy · Zakat · Mudaraba · Musharaka · Murabaha and ijarah |
| Investor hill: grow it | Before you invest · What is a share? · Shariah screening · Investing, not gambling |
| Builder city: build a business | Hunt a problem · Test the idea cheaply · Run it the halal way |
| Freedom gate | Your freedom number and badge |

**Job holder road**

| Zone | Stops |
| --- | --- |
| Your paycheck: make your salary work | Your first salary · Where does my money go? · Build your budget · Emergency fund · Need or want? |
| Halal market and Investor hill | The same stops as on the student road |
| Career and side business | Skills are your first asset · Is this income halal? · Your personal brand · Hunt a problem · Test the idea cheaply · Run it the halal way |
| Freedom gate | Your freedom number and badge |

Stars are kept per stop, so switching roads keeps them. Each zone ends with five challenges drawn at random from that zone, with new names and numbers on every try.

## Principles

- **Halal only.** No interest products are ever suggested. Bank interest, DPS, FDR, savings certificates and credit cards appear only as things to recognise and avoid.
- **No made-up religious text.** Every hadith and Quran verse is copied word for word from a published translation, with a link to the source. Only hadith graded sahih or hasan are used. See the in-game sources page.
- **No fatwas.** The game explains widely agreed basics and says where scholars differ. For a ruling on your own situation, ask a qualified scholar.
- **Education, not personal financial advice.** Numbers are realistic examples for Bangladesh, in taka.

## How it works

Plain HTML, CSS and JavaScript modules. No build step, no framework, no server, no account.
Progress is kept in the browser's localStorage. Visits are counted anonymously with Umami (no cookies) on hasibulshuvo.com only.

Run it locally with any static server, for example:

```sh
npx serve .
```

Then open the address it prints. Opening `index.html` straight from the file system won't work, because browsers block modules there.

To add or change a stop, read [CONTRIBUTING.md](CONTRIBUTING.md).

## Sources

- English hadith: [sunnah.com](https://sunnah.com). Bangla hadith: [hadithbd.com](https://www.hadithbd.com) and [hadeethenc.com](https://hadeethenc.com).
- Quran: Saheeh International (English) and Taisirul Quran (Bangla), via [quran.com](https://quran.com).
- These translations belong to their publishers and are quoted with links. The MIT licence below covers the code and the original lesson text only.

## Licence

Code and original text: MIT, see [LICENSE](LICENSE).
