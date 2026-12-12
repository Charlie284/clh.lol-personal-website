import { expect, test, type Page } from "@playwright/test";

async function openPage(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
}

test("article lists keep visible bullet and number markers", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await openPage(page, "/blog/why-every-developer-builds-a-personal-website");
  const prose = page.locator("article .blog-prose");
  await expect(prose.locator("ul").first()).toHaveCSS("list-style-type", "disc");
  await expect(prose.locator("ol").first()).toHaveCSS("list-style-type", "decimal");
  await expect(prose.locator("ol li")).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test("case-study back link restores the project filters", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", error => errors.push(error.message));
  await openPage(page, "/projects?technology=Flutter&status=In+progress");
  await page.getByRole("link", { name: /New Trier Block/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "New Trier Block" })).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to projects", exact: true })).toHaveAttribute("href", "/projects?technology=Flutter&status=In+progress");
  expect(errors).toEqual([]);
  await page.getByRole("link", { name: "Back to projects", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\?technology=Flutter&status=In\+progress$/);
  await expect(page.getByRole("heading", { level: 1, name: "Things I’ve built.", exact: true })).toBeVisible();
  const filters = page.getByRole("button", { name: /^Filter projects/ });
  if (await filters.isVisible()) await filters.click();
  await expect(page.getByRole("combobox", { name: "Technology" })).toHaveValue("Flutter");
  await expect(page.getByRole("combobox", { name: "Status", exact: true })).toHaveValue("In progress");
  await expect(page.getByText("Showing 1 of 10", { exact: true })).toBeVisible();
});

test("inline article links keep the original archive search", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", error => errors.push(error.message));
  await openPage(page, "/blog?q=instant");
  await page.getByRole("link", { name: /October 1, 2026.*Why I hate ChatGPT Instant/ }).click();
  await page.getByRole("link", { name: "why I hate Opus 5", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "WHY I HATE OPUS 5" })).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
  await expect(page.getByRole("link", { name: /Back to Blog/ })).toHaveAttribute("href", "/blog?q=instant");
  expect(errors).toEqual([]);
  await page.getByRole("link", { name: /Back to Blog/ }).click();
  await expect(page).toHaveURL(/\/blog\?q=instant$/);
  await expect(page.getByRole("textbox", { name: "Search blog posts" })).toHaveValue("instant");
  await expect(page.getByRole("status")).toHaveText("1 post matches your filters");
});

test("command arrows continue moving focus after Tab reaches the options", async ({ page }) => {
  await openPage(page, "/blog");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("combobox", { name: "Search commands" });
  await expect(search).toBeFocused();
  await search.press("Tab");
  await page.keyboard.press("Tab");
  const home = page.getByRole("option", { name: /Home Back to the start/ });
  await expect(home).toBeFocused();
  await home.press("ArrowDown");
  const projects = page.getByRole("option", { name: /Projects See what I have built/ });
  await expect(projects).toBeFocused();
  await expect(projects).toHaveAttribute("aria-selected", "true");
  await expect(search).toHaveAttribute("aria-activedescendant", "command-projects");
  await projects.press("ArrowUp");
  await expect(home).toBeFocused();
  await expect(home).toHaveAttribute("aria-selected", "true");
});
