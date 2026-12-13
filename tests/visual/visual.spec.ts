import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const VIEWPORTS = [
  { name: "320", width: 320, height: 640 },
  { name: "375", width: 375, height: 812 },
  { name: "390", width: 390, height: 884 },
  { name: "430", width: 430, height: 932 },
  { name: "768", width: 768, height: 1024 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1440", width: 1440, height: 1024 },
  { name: "1920", width: 1920, height: 1080 },
];

const SCREEN_PAIRS = [
  { key: "today_dashboard", route: "/today" },
  { key: "prospects_crm", route: "/prospects" },
  { key: "prospect_research_call_prep", route: "/prospects/pros-lumina" },
  { key: "calls_campaigns", route: "/calls" },
  { key: "campaign_creation_5_stage", route: "/calls/campaigns/new" },
  { key: "live_campaign_follow_ups", route: "/calls/campaigns/camp-kl-aesthetic" },
  { key: "call_intelligence_report", route: "/calls/history/call-lumina-01" },
  { key: "ai_employee_billie", route: "/ai-employee" },
  { key: "knowledge_memory", route: "/ai-employee/knowledge" },
  { key: "settings_integrations", route: "/settings" },
];

const OUT_DIR = path.join(
  process.cwd(),
  "tests",
  "visual",
  "converted-screenshots",
);

test.describe("Visual fidelity & multi-viewport overflow verification", () => {
  // Include cold Next.js route compilation and all desktop and mobile captures.
  test.describe.configure({ timeout: 90_000 });

  test("Capture all 10 desktop & 10 mobile Next.js screenshots with zero broken images or horizontal overflow", async ({
    page,
  }) => {
    fs.mkdirSync(OUT_DIR, { recursive: true });

    for (const screen of SCREEN_PAIRS) {
      // Desktop 1440x1024
      await page.setViewportSize({ width: 1440, height: 1024 });
      await page.goto(screen.route, { waitUntil: "networkidle" }).catch(() => {});
      await page.waitForTimeout(250);

      const desktopMetrics = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll("img"));
        const brokenImgs = imgs.filter((i) => !i.complete || i.naturalWidth === 0);
        return {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          brokenCount: brokenImgs.length,
        };
      });
      expect(
        desktopMetrics.scrollWidth,
        `${screen.key} desktop overflow`,
      ).toBeLessThanOrEqual(desktopMetrics.clientWidth);
      expect(desktopMetrics.brokenCount).toBe(0);

      await page.screenshot({
        path: path.join(OUT_DIR, `${screen.key}_desktop.png`),
        fullPage: true,
      });

      // Mobile 390x884
      await page.setViewportSize({ width: 390, height: 884 });
      await page.goto(screen.route, { waitUntil: "networkidle" }).catch(() => {});
      await page.waitForTimeout(250);

      const mobileMetrics = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll("img"));
        const brokenImgs = imgs.filter((i) => !i.complete || i.naturalWidth === 0);
        return {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          brokenCount: brokenImgs.length,
        };
      });
      expect(
        mobileMetrics.scrollWidth,
        `${screen.key} mobile overflow`,
      ).toBeLessThanOrEqual(mobileMetrics.clientWidth);
      expect(mobileMetrics.brokenCount).toBe(0);

      await page.screenshot({
        path: path.join(OUT_DIR, `${screen.key}_mobile.png`),
        fullPage: true,
      });
    }
  });

  test("Responsive matrix across 320px through 1920px has no horizontal overflow", async ({
    page,
  }) => {
    const coreRoutes = ["/today", "/prospects", "/calls", "/ai-employee", "/settings"];
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of coreRoutes) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(
          overflow.scrollWidth,
          `${route} at ${vp.name}px`,
        ).toBeLessThanOrEqual(overflow.clientWidth);
      }
    }
  });
});
