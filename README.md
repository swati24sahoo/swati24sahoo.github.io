# swatisahoo.com

Swati Sahoo's portfolio website.

- `site/` is the home page, in plain HTML.
- `src/` is the case-study pages, built with Next.js. Page text and figures live in `src/content/`.
- `DESIGN.md` is the locked design: colours, fonts, sizes and glass effect.
- `node scripts/check-design.mjs` checks the site against it. This also runs before every publish.
- `npm ci`, then `npm run build` puts the whole website in `out/`. `npm run preview` opens it locally.
