import { test, expect } from "@playwright/test";

test("the bottom dock reaches all five workspaces on a small screen without covering the end of the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const dock = page.getByRole("navigation", { name: "Workspace" });
  for (const [name, selector] of [
    ["Live Feed", ".event-row"],
    ["Incidents", ".case-profile"],
    ["Attack Map", ".source-index"],
    ["Compare", ".sequence-strip"],
    ["Overview", ".scope-svg"],
  ]) {
    const link = dock.getByRole("link", { name, exact: true });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.locator(selector).first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    const target = await link.boundingBox();
    expect(target!.width).toBeGreaterThanOrEqual(44);
    expect(target!.height).toBeGreaterThanOrEqual(44);
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    const nav = await dock.boundingBox(),
      footer = await page.locator("footer").boundingBox();
    expect(nav!.y + nav!.height).toBeLessThanOrEqual(700);
    expect(footer!.y + footer!.height).toBeLessThanOrEqual(nav!.y);
  }
});

test("workspace fonts load locally and playback identifies the matching raw alert", async ({
  page,
}) => {
  await page.goto("/compare");
  await expect(page.locator(".timeline [data-playhead=true]")).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() =>
      ["Geist", "Geist Mono"].every((f) =>
        Array.from(document.fonts).some(
          (face) =>
            face.family.replace(/["']/g, "") === f && face.status === "loaded",
        ),
      ),
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Next evidence record" }).click();
  await expect(page.locator(".timeline details").nth(1)).toHaveAttribute(
    "data-playhead",
    "true",
  );
  await expect(page.locator(".timeline details").first()).not.toHaveAttribute(
    "data-playhead",
    "true",
  );
});
