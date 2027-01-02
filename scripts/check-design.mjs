// Fails when the live design values and DESIGN.md disagree, or when the page bypasses them.
import { readFileSync, readdirSync } from "node:fs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const doc = new Map([...read("DESIGN.md").matchAll(/^\| `(--[\w-]+)` \| `([^`]+)` \|/gm)].map(m => [m[1], m[2]]));
const css = new Map([...read("site/tokens.css").matchAll(/^(--[\w-]+):(.+);$/gm)].map(m => [m[1], m[2]]));
const errors = [];
if (!css.size) errors.push("No design values found in site/tokens.css");
for (const k of new Set([...doc.keys(), ...css.keys()]))
  if (doc.get(k) !== css.get(k)) errors.push(`${k}: DESIGN.md has ${doc.get(k) ?? "nothing"}, tokens.css has ${css.get(k) ?? "nothing"}`);
for (const m of read("site/motion.css").matchAll(/#[0-9a-f]{3,8}\b(?=[\s;,)])|\brgba?\(|font-size:(?!var\()[^;}]+/gi)) errors.push(`Colour or size written directly in site/motion.css: ${m[0]}`);
const html = read("site/index.html");
const style = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
for (const m of style.matchAll(/#[0-9a-f]{3,8}\b(?=[^{}]*[;}])/gi)) errors.push(`Colour written directly in index.html styles: ${m[0]}`);
for (const m of style.matchAll(/font-size:(?!var\()[^;}]+/g)) errors.push(`Size written directly in index.html styles: ${m[0]}`);
for (const m of html.matchAll(/var\((--[\w-]+)\)/g)) if (!css.has(m[1]) && !["--d", "--o", "--g"].includes(m[1])) errors.push(`Unknown design value: ${m[1]}`);
for (const f of readdirSync(new URL("../src/", import.meta.url), { recursive: true }).filter(f => /\.(tsx|css)$/.test(f))) {
  const code = read("src/" + f);
  for (const m of code.matchAll(/#[0-9a-f]{3,8}\b(?=["'\s;,)\]])|\brgba?\(/gi)) errors.push(`Colour written directly in src/${f}: ${m[0]}`);
  for (const m of code.matchAll(/font-size:(?!\s*var\()[^;}]+|text-\[[^\]]+\]|fontSize/g)) errors.push(`Size written directly in src/${f}: ${m[0]}`);
}
if (errors.length) { console.error("Design check failed:\n- " + errors.join("\n- ")); process.exit(1); }
console.log(`Design check passed: ${css.size} locked values match.`);
