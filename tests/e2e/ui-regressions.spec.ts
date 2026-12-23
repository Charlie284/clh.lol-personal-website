import { expect, test, type Page } from "@playwright/test";

async function openPage(page: Page, path: string) {
  await page.goto(path);
  // The built pages expose their content before React attaches event handlers.
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
}

test("blog filters fit narrow screens and keep a visible focus ring", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await openPage(page, "/blog");
    for (const control of [
      page.getByRole("textbox", { name: "Search blog posts" }),
      page.getByRole("combobox", { name: "Sort order" }),
      page.getByRole("combobox", { name: "Tag", exact: true }),
    ]) {
      const box = await control.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(20);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width - 20);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      await control.focus();
      await expect(control).toHaveCSS("outline-color", "rgba(255, 255, 255, 0.85)");
    }
  }
});

test("browser Back returns to the reader's place in a list", async ({ page }) => {
  for (const [path, link] of [["/blog", /Why I Use Linux/], ["/projects", /Homelab/], ["/", /Homelab|Read how it is set up/]] as const) {
    await openPage(page, path);
    await page.locator("#main-content").getByRole("link", { name: link }).first().scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(200);
    await page.locator("#main-content").getByRole("link", { name: link }).first().click();
    await expect(page).not.toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: "instant" }));
    await page.goBack();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 3);
    expect(Math.abs(await page.evaluate(() => window.scrollY) - before)).toBeLessThanOrEqual(2);
  }
});

test("the fixed header never covers a focused control", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith("mobile"));
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const path of ["/", "/blog/why-i-hate-raycast"]) {
    await openPage(page, path);
    await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).focus();
    for (let index = 0; index < 40; index += 1) {
      await page.keyboard.press("Shift+Tab");
      const readState = () => page.evaluate(() => {
        const focused = document.activeElement as HTMLElement;
        if (!focused.closest("#main-content")) return null;
        const bar = document.querySelector("header")!.firstElementChild!.getBoundingClientRect();
        const box = focused.getBoundingClientRect();
        const covered = box.top < bar.bottom && box.bottom <= bar.bottom + 4;
        return { covered, label: focused.textContent };
      });
      const state = await readState();
      if (!state) break;
      // Some browsers are still scrolling the control into view here.
      await expect.poll(async () => (await readState())?.covered, { message: `${path}: ${state.label}` }).toBe(false);
    }
  }
});

test("the custom cursor sits exactly where a click lands", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith("mobile"));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openPage(page, "/");
  await expect(page.locator("html")).toHaveClass(/custom-cursor-active/);
  const link = (await page.locator("header").getByRole("link", { name: "Projects" }).boundingBox())!;
  for (const [x, y] of [[link.x - 8, link.y + 10], [link.x + 4, link.y + 4], [500, 500]]) {
    await page.mouse.move(x, y);
    const dot = await page.locator(".custom-cursor > div").evaluate((element) => {
      const box = element.getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    });
    expect(Math.abs(dot.x - x)).toBeLessThanOrEqual(1);
    expect(Math.abs(dot.y - y)).toBeLessThanOrEqual(1);
  }
});

