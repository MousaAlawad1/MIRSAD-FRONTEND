import { test, expect } from "@playwright/test";

test("trace playback pauses, persists, and obeys system reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const packet = page.locator(".scope-packet").first();
  await expect(packet).toHaveCSS("animation-play-state", "running");
  await page.getByRole("button", { name: "Pause trace playback" }).click();
  await expect(packet).toHaveCSS("animation-play-state", "paused");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Resume trace playback" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Resume trace playback" }).click();
  await expect(page.locator(".scope-stage")).toBeInViewport();
  await expect(packet).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(packet).toHaveCSS("animation-name", "none");
  await expect(
    page.getByRole("button", { name: "Reduced motion enabled" }),
  ).toBeDisabled();
});

test("follow an isolated bundle from expanded scope to its ordered evidence", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Expand signal field" }).click();
  const dialog = page.getByRole("dialog");
  const select = dialog.getByLabel("Isolate incident bundle");
  const id = await select.locator("option").nth(1).getAttribute("value");
  await select.selectOption(id!);
  await expect(dialog.locator(".scope-bundle[data-muted=false]")).toHaveCount(
    1,
  );
  await page.keyboard.press("Escape");
  await expect(page.locator(".field-foot a")).toHaveAttribute(
    "href",
    `/compare?id=${id}`,
  );
  await page.locator(".field-foot a").click();
  const scrub = page.getByRole("slider", {
    name: "Evidence sequence position",
  });
  await expect(scrub).toHaveValue("0");
  await page.getByRole("button", { name: "Next evidence record" }).click();
  await expect(scrub).toHaveValue("1");
  await scrub.focus();
  await page.keyboard.press("End");
  await expect(
    page.getByRole("button", { name: "Next evidence record" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Play evidence sequence" }).click();
  await expect(scrub).toHaveValue("0");
  await expect(scrub).toHaveValue("1");
  await page.getByRole("button", { name: "Pause evidence playback" }).click();
});

test("workspace search opens pages and backend incident matches by keyboard", async ({
  page,
}, info) => {
  await page.goto("/");
  const href = await page.locator(".investigate").getAttribute("href"),
    id = new URL(href!, "http://localhost").searchParams.get("id")!;
  await page.keyboard.press("Control+k");
  const input = page.getByRole("combobox", { name: "Find a page or incident" });
  await expect(input).toBeFocused();
  await input.fill("Map");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/map$/);
  await page.keyboard.press("Control+k");
  await input.fill(`INC-${id.padStart(4, "0")}`);
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("command-index.png") });
  await input.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Raw alert timeline");
  await expect(page).toHaveURL(new RegExp(`id=${id}$`));
});
