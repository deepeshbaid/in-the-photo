import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const button = (p: Page, name: string | RegExp) =>
  p.getByRole("button", { name, exact: typeof name === "string" });
async function check(p: Page) {
  const results = await new AxeBuilder({ page: p }).analyze();
  expect(
    results.violations.map((v) => [
      v.id,
      v.nodes[0].target,
      v.nodes[0].failureSummary,
    ]),
  ).toEqual([]);
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
});
for (const width of [390, 1366])
  test(
    "guest journey, undo, redo, report and closure at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      await expect(page.locator(".summary")).toHaveText(
        "3 of 4 stops reachable",
      );
      await button(page, "Move photo to Garden").click();
      await expect(page.locator(".summary")).toHaveText(
        "4 of 4 stops reachable",
      );
      await expect(page.locator(".detail")).toContainText("Nani can join");
      await button(page, "Undo").click();
      await expect(page.locator(".detail")).toContainText("3 steps");
      await button(page, "Redo").click();
      await button(page, "Access report").click();
      await expect(page.locator(".report")).toContainText("11 of 12");
      await expect(page.locator(".comparison")).toContainText(
        "9 → 11 reachable routes",
      );
      await expect(page.locator(".comparison")).toContainText(
        "Maya · Restroom visit",
      );
      await expect(page.locator(".outages")).toContainText(
        "11 routes lose access",
      );
      await button(page, "Try closure on map").click();
      await expect(page.locator(".summary")).toContainText("0 of 4");
      await button(page, "Undo").click();
      await button(page, /Nani.*Wheelchair/).click();
      await page.locator(".choices").getByText("Maya").click();
      await expect(page.locator(".summary")).toContainText("3 of 4");
      await expect(page.locator(".detail")).toContainText("90 cm wide");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBeTruthy();
    },
  );
test("initial, moved and report pages pass automated axe checks", async ({
  page,
}) => {
  await check(page);
  await button(page, "Move photo to Garden").click();
  await check(page);
  await button(page, "Access report").click();
  await check(page);
});
test("keyboard access, editor, uncertainty and measurement", async ({
  page,
}) => {
  await button(page, "Edit venue").focus();
  await page.keyboard.press("Enter");
  await button(page, "Start blank venue").click();
  await button(page, "Save plan").click();
  await expect(page.locator(".detail")).toContainText("Width unmeasured");
  await button(page, "Review paths").click();
  await button(page, "Edit paths").click();
  await page.getByLabel("Width (cm)", { exact: true }).fill("120");
  await page.getByRole("combobox", { name: "Surface" }).selectOption("firm");
  await button(page, "Save plan").click();
  await expect(page.locator(".summary")).toContainText("1 of 1");
  await button(page, "Edit venue").click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("offline reload runs the same routing engine without a server", async ({
  page,
  context,
}) => {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise((r) =>
        navigator.serviceWorker.addEventListener("controllerchange", r, {
          once: true,
        }),
      );
  });
  await context.setOffline(true);
  await page.reload();
  await button(page, "Move photo to Garden").click();
  await expect(page.locator(".summary")).toContainText("4 of 4");
});
test("copy link opens a separate plan, export and invalid file rejection", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await button(page, "Move photo to Garden").click();
  await button(page, /Share/).click();
  await button(page, "Copy plan link").click();
  await expect(page.getByText("Plan link copied")).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  const other = await context.newPage();
  await other.goto(link);
  await expect(other.locator(".summary")).toContainText("4 of 4");
  const first = page.waitForEvent("download");
  await page.getByText("Download plan (.json)").click();
  const download = await first;
  await page.locator("input[type=file]").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByText(/Cannot open/)).toBeVisible();
  await page.locator("input[type=file]").setInputFiles(await download.path());
  await expect(page.getByText("Plan loaded")).toBeVisible();
  await other.goto("/#plan=invalid");
  await expect(other.getByText(/Invalid link/)).toBeVisible();
});
test("downloadable report renders to PDF", async ({ page }) => {
  await button(page, "Access report").click();
  const pdf = await page.pdf({ format: "A4" });
  expect(pdf.length).toBeGreaterThan(10000);
});
test("no external requests or horizontal overflow on small screens", async ({
  page,
}) => {
  const hosts = new Set<string>();
  page.on("request", (req) => hosts.add(new URL(req.url()).hostname));
  await page.reload();
  for (const width of [320, 375, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 760 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  }
  expect([...hosts]).toEqual(["127.0.0.1"]);
});
