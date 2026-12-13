import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

test("founder reviews an extracted PDF and recalls approved memory through the real backend", async ({ page }) => {
  const passcode = process.env.KWS_TEST_FOUNDER_PASSCODE;
  if (!passcode) throw new Error("Missing synthetic test passcode.");
  const denied = await page.request.get("/api/kws/billie/conversations");
  expect(denied.status()).toBe(401);
  const apiCalls: ReturnType<import("@playwright/test").Request["allHeaders"]>[] = [];
  page.on("request", request => {
    if (new URL(request.url()).pathname.startsWith("/api/kws/")) apiCalls.push(request.allHeaders());
  });
  await page.goto("/ai-employee");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Workspace Passcode").fill(passcode);
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/today$/);
  expect((await page.context().cookies()).find(cookie => cookie.name === "kws_session")?.httpOnly).toBe(true);
  const crossOrigin = await page.request.post("/api/kws/billie/conversations", {
    headers: { Origin: "https://another-workspace.example" }, data: { title: "Cross-origin request" },
  });
  expect(crossOrigin.status()).toBe(403);

  await page.goto("/ai-employee");
  const pdf = resolve(process.env.KWS_TEST_BACKEND_DIR ?? "../KWS_AI_workforce_backend",
    "tests/fixtures/knowledge/service-guide.pdf");
  await page.locator('input[type="file"]').setInputFiles(pdf);
  const composer = page.getByPlaceholder(/Ask Billie to find businesses/);
  const send = page.getByRole("button", { name: "Send", exact: true });
  await expect(composer).toHaveValue("Teach Billie from this file: service-guide");
  await send.click();
  const review = page.getByRole("article", { name: "Knowledge review" });
  await expect(review).toContainText("Our sample services include offline booking reminders.");
  await expect(review).toContainText("service-guide.pdf");
  await expect(review.getByRole("button", { name: "Approve & Publish Knowledge" })).toBeEnabled();
  await expect(page).toHaveURL(/\/ai-employee\/chat\/[a-f0-9-]+$/);
  await page.reload();
  await expect(review).toContainText("Offer the client a demo upon request.");
  await review.getByRole("button", { name: "Approve & Publish Knowledge" }).click();
  await expect(review.getByRole("status")).toHaveText("Published");

  const newChat = page.getByRole("button", { name: "New conversation", exact: true });
  await newChat.click();
  await composer.fill("Ask what services are available?");
  await send.click();
  await expect(page.getByText(/offline booking reminders/)).toBeVisible();

  const keys: string[] = [];
  await page.route("**/api/kws/billie/conversations/*/stream", async route => {
    keys.push(route.request().postDataJSON().key);
    if (keys.length === 1) {
      const reply = await route.fetch();
      await route.fulfill({ response: reply, body: (await reply.text()).split("event: done")[0] });
    } else await route.continue();
  });
  await composer.fill("Remember demo format: synthetic remote walkthrough");
  await send.click();
  await expect(page.getByText("Billie command error", { exact: true })).toBeVisible();
  await send.click();
  const memory = page.getByRole("article", { name: "Memory review" });
  await expect(memory).toContainText("synthetic remote walkthrough");
  await expect(composer).toHaveValue("");
  await expect(memory).toHaveCount(1);
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
  await memory.getByRole("button", { name: "Approve & Remember" }).click();
  await expect(memory.getByRole("status")).toHaveText("Memory updated");

  await newChat.click();
  await composer.fill("Recall demo format");
  await send.click();
  await expect(page.getByText("synthetic remote walkthrough", { exact: true })).toBeVisible();
  const headers = await Promise.all(apiCalls);
  expect(headers.length).toBeGreaterThan(0);
  expect(headers.every(header => !header.authorization)).toBe(true);
});
