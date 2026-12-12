import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
for (const width of [360, 1366])
  test(
    "first visit explains the event and leads to a report at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.goto("/");
      await expect(
        page.getByRole("heading", { name: "Plan an event everyone can join" }),
      ).toBeVisible({ timeout: 2000 });
      await expect(
        page.getByText("Can Nani join the family photo?"),
      ).toBeInViewport();
      const move = page.getByRole("button", { name: "Move photo to Garden" });
      await expect(move).toBeInViewport({ ratio: 1 });
      await move.click();
      await expect(page.locator(".detail")).toContainText("Nani can join");
      await page.getByRole("button", { name: "Check Maya’s route" }).click();
      await expect(page.locator(".detail")).toContainText("90 cm wide");
      await page.getByRole("button", { name: "See all guest routes" }).click();
      await expect(page.locator(".comparison")).toContainText(
        "Maya · Restroom visit",
      );
      await page.getByRole("button", { name: "Back to planner" }).click();
      await page.getByRole("button", { name: "Replay example" }).click();
      await expect(move).toBeVisible();
    },
  );
test("guided event setup keeps the draft separate and skips the sample story", async ({
  page,
}) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Plan my event");
  await page.getByLabel("Event name").fill("Garden concert");
  await click("Next · Places");
  await click("Next · Paths");
  await page.getByLabel("Width (cm)", { exact: true }).fill("125");
  await page.getByRole("combobox", { name: "Surface" }).selectOption("firm");
  await click("Next · Moments");
  await click("Next · Guests");
  await click("Show my routes");
  await expect(
    page.getByRole("heading", { name: /Garden concert/ }),
  ).toBeVisible();
  await expect(page.locator(".summary")).toContainText("1 of 1");
  await expect(page.getByText("Can Nani join the family photo?")).toHaveCount(
    0,
  );
  await click("Undo");
  await expect(page.getByText("Can Nani join the family photo?")).toBeVisible();
});
test("help is discoverable, accessible and dismissible on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto("/");
  await page.getByRole("button", { name: "How it works" }).click();
  const dlg = page.getByRole("dialog");
  await dlg.getByText("Save, share and reopen a plan").click();
  await expect(dlg).toContainText("JSON");
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dlg).not.toBeVisible();
});
test("new event can add places, paths, stops and guests from a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Plan my event");
  await click("Next · Places");
  await click("Add place");
  await page.getByLabel("Place 3").fill("Courtyard");
  await click("Next · Paths");
  await click("Add path");
  await expect(
    page.getByRole("combobox", { name: "To", exact: true }).first(),
  ).toHaveValue("2");
  await click("Next · Moments");
  await click("Add moment");
  await page
    .getByRole("combobox", { name: "Place", exact: true })
    .first()
    .selectOption("2");
  await click("Next · Guests");
  await click("Add guest");
  await click("Show my routes");
  await expect(page.locator(".summary")).toContainText("0 of 2");
  await click("Access report");
  await expect(page.locator(".report")).toContainText("0 of 4");
  await expect(page.locator(".report")).toContainText("Courtyard");
});
