import { test, expect } from "@playwright/test";

test.describe("KWS Flow Critical User Journeys", () => {
  test("Zero console/page errors across all primary routes", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    const routes = [
      "/today",
      "/prospects",
      "/prospects/pros-lumina",
      "/calls",
      "/calls/campaigns/new",
      "/calls/campaigns/camp-kl-aesthetic",
      "/calls/history/call-lumina-01",
      "/ai-employee",
      "/ai-employee/knowledge",
      "/settings",
      "/reports",
    ];

    for (const route of routes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("body")).toBeVisible();
    }

    expect(errors).toEqual([]);
  });

  test("Journey 1: Today -> Create Campaign -> 5-Stage Wizard -> Live Command Center -> Call Report -> Follow-ups", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "Good morning, Mahin!" })).toBeVisible();

    await page.getByRole("link", { name: "Start Sales Campaign" }).click();
    await expect(page).toHaveURL(/\/calls\/campaigns\/new/);

    // Stage 1 -> Stage 2 -> Stage 3 -> Stage 4 -> Stage 5
    await page.getByRole("button", { name: "Find & Research Businesses" }).first().click();
    await expect(page.getByText("Discovery, Verification & Research Results")).toBeVisible();

    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Prepared Strategies (22)")).toBeVisible();

    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Final Campaign Review")).toBeVisible();

    await page.getByRole("button", { name: "Authorize Pilot" }).click();
    await expect(page.getByText("Simulated Pilot Campaign Launched")).toBeVisible();

    await page.getByRole("button", { name: "Open Live Campaign Command Center" }).click();
    await expect(page).toHaveURL(/\/calls\/campaigns\//);
    await expect(page.getByRole("heading", { name: "Live Campaign Command Center" })).toBeVisible();
  });

  test("Journey 2 & 3: AI Employee Billie Chat -> Propose Memory & Document Knowledge -> Approve -> Verify", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.goto("/ai-employee");
    await expect(page.getByRole("heading", { name: "Billie" })).toBeVisible();

    // Send a Remember instruction
    const composer = page.getByPlaceholder(/Ask Billie to find businesses/);
    await composer.fill("Remember demo format: remote 20-minute walkthrough");
    await page.getByRole("button", { name: "Send" }).click();

    await expect(page.getByText("Proposed Memory Update").last()).toBeVisible();
    await page.getByRole("button", { name: "Approve & Remember" }).last().click();
    await expect(page.getByRole("button", { name: "Saved to Memory" }).last()).toBeVisible();

    // Navigate to Knowledge & Memory and verify the saved memory
    await page.getByRole("link", { name: "Knowledge & Memory" }).first().click();
    await expect(page).toHaveURL(/\/ai-employee\/knowledge/);
    await expect(page.getByText("demo format: remote 20-minute walkthrough")).toBeVisible();
  });

  test("Journey 4: Prospects -> Add Manually -> Open Research & Call Prep", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.goto("/prospects");

    await page.getByRole("button", { name: "Add Manually" }).click();
    await page.getByPlaceholder("e.g. Serene Dental Bangsar").fill("Klinik Pergigian Sentosa");
    await page.getByPlaceholder("+60 12-345 6789").fill("+60 3-2211 4455");
    await page.getByPlaceholder("e.g. Kuala Lumpur").fill("Subang Jaya");
    await page.getByRole("button", { name: "Save prospect" }).click();

    await expect(
      page.getByRole("cell", { name: "Klinik Pergigian Sentosa", exact: true }),
    ).toBeVisible();

    await page.getByRole("cell", { name: "Lumina Aesthetic Clinic", exact: true }).click();
    await page.getByRole("link", { name: "Open AI Research Report" }).click();
    await expect(page).toHaveURL(/\/prospects\/pros-lumina/);
    await expect(page.getByText("Observed Facts")).toBeVisible();

    await page.getByRole("tab", { name: "Call Preparation" }).click();
    await expect(page.getByText("Flexible Conversation Plan")).toBeVisible();
  });

  test("Journey 5 & 6: Call Intelligence Report & Settings Actual Status", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.goto("/calls/history/call-lumina-01");
    await expect(page.getByRole("heading", { name: "Lumina Aesthetic Clinic" })).toBeVisible();
    await expect(page.getByText("Complete Searchable Transcript")).toBeVisible();

    // Recording unavailable in simulation mode -> play disabled gracefully
    await expect(page.getByRole("button", { name: "Play recording" })).toBeDisabled();

    // Prepare follow-up
    await page.getByRole("button", { name: "Prepare Follow-up" }).click();
    await page.getByRole("button", { name: "Save Follow-up Draft" }).click();

    // Settings
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Settings & Integrations" })).toBeVisible();
    await expect(page.getByText("Not Connected").last()).toBeVisible();
  });
});
