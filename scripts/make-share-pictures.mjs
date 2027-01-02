// Draws the pictures shown when a link is shared, into public/share/. Run it after changing colours or case-study wording:
//   npm install --no-save playwright && npx playwright install chromium && npm run share
// Colours come from site/tokens.css, the drawing from site/index.html, and the words from src/content/.
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { zepto } from "../src/content/zepto.ts";
import { insights } from "../src/content/insights.ts";

const companies = [zepto]; // Add each new company here too. The build fails if a page's picture is missing.
const { chromium } = createRequire(import.meta.url)("playwright");
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const out = new URL("../public/share/", import.meta.url);
const home = read("site/index.html");
const scene = home.match(/<svg class="scene"[\s\S]*?<\/svg>/)[0].replace("xMaxYMax", "xMidYMax").replace('viewBox="-480 0 1200 600"', 'viewBox="148 50 424 550"');
const headline = home.match(/<h1>(.*?)<\/h1>/)[1];
const tags = { reported: "Reported", "model-estimate": "Model / Estimate", hypothesis: "Hypothesis" };

const css = `${read("site/tokens.css")}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;position:relative;overflow:hidden;background:var(--green);color:var(--white);font:400 30px/1.35 var(--font-body)}
.orb{position:absolute;border-radius:50%}
.say{position:absolute;inset:60px auto 56px 64px;width:620px;display:flex;flex-direction:column}
.who{font:700 38px/1.1 var(--font-head);letter-spacing:-.02em}
.kind{align-self:flex-start;background:var(--lime);color:var(--deep);border-radius:var(--radius-pill);padding:8px 24px;font-weight:600;font-size:28px}
h1{font:700 70px/1.04 var(--font-head);letter-spacing:-.03em;margin:auto 0;text-wrap:balance}
.name{font-size:94px;line-height:.98;margin:24px 0 18px}
.point{color:var(--lime);font-size:34px;line-height:1.3;text-wrap:balance}
.foot{margin-top:auto;padding-top:20px;font-size:24px;line-height:1.35;text-wrap:balance}.foot b{font:700 30px/1.3 var(--font-head);display:block}
.site{color:var(--lime);font-weight:600;font-size:30px}
.art{position:absolute;inset:0 0 0 auto;width:470px;overflow:hidden;border-radius:56px 0 0 56px}
.art svg{width:100%;height:100%;display:block}
.thing{display:none}.tap{display:block}.t{font:600 22px var(--font-body);text-anchor:middle;fill:var(--deep)}.t.l{text-anchor:end}
.card{position:absolute;right:56px;top:50%;translate:0 -50%;width:400px;background:var(--glass-figure);color:var(--deep);border:1px solid var(--glass-edge);border-radius:var(--radius-large);padding:40px 36px;backdrop-filter:var(--glass-blur);box-shadow:var(--card-shadow)}
.card b{display:block;font:700 72px/1.05 var(--font-head);letter-spacing:-.03em}.card p{margin:12px 0 26px}
.tag{display:inline-block;border:2px solid;border-radius:10px;padding:5px 14px;font-weight:600;font-size:24px}.model-estimate{border-style:dashed}.hypothesis{border-style:dotted}
.line{list-style:none;display:grid;gap:30px;position:relative;font:700 38px/1 var(--font-head);letter-spacing:-.02em}
.line:before{content:"";position:absolute;left:14px;top:20px;bottom:20px;width:6px;background:var(--green)}
.line li{display:flex;align-items:center;gap:24px;position:relative}.line li:before{content:"";flex:none;width:34px;height:34px;border-radius:50%;background:var(--coral);border:7px solid var(--green)}`;

const orbs = `<i class="orb" style="width:620px;height:620px;right:-130px;top:-190px;background:var(--mid)"></i><i class="orb" style="width:330px;height:330px;right:-90px;bottom:-130px;background:var(--coral)"></i>`;
const caseStudy = ({ kind, name, point, card, company }) => `${orbs}<div class="say"><span class="kind">${kind}</span><h1 class="name">${name}</h1><p class="point">${point}</p>
<p class="foot"><b>Swati Sahoo</b>Independent analysis. Not affiliated with or endorsed by ${company}.</p></div><div class="card">${card}</div>`;

const pictures = {
  home: `<div class="say"><p class="who">Swati Sahoo</p><h1>${headline}</h1><p class="site">swatisahoo.com</p></div><div class="art">${scene}</div>`,
};
for (const c of companies) {
  pictures[c.slug] = caseStudy({ company: c.name, kind: "Product strategy", name: `${c.name} case studies`, point: c.title, card: `<ol class="line">${c.studies.map(s => `<li>${s.name}</li>`).join("")}</ol>` });
  for (const s of c.studies) pictures[`${c.slug}-${s.slug}`] = caseStudy({
    company: c.name, kind: `${c.name} case study`, name: s.name, point: s.title,
    card: `<b>${s.card.figure}</b><p>${s.card.label}</p><span class="tag ${s.card.source}">${tags[s.card.source]}</span>`,
  });
}

const article = (name, point, size) => `${orbs}<div class="say" style="width:940px"><span class="kind">Insights on payments</span><h1 style="font-size:${size}px;margin:28px 0 20px">${name}</h1><p class="point">${point}</p><p class="foot"><b>Swati Sahoo</b>swatisahoo.com</p></div>`;
pictures.insights = article("UPI, NCMC and payment products", "Short articles, with a decision and a trade-off in each.", 76);
for (const a of insights) pictures[`insight-${a.slug}`] = article(a.title, a.point, 66);

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
await Promise.all(Object.entries(pictures).map(async ([name, body]) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;600&display=block"><style>${css}</style>${body}`, { waitUntil: "networkidle" });
  const problem = await page.evaluate(async () => {
    await document.fonts.ready;
    if (![...document.fonts].some(f => f.family.includes("Inter Tight") && f.status === "loaded")) return "the site's fonts did not load";
    const say = document.querySelector(".say");
    if (say.scrollHeight > say.clientHeight || say.scrollWidth > say.clientWidth) return "the words do not fit";
  });
  if (problem) throw new Error(`${name}: ${problem}`);
  await page.screenshot({ path: new URL(`${name}.png`, out).pathname });
}));
await browser.close();
console.log(`Drew ${Object.keys(pictures).length} sharing pictures`);
