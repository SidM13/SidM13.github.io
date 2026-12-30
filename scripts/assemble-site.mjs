// Combines both builds into _site/:  portfolio-v3/dist → /   version6/dist/client → /version6/
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join, relative } from "node:path";

const OUT = "_site";
const V3 = "portfolio-v3/dist";
const V6 = "version6/dist/client";
for (const dir of [V3, V6]) if (!existsSync(join(dir, "index.html"))) throw new Error(`${dir} is not built`);
if (existsSync(join(V3, "version6"))) throw new Error("Portfolio V3 must not contain a version6/ folder");

rmSync(OUT, { recursive: true, force: true });
cpSync(V3, OUT, { recursive: true });
cpSync(V6, join(OUT, "version6"), { recursive: true });

// Files the old homepage served from the root (/resume.pdf, /certificates/…, /assets/…) keep
// their URLs, so existing links and cached copies of the old page still work.
// A Portfolio V3 file always wins.
let kept = 0;
const legacy = "version6/public";
for (const entry of readdirSync(legacy, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || entry.name === ".DS_Store") continue;
  const source = join(entry.parentPath, entry.name);
  const target = join(OUT, relative(legacy, source));
  if (existsSync(target)) {
    console.warn(`Portfolio V3 replaces old root file: ${relative(OUT, target)}`);
    continue;
  }
  cpSync(source, target);
  kept += 1;
}
console.log(`Assembled ${OUT}/ (kept ${kept} old root files)`);
