// Browser test of both sites on desktop and mobile. Tests _site/ locally, or a deployed site:
//   node scripts/smoke-test.mjs [https://sidm13.github.io]
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".pdf": "application/pdf", ".mp4": "video/mp4", ".xml": "application/xml", ".txt": "text/plain" };

// Same behaviour as GitHub Pages: folders serve index.html, unknown paths serve the root 404.html.
const server = createServer((req, res) => {
  let file = join("_site", normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
  let status = 200;
  try {
    if (statSync(file).isDirectory()) file = join(file, "index.html");
    statSync(file);
  } catch {
    file = "_site/404.html";
    status = 404;
  }
  res.writeHead(status, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
});

let base = process.argv[2]?.replace(/\/$/, "");
if (!base) {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
}
mkdirSync("_smoke", { recursive: true });

const browser = await chromium.launch();
const failures = [];

async function check(name, path, viewport, steps) {
  const context = await browser.newContext({ viewport, isMobile: viewport.width < 768, hasTouch: viewport.width < 768 });
  const page = await context.newPage();
  const fail = (message) => failures.push(`${name}: ${message}`);
  const requests = [];
  page.on("pageerror", (error) => fail(`JavaScript error: ${error.message}`));
  page.on("console", (message) => message.type() === "error" && fail(`console error: ${message.text()}`));
  page.on("response", (response) => {
    if (!response.url().startsWith(base)) return;
    requests.push(new URL(response.url()).pathname);
    if (response.status() >= 400) fail(`${response.status()} ${response.url()}`);
  });
  const expect = (condition, message) => { if (!condition) fail(message); };
  try {
    await page.goto(base + path, { waitUntil: "load" });
    // Scroll through the page so lazy images and reveal animations run.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += viewport.height * 0.7) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      await page.waitForTimeout(80);
    }
    await page.waitForLoadState("networkidle");
    const state = await page.evaluate(() => ({
      broken: [...document.images].filter((image) => image.complete && !image.naturalWidth).map((image) => image.src),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      deadAnchors: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href")).filter((href) => href.length > 1 && !href.startsWith("#/") && !document.getElementById(href.slice(1))),
    }));
    expect(!state.broken.length, `broken images: ${state.broken}`);
    expect(state.overflow <= 0, `${state.overflow}px of horizontal overflow`);
    expect(!state.deadAnchors.length, `anchors without a section: ${state.deadAnchors}`);
    await page.screenshot({ path: `_smoke/${name}.png`, fullPage: true });
    await steps(page, expect, requests);
  } catch (error) {
    fail(error.message);
  }
  await context.close();
  console.log(`checked ${name} (${requests.length} local requests)`);
}

/** Every same-origin file the page links to must exist. */
async function checkLinks(page, expect) {
  const urls = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[href]")].filter((a) => a.origin === location.origin).map((a) => a.href.split("#")[0]))]);
  for (const url of urls) {
    const target = url.startsWith("https://sidm13.github.io") ? url.replace("https://sidm13.github.io", base) : url;
    const response = await page.request.get(target);
    expect(response.ok(), `link ${target} returned ${response.status()}`);
  }
}

const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };

const v3Steps = async (page, expect) => {
  await checkLinks(page, expect);
  expect(await page.locator('footer a[href="https://sidm13.github.io/version6/"]').count() === 1, "Previous Version link missing");
  await page.evaluate(() => { location.hash = "#/projects/fixloop"; });
  await page.getByRole("heading", { level: 1, name: /fixloop/i }).waitFor({ timeout: 5000 });
  await page.evaluate(() => { location.hash = "#contact"; });
  await page.locator("#contact").waitFor({ timeout: 5000 });
};

const v6Steps = async (page, expect, requests) => {
  await checkLinks(page, expect);
  expect(await page.locator('footer a[href="https://sidm13.github.io/"]').count() === 1, "Latest Portfolio link missing");
  expect(await page.locator(".experience-card").count() === 6, "experience cards missing");
  expect(await page.locator(".edu-card").count() > 0, "education cards missing");
  const outside = requests.filter((path) => !path.startsWith("/version6/") && path !== "/favicon.ico");
  expect(!outside.length, `requests outside /version6/: ${outside}`);
  const details = page.getByRole("button", { name: "View details" }).first();
  await details.click();
  expect(await page.getByRole("button", { name: "Hide details" }).count() === 1, "View details did not open");
};

await Promise.all([
  check("v3-desktop", "/", desktop, async (page, expect) => {
    await v3Steps(page, expect);
    const dark = () => page.evaluate(() => document.documentElement.classList.contains("dark"));
    // The test browser reports a light system theme, so this checks the site's own default.
    expect(await dark(), "first visit is not dark");
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    expect(!(await dark()), "toggle did not switch to light");
    await page.reload();
    expect(!(await dark()), "light choice was not remembered");
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    expect(await dark(), "toggle did not switch back to dark");
  }),
  check("v3-mobile", "/", mobile, v3Steps),
  check("version6-desktop", "/version6/", desktop, async (page, expect, requests) => {
    await v6Steps(page, expect, requests);
    await page.locator("header nav a", { hasText: "Education" }).first().click();
    await page.waitForTimeout(1000);
    const top = await page.locator("#education").evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(top) < 200, `Education link did not scroll to its section (${top}px)`);
  }),
  check("version6-mobile", "/version6/", mobile, async (page, expect, requests) => {
    await v6Steps(page, expect, requests);
    await page.getByRole("button", { name: "Toggle menu" }).click();
    expect(await page.getByRole("navigation", { name: "Mobile navigation" }).isVisible(), "mobile menu did not open");
  }),
]);

// Old root URLs, the 404 page, and its redirect for path-style project links.
const page = await browser.newPage();
for (const path of ["/resume.pdf", "/certificates/ai-for-everyone-certificate.png", "/robots.txt", "/sitemap.xml"]) {
  const response = await page.request.get(base + path);
  if (!response.ok()) failures.push(`${path} returned ${response.status()}`);
}
const missing = await page.goto(`${base}/no-such-page`);
if (missing.status() !== 404 || !(await page.getByText("This page doesn’t exist.").isVisible())) failures.push("404 page is not shown");
await page.goto(`${base}/projects/fixloop`);
await page.waitForURL(`${base}/#/projects/fixloop`, { timeout: 5000 }).catch(() => failures.push("/projects/fixloop did not redirect"));

await browser.close();
server.close();
if (failures.length) {
  console.error(failures.map((failure) => `✗ ${failure}`).join("\n"));
  process.exit(1);
}
console.log(`✓ Both sites pass at ${base}`);
