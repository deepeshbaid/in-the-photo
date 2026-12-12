import { preview } from "vite";
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4298, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.CI ? "chromium" : "chrome",
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 920 },
    reducedMotion: "reduce",
  });
  await page.goto("http://127.0.0.1:4298", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  mkdirSync("docs/screens", { recursive: true });
  const save = async (name) =>
    page.screenshot({ path: "docs/screens/" + name + ".png", fullPage: true });
  await save("before");
  await page.getByText("Move photo to Garden").click();
  await page.locator(".toast.on").waitFor({ state: "hidden" });
  await save("after");
  await page.getByRole("button", { name: "Check Maya’s route" }).click();
  await save("maya");
  await page.getByText("Replay example").click();
  await page.getByText("Move photo to Garden").click();
  await page.getByText("Access report").first().click();
  await save("report");
  await page.pdf({
    format: "A4",
    path: "docs/screens/report.pdf",
    printBackground: true,
    margin: { top: "13mm", bottom: "13mm", left: "13mm", right: "13mm" },
  });
  await page.getByText("Planner", { exact: true }).click();
  await page.setViewportSize({ width: 390, height: 845 });
  await page.getByText("Replay example").click();
  await page.locator(".toast.on").waitFor({ state: "hidden" });
  await save("mobile");
  await page.getByText("Plan my event", { exact: true }).click();
  await save("setup");
} finally {
  await browser?.close();
  await server.close();
}
