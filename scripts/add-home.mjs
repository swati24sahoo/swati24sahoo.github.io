// The home page is plain HTML in site/. Copy it next to the exported case-study pages.
import { cpSync } from "node:fs";
cpSync(new URL("../site/", import.meta.url), new URL("../out/", import.meta.url), { recursive: true });
console.log("Home page added to out/");
