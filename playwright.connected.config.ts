import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3101";
process.env.KWS_TEST_FOUNDER_PASSCODE ??= randomBytes(24).toString("hex");

export default defineConfig({
  testDir: "./tests/connected",
  forbidOnly: !!process.env.CI,
  workers: 1,
  timeout: 90_000,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL },
  webServer: {
    command: "node tests/connected/sandbox.mjs",
    url: `${baseURL}/login`,
    timeout: 120_000,
    gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
  },
});
