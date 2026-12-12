import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 2,
  retries: 0,
  timeout: 35000,
  use: {
    baseURL: "http://127.0.0.1:4181/",
    channel: process.env.CI ? "chromium" : "chrome",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4181 --strictPort",
    url: "http://127.0.0.1:4181",
    reuseExistingServer: false,
  },
});