test("the skip link keeps filters and the previous page's place", async ({ page }) => {
  await openPage(page, "/blog?sort=oldest");
  const post = page.getByRole("link", { name: /Why I Use Linux/ });
  await post.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await post.click();
  await expect(page.getByRole("heading", { level: 1, name: /Why I Use Linux/ })).toBeVisible();
  await page.getByRole("link", { name: "Skip to main content" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(/\/blog\?sort=oldest$/);
  await expect.poll(async () => Math.abs(await page.evaluate(() => window.scrollY) - before)).toBeLessThanOrEqual(2);
  await page.getByRole("link", { name: "Skip to main content" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/blog\?sort=oldest#main-content$/);
});

test("popovers survive selecting their text and close when focus leaves", async ({ page }) => {
  await openPage(page, "/");
  await page.getByRole("button", { name: "Try it over SSH" }).click();
  const popover = page.getByRole("region", { name: "Portfolio over SSH" });
  await popover.getByText("ssh ssh.clh.lol").click();
  await expect(popover).toBeVisible();
  await popover.getByRole("button", { name: "Copy SSH command" }).focus();
  await page.getByRole("link", { name: "See Startle" }).focus();
  await expect(popover).toBeHidden();
});

test("long articles offer a working outline", async ({ page }) => {
  await openPage(page, "/blog/why-i-hate-raycast");
  await page.getByText("In this article", { exact: true }).click();
  const link = page.locator(".article-outline a").nth(3);
  const id = new URL((await link.getAttribute("href"))!, page.url()).hash;
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${id}$`));
  await expect.poll(async () => (await page.locator(id).boundingBox())!.y).toBeLessThan(200);
  expect((await page.locator(id).boundingBox())!.y).toBeGreaterThan(70);
  await expect(page.locator(id)).toBeFocused();
  await page.goBack();
  await expect(link).toBeInViewport();
});

test("blog and project filters survive visiting a result and going back", async ({ page }) => {
  await openPage(page, "/blog");
  const search = page.getByRole("textbox", { name: "Search blog posts" });
  await search.fill("tailscale");
  await page.getByRole("combobox", { name: "Sort order" }).selectOption("oldest");
  await page.getByRole("combobox", { name: "Tag", exact: true }).selectOption("networking");
  await page.getByRole("link", { name: /Tailscale vs WireGuard/ }).click();
  await expect(page).toHaveURL(/\/blog\/tailscale-vs-wireguard$/);
  await page.goBack();
  await expect(search).toHaveValue("tailscale");
  await expect(page.getByRole("combobox", { name: "Sort order", exact: true })).toHaveValue("oldest");
  await expect(page.getByRole("combobox", { name: "Tag", exact: true })).toHaveValue("networking");

  await openPage(page, "/projects");
  const filters = page.getByRole("button", { name: /^Filter projects/ });
  if (await filters.isVisible()) await filters.click();
  const technology = page.getByRole("combobox", { name: "Technology" });
  await technology.selectOption("Flutter");
  await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("In progress");
  await page.getByRole("link", { name: /New Trier Block/ }).click();
  await expect(page).toHaveURL(/\/projects\/new-trier-block$/);
  await page.goBack();
  if (await filters.isVisible()) await filters.click();
  await expect(technology).toHaveValue("Flutter");
  await expect(page.getByRole("combobox", { name: "Status", exact: true })).toHaveValue("In progress");
  await expect(page.getByText("Showing 1 of 10")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByText("Showing 10 of 10")).toBeVisible();
});

test("newsletter fields keep usable width in both article and page containers", async ({ page }) => {
  for (const width of [1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/blog/why-i-used-rust-to-calculate-pi", "/"]) {
      await openPage(page, path);
      const email = page.getByRole("textbox", { name: "Email address", exact: true });
      await email.scrollIntoViewIfNeeded();
      const box = await email.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(224);
      await email.fill("reader@example.com");
      const textFits = await email.evaluate((input) => input.scrollWidth <= input.clientWidth);
      expect(textFits).toBe(true);
    }
  }
});

test("homepage work stays inside the section gutters", async ({ page }) => {
  for (const width of [320, 768, 900, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await openPage(page, "/");
    const inside = await page.getByRole("region", { name: "Featured projects" }).evaluate((section) => {
      const bounds = section.getBoundingClientRect();
      const style = getComputedStyle(section);
      const left = bounds.left + parseFloat(style.paddingLeft);
      const right = bounds.right - parseFloat(style.paddingRight);
      return Array.from(section.children).every((child) => {
        const box = child.getBoundingClientRect();
        return box.left >= left - 1 && box.right <= right + 1;
      });
    });
    expect(inside).toBe(true);
  }
});

test("mobile privacy link remains reachable from the footer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/projects/startle"]) {
    await openPage(page, path);
    const privacy = page.getByRole("contentinfo").getByRole("link", { name: "Privacy" });
    await privacy.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const linkBox = await privacy.boundingBox();
    const askBox = await page.getByRole("button", { name: "Ask AI about Charlie" }).boundingBox();
    expect(linkBox).not.toBeNull();
    expect(askBox).not.toBeNull();
    const separated = linkBox!.y + linkBox!.height <= askBox!.y ||
      askBox!.y + askBox!.height <= linkBox!.y ||
      linkBox!.x + linkBox!.width <= askBox!.x ||
      askBox!.x + askBox!.width <= linkBox!.x;
    expect(separated).toBe(true);
    await privacy.click();
    await expect(page).toHaveURL(/\/privacy$/);
  }
});

test("Ask AI has a visible native cursor and yields to the command palette", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith("mobile"));
  await page.setViewportSize({ width: 1280, height: 800 });
  await openPage(page, "/blog");
  await page.getByRole("button", { name: "Ask AI about Charlie" }).click();
  const popover = page.locator("[popover]");
  await expect(popover).toBeVisible();
  await popover.getByRole("heading", { name: "Ask AI about me" }).hover();
  await expect(popover).toHaveCSS("cursor", "auto");
  await expect(popover.getByRole("link", { name: /ChatGPT/ })).toHaveCSS("cursor", "pointer");
  await expect(page.locator(".custom-cursor")).toHaveCSS("visibility", "hidden");

  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", { name: "Command palette" });
  await expect(palette).toBeVisible();
  await expect(popover).toBeHidden();
  for (const selector of ["footer", '[aria-label="Ask AI about Charlie"]']) {
    expect(await page.locator(selector).evaluate((element) => !!element.closest("[inert]"))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Ask AI about Charlie" }).click();
  await expect(popover).toBeVisible();
});

test("command keyboard selection stays visible and closing restores the original field", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith("mobile"));
  await page.setViewportSize({ width: 1280, height: 800 });
  await openPage(page, "/blog");
  await expect(page.locator("html")).toHaveClass(/custom-cursor-active/);
  const search = page.getByRole("textbox", { name: "Search blog posts" });
  await search.focus();
  await page.keyboard.press("Control+k");
  const commands = page.getByRole("combobox", { name: "Search commands" });
  await expect(commands).toBeFocused();
  for (let index = 0; index < 5; index++) await commands.press("ArrowDown");
  const email = page.getByRole("option", { name: /Email/ });
  await expect(email).toHaveAttribute("aria-selected", "true");
  const optionBox = await email.boundingBox();
  const listBox = await page.getByRole("listbox", { name: "Commands" }).boundingBox();
  expect(optionBox!.y).toBeGreaterThanOrEqual(listBox!.y);
  expect(optionBox!.y + optionBox!.height).toBeLessThanOrEqual(listBox!.y + listBox!.height);
  await commands.press("Escape");
  await expect(search).toBeFocused();
});

test("first-visit controls fit without a consent overlay", async ({ page }) => {
  for (const [width, height] of [[320, 568], [390, 844], [768, 700], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await openPage(page, "/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("button", { name: /allow cookies/i })).toHaveCount(0);
    const ssh = page.getByRole("button", { name: "Try it over SSH" });
    await expect(ssh).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "See Startle" })).toBeInViewport({ ratio: 1 });
    await expect(page.locator("header").getByRole("button", { name: "Ask AI about Charlie" })).toBeInViewport({ ratio: 1 });
  }
});

test("homepage projects support native new tabs and keyboard navigation", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name.startsWith("mobile"));
  await openPage(page, "/");
  const startle = page.getByRole("region", { name: "Featured projects" }).getByRole("link", { name: "Startle", exact: true });
  const newTab = context.waitForEvent("page");
  await startle.click({ modifiers: ["ControlOrMeta"] });
  const project = await newTab;
  await expect(project).toHaveURL(/\/projects\/startle$/);
  await expect(page).toHaveURL(/\/$/);
  await project.close();
  await startle.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/startle$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("blog result feedback and reset preserve unrelated URL parameters", async ({ page }) => {
  await openPage(page, "/blog?ref=portfolio&q=no-such-post-title&tag=networking&sort=oldest");
  const feedback = page.getByRole("status");
  await expect(feedback).toHaveText("0 posts match your filters");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/blog\?ref=portfolio$/);
  const search = page.getByRole("textbox", { name: "Search blog posts" });
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(page.getByRole("combobox", { name: "Sort order", exact: true })).toHaveValue("newest");
  await expect(page.getByRole("combobox", { name: "Tag", exact: true })).toHaveValue("All");
  await expect(feedback).toHaveText(/\d+ posts in the archive/);
  await search.fill("tailscale");
  await expect(feedback).toHaveText("1 post matches your filters");
  await expect(search).toBeFocused();
});

test("article navigation moves focus and Back to Blog restores the filtered archive", async ({ page }) => {
  await openPage(page, "/blog?q=tailscale&sort=oldest&tag=networking");
  const article = page.getByRole("link", { name: /Tailscale vs WireGuard/ });
  await article.press("Enter");
  await expect(page).toHaveURL(/\/blog\/tailscale-vs-wireguard$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.getByRole("link", { name: /Back to Blog/i }).press("Enter");
  await expect(page).toHaveURL(/\/blog\?q=tailscale&sort=oldest&tag=networking$/);
  await expect(page.getByRole("heading", { level: 1, name: "Blog" })).toBeFocused();
  await expect(page.getByRole("textbox", { name: "Search blog posts" })).toHaveValue("tailscale");
  await expect(page.getByRole("combobox", { name: "Sort order", exact: true })).toHaveValue("oldest");
  await expect(page.getByRole("combobox", { name: "Tag", exact: true })).toHaveValue("networking");
});


test("FAQ answers stay within their rows", async ({ page }) => {
  for (const width of [320, 768, 1100, 1280, 1536]) {
    await page.setViewportSize({ width, height: 900 });
    await openPage(page, "/");
    await page.evaluate(() => document.fonts.ready);
    const questions = await page.locator("#faq dl > div").evaluateAll((rows) => rows.map((row) => {
      const question = row.querySelector("dt")!;
      const answer = row.querySelector("dd")!;
      const q = question.getBoundingClientRect();
      const a = answer.getBoundingClientRect();
      return { questionFits: question.scrollWidth <= question.clientWidth, separated: q.bottom <= a.top };
    }));
    for (const question of questions) {
      expect(question.questionFits).toBe(true);
      expect(question.separated).toBe(true);
    }
  }
});

test("mobile archives show work first and retain collapsible filters", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPage(page, "/projects");
  const technology = page.getByRole("combobox", { name: "Technology" });
  await expect(technology).toBeHidden();
  await expect(page.getByRole("link", { name: /New Trier Block/ }).getByText("Read case study")).toBeInViewport();
  await page.getByRole("button", { name: "Filter projects", exact: true }).click();
  await technology.selectOption("Flutter");
  await expect(page.getByText("Showing 1 of 10")).toBeVisible();
  await page.getByRole("button", { name: /^Hide filters/ }).click();
  await expect(technology).toBeHidden();
  await expect(page.getByRole("button", { name: /^Filter projects/ })).toContainText("(1)");
  await page.getByRole("button", { name: "Clear filters", exact: true }).click();
  await expect(page.getByRole("button", { name: "Filter projects", exact: true })).toBeFocused();
  await expect(page).toHaveURL(/\/projects$/);

  await openPage(page, "/blog");
  const featuredPost = page.getByRole("link", { name: /One from the archive/ });
  await expect(featuredPost).toBeInViewport();
  const title = await featuredPost.getByRole("heading").innerText();
  const href = await featuredPost.getAttribute("href");
  expect(href).toMatch(/^\/blog\/[^/]+$/);
  await featuredPost.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
});

test("Ask AI popover fits narrow screens", async ({ page }) => {
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await openPage(page, "/blog");
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    const ask = page.getByRole("button", { name: "Ask AI about Charlie" });
    const bounds = await nav.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(12);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width - 12);
    await ask.click();
    const panel = page.locator("[popover]");
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(844);
    await panel.getByRole("button", { name: "Close Ask AI" }).click();
    await expect(panel).toBeHidden();
  }
});

test("case studies show loaded product images with honest preview labels", async ({ page }) => {
  await openPage(page, "/projects/startle");
  const dashboard = page.getByRole("img", { name: /macOS dashboard/ });
  await expect(dashboard).toBeVisible();
  await expect(dashboard).toHaveJSProperty("naturalWidth", 2100);
  await expect(page.getByRole("link", { name: "Unsigned previews", exact: true })).toBeVisible();
  await openPage(page, "/projects/new-trier-block");
  const schedule = page.getByRole("img", { name: /Future View showing/ });
  await expect(schedule).toBeVisible();
  await expect(schedule).toHaveJSProperty("naturalWidth", 576);
  await expect(page.getByText("Development preview using bundled sample schedule data.")).toBeVisible();
  await expect(page.getByText("Private repository", { exact: true })).toBeVisible();
});

test.describe("delayed route navigation", () => {
  test.use({ serviceWorkers: "block" });

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`slow route loading allows changing destination (${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      let release!: () => void;
      const gate = new Promise<void>((resolve) => { release = resolve; });
      await page.route(/\/assets\/BlogPage-[^/]+\.js$/, async (route) => {
        await gate;
        await route.continue();
      });
      try {
        await openPage(page, "/projects");
        const nav = page.getByRole("navigation", { name: "Main navigation" });
        const loading = page.getByRole("status").filter({ hasText: "Loading page…" });
        await nav.getByRole("link", { name: "Blog", exact: true }).click();
        await expect(loading).toBeVisible();
        await nav.getByRole("link", { name: "Projects", exact: true }).click();
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Things I’ve built.");
        await expect(page.locator('[data-route-ready="true"]')).toHaveCSS("opacity", "1");
        await expect(loading).toBeHidden();
        await nav.getByRole("link", { name: "Blog", exact: true }).click();
        await expect(loading).toBeVisible();
        release();
        await expect(page.getByRole("heading", { level: 1, name: "Blog", exact: true })).toBeFocused();
        await expect(page.locator('[data-route-ready="true"]')).toHaveCSS("opacity", "1");
        await expect(page.locator('[data-route-ready="true"]')).toHaveCSS("filter", "none");
        await expect(loading).toBeHidden();
      } finally {
        release();
      }
    });
  }
});

test("editable fields keep native pointer feedback", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith("mobile"));
  await openPage(page, "/blog");
  const search = page.getByRole("textbox", { name: "Search blog posts" });
  await search.hover();
  await expect(search).toHaveCSS("cursor", "text");
  await expect(page.locator(".custom-cursor")).toHaveCSS("visibility", "hidden");
  await page.getByRole("navigation").getByRole("link", { name: "Projects", exact: true }).click();
  const technology = page.getByRole("combobox", { name: "Technology" });
  await technology.hover();
  await expect(technology).toHaveCSS("cursor", "auto");
  await expect(page.locator(".custom-cursor")).toHaveCSS("visibility", "hidden");
});

test("command selection follows Tab focus", async ({ page }) => {
  await openPage(page, "/blog");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("combobox", { name: "Search commands" });
  await expect(search).toBeFocused();
  await search.press("Tab");
  const close = page.getByRole("button", { name: "Close command palette" });
  await expect(close).toBeFocused();
  const closeBounds = await close.boundingBox();
  expect(closeBounds!.width).toBeGreaterThanOrEqual(44);
  expect(closeBounds!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const projects = page.getByRole("option", { name: /Projects/ });
  await expect(projects).toBeFocused();
  await expect(projects).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("option", { name: /Home/ })).toHaveAttribute("aria-selected", "false");
});
