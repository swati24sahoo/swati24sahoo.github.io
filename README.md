# swatisahoo.com

Swati Sahoo's portfolio website.

- `site/` is the home page, in plain HTML. `site/motion.css` and `site/motion.js` hold the card layout and animation for every page.
- `src/` is the case-study pages, built with Next.js. Page text and figures live in `src/content/`.
  - To add a case study, add a `Study` to the company's `studies` list, such as in `src/content/zepto.ts`.
  - To add a company, write its file in `src/content/` and list it in `companies.ts`. Its pages, cards and links are built from that.
- `DESIGN.md` is the locked design: colours, fonts, sizes and glass effect.
- `node scripts/check-design.mjs` checks the site against it. This also runs before every publish.
- `npm ci`, then `npm run build` puts the whole website in `out/`. `npm run preview` opens it locally.
