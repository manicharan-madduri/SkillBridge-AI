import { defineConfig } from "@playwright/test";
const baseURL = process.env.SERVER_TEST_URL || "http://127.0.0.1:3000";
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(baseURL))
  throw Error("Run browser checks against localhost only");
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  timeout: 65000,
  expect: { timeout: 10000 },
  workers: 1,
  reporter: "list",
  use: {
    channel: process.env.PW_CHANNEL || "chrome",
    baseURL,
    viewport: { width: 1366, height: 850 },
    screenshot: "only-on-failure",
    actionTimeout: 10000,
  },
});
