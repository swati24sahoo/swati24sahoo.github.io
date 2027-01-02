// Fails when a built page has no sharing picture, or names one that does not exist.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
const out = new URL("../out/", import.meta.url);
const pages = readdirSync(out, { recursive: true }).filter(f => /(^|[\\/])index\.html$/.test(f) && !/(_not-found|404)/.test(f));
const errors = [];
for (const page of pages) {
  const image = readFileSync(new URL(page, out), "utf8").match(/property="og:image" content="https:\/\/swatisahoo\.com\/([^"]+)"/)?.[1];
  if (!image) errors.push(`${page} has no sharing picture`);
  else if (!existsSync(new URL(image, out))) errors.push(`${page} needs ${image}: run npm run share`);
  else if (statSync(new URL(image, out)).size > 600_000) errors.push(`${image} is over 600 KB, too large for WhatsApp`);
}
if (errors.length) { console.error("Sharing check failed:\n- " + errors.join("\n- ")); process.exit(1); }
console.log(`Sharing check passed: ${pages.length} pages have a picture.`);
