// Сборка автономной презентации из исходников редакции 12/2026.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString("base64");

let slides = read("src/slides.html");
slides = slides.replace(/src="anim\/assets\/([^"]+)"/g, (_, name) =>
  `src="data:image/gif;base64,${b64(`src/anim/assets/${name}`)}"`);

const animDir = path.join(ROOT, "src/anim");
const anims = fs.readdirSync(animDir)
  .filter((f) => f.endsWith(".js"))
  .sort()
  .map((f) => `// ==== ${f} ====\\n${read(`src/anim/${f}`)}`)
  .join("\\n");

const html = read("src/template.html")
  .replace("/*STYLE*/", () => read("src/style.css"))
  .replace("<!--SLIDES-->", () => slides)
  .replace("/*ENGINE*/", () => read("src/engine.js"))
  .replace("/*ANIMS*/", () => anims);

fs.mkdirSync(path.join(ROOT, "dist"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "dist/lecture.html"), html);
console.log(`dist/lecture.html (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MiB)`);
