// Static checks on _site/: both pages exist, every local reference resolves, and neither site uses the other's files.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = "_site";
const errors = [];
const isFile = (path) => existsSync(path) && statSync(path).isFile();
const read = (path) => readFileSync(join(OUT, path), "utf8");

for (const path of ["index.html", "404.html", "robots.txt", "sitemap.xml", "version6/index.html", "version6/resume.pdf", "resume.pdf"]) {
  if (!isFile(join(OUT, path))) errors.push(`missing ${path}`);
}

function checkRefs(page, allowed) {
  for (const [, url] of read(page).matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
    if (!allowed(url)) errors.push(`${page} uses a path from the other site: ${url}`);
    if (!isFile(join(OUT, url.endsWith("/") ? `${url}index.html` : url))) errors.push(`${page} → ${url} does not exist`);
  }
}
checkRefs("index.html", (url) => !url.startsWith("/version6/"));
checkRefs("404.html", (url) => !url.startsWith("/version6/"));
checkRefs("version6/index.html", (url) => url.startsWith("/version6/"));

// V3's bundled assets, and any leftover sub-path from the standalone deployment.
const v3Bundles = readdirSync("portfolio-v3/dist/assets").filter((name) => /\.(js|css)$/.test(name)).map((name) => `assets/${name}`);
for (const path of ["index.html", "404.html", "robots.txt", "sitemap.xml", ...v3Bundles]) {
  const text = read(path);
  if (text.includes("/Portfolio-V3/")) errors.push(`${path} still contains /Portfolio-V3/`);
  for (const [url] of text.matchAll(/(?<=["'`(])\/assets\/[\w./-]+\.(?:js|css|webp|png|svg|woff2)/g)) {
    if (!isFile(join(OUT, url))) errors.push(`${path} → ${url} does not exist`);
  }
}

if (errors.length) {
  console.error(errors.map((error) => `✗ ${error}`).join("\n"));
  process.exit(1);
}
console.log("✓ Both sites are complete and all local references resolve");
