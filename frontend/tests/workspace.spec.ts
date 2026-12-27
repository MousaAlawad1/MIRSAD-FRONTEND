import { test, expect } from "@playwright/test";

test("investigate a real correlation, compare its membership, and inspect its source", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator(".mode")).toHaveText("DEMO");
  await expect(page.locator(".node")).toHaveCount(4);
  const id = await page.locator(".investigate").getAttribute("href");
  await page.locator(".investigate").click();
  await expect(page.getByRole("dialog")).toContainText("Raw alert timeline");
  await page.screenshot({ path: info.outputPath("incident.png") });
  const count = await page.locator(".timeline details").count();
  await page.getByRole("dialog").getByRole("link", { name: "Compare" }).click();
  await expect(page).toHaveURL(
    new RegExp("/compare" + id!.slice(id!.indexOf("?")).replace("?", "\\?")),
  );
  await expect(page.locator(".transform strong").first()).toHaveText(
    String(count),
  );
  await page.screenshot({ path: info.outputPath("compare.png") });
  await page.getByRole("link", { name: "Live Feed", exact: true }).click();
  await page.getByRole("button", { name: "Pause display" }).click();
  await expect(page.getByRole("button", { name: /Resume/ })).toBeVisible();
  await page.getByRole("button", { name: "Raw JSON" }).click();
  await expect(page.locator(".json-tree")).toContainText("timestamp");
  await page.screenshot({ path: info.outputPath("feed.png") });
  await page.getByRole("link", { name: "Attack Map", exact: true }).click();
  await expect(page.locator(".map-grid")).toContainText("LAB");
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.screenshot({ path: info.outputPath("atlas.png") });
  expect(errors).toEqual([]);
});

for (const [w, h] of [
  [1440, 1000],
  [1366, 900],
  [1280, 800],
  [390, 844],
])
  test(`overview at ${w}×${h}`, async ({ page }, info) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await expect(page.locator(".node")).toHaveCount(4);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".sys-state")).toHaveText("System online");
    await expect(page.locator(".recharts-area")).toHaveCount(4);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(w);
    await page.screenshot({ path: info.outputPath("overview.png") });
    if (w === 390) {
      const dock = page.getByRole("navigation", { name: "Workspace" });
      await expect(dock.getByRole("link")).toHaveCount(5);
      await dock.getByRole("link", { name: "Incidents", exact: true }).click();
      await expect(
        dock.getByRole("link", { name: "Incidents", exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "Incident register",
      );
    }
  });
