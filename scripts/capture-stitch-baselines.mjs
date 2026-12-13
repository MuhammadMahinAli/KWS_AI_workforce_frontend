import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { chromium } from "playwright";

const ROOT = process.cwd();
const REF_DIR = path.join(ROOT, "reference", "stitch-original");
const OUT_DIR = path.join(ROOT, "tests", "visual", "stitch-references");
fs.mkdirSync(OUT_DIR, { recursive: true });

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const fullPath = path.join(REF_DIR, urlPath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    fs.createReadStream(fullPath).pipe(res);
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();

const browser = await chromium.launch();
const folders = fs
  .readdirSync(REF_DIR)
  .filter((f) => fs.existsSync(path.join(REF_DIR, f, "code.html")))
  .sort();

const report = [];
for (const folder of folders) {
  const isMobile = folder.endsWith("_mobile");
  const viewport = isMobile
    ? { width: 390, height: 884 }
    : { width: 1440, height: 1024 };

  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const brokenImages = [];
  page.on("response", (resp) => {
    if (resp.status() >= 400) {
      brokenImages.push({ url: resp.url(), status: resp.status() });
    }
  });

  await page.goto(`http://127.0.0.1:${port}/${folder}/code.html`, {
    waitUntil: "networkidle",
    timeout: 15000,
  }).catch(() => {});
  await page.waitForTimeout(300);

  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    fontsLoaded: document.fonts.size,
  }));

  const outPath = path.join(OUT_DIR, `${folder}.png`);
  await page.screenshot({ path: outPath, fullPage: true });
  report.push({
    folder,
    viewport,
    metrics,
    brokenImagesCount: brokenImages.length,
  });
  await context.close();
}

await browser.close();
server.close();
console.log(JSON.stringify(report, null, 2));
