import { expect, test, type Page } from "@playwright/test";

async function openHome(page: Page) {
  await page.goto("/");
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`the loose dot falls off and is replaced with motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/?holiday=none");
    await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
    const letter = page.locator("[data-hero-letter]").nth(5);
    const box = await letter.boundingBox();
    const plain = await letter.evaluate((node) => !node.querySelector("svg"));
    await page.mouse.click(box!.x + box!.width * 0.48, box!.y + 10);
    await expect(page.locator("[data-loose-dot]")).toBeAttached();
    if (plain) await expect(letter).toHaveText("ı");
    await expect(page.locator("[data-loose-dot]")).not.toBeAttached({ timeout: 8000 });
    if (plain) await expect(letter).toHaveText("i");
  });
}

test("double-clicking empty space ripples the dots without selecting text", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith("mobile"));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openHome(page);
  const canvas = page.locator('canvas[aria-hidden="true"]:not([data-snow])').first();
  await expect(canvas).toBeAttached();
  await eggsReady(page);
  const { height } = page.viewportSize()!;
  const pixels = () => canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  await page.mouse.dblclick(60, height / 2);
  let seen = await pixels();
  const isMoving = async () => { const last = seen; seen = await pixels(); return seen !== last; };
  await expect.poll(isMoving, { timeout: 1500, intervals: [50] }).toBe(true);
  expect(await page.evaluate(() => getSelection()?.toString())).toBe("");
  await expect.poll(isMoving, { timeout: 5000, intervals: [200] }).toBe(false);
});

async function runCommand(page: Page, text: string) {
  const search = page.getByRole("combobox", { name: "Search commands" });
  // The first key can arrive before the page is listening for it.
  await expect(async () => {
    if (!await search.isVisible()) await page.keyboard.press("/");
    await expect(search).toBeVisible({ timeout: 500 });
  }).toPass();
  await search.fill(text);
  await page.getByRole("option").first().click();
}
const pageIsUsable = async (page: Page) => {
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await page.evaluate(() => [document.getElementById("root")!.inert, document.body.style.overflow])).toEqual([false, ""]);
};

test("sudo rm -rf / empties the page and Escape puts it all back", async ({ page }) => {
  await openHome(page);
  await runCommand(page, "sudo rm -rf /");
  await expect(page.getByRole("dialog", { name: "Deleting the website" })).toContainText("The website is gone", { timeout: 10_000 });
  await expect(page.locator("[data-hero-letter]").first()).toHaveCSS("opacity", "0");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-hero-letter]").first()).toHaveCSS("opacity", "1");
  await pageIsUsable(page);
});

test("rm without sudo is refused", async ({ page }) => {
  await openHome(page);
  await runCommand(page, "rm -rf /");
  await expect(page.getByRole("dialog")).toContainText("Permission denied");
  await page.keyboard.press("Escape");
  await pageIsUsable(page);
});

test("vim can be left properly, or by trying enough times", async ({ page }) => {
  await openHome(page);
  await runCommand(page, "vim");
  const vim = page.getByRole("dialog", { name: "vim" });
  await expect(vim).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(vim).toContainText("Nice try");
  await page.keyboard.type(":q");
  await page.keyboard.press("Enter");
  await pageIsUsable(page);

  await runCommand(page, "vim");
  await expect(vim).toBeVisible();
  for (let i = 0; i < 4; i += 1) await vim.click();
  await pageIsUsable(page);
});

test("the Electron download ends at the post", async ({ page }) => {
  await openHome(page);
  await runCommand(page, "electron");
  await expect(page.getByRole("dialog", { name: "Downloading Chromium" })).toBeVisible();
  await expect(page).toHaveURL(/why-even-good-electron-apps/, { timeout: 10_000 });
  await pageIsUsable(page);
});

test("typing 3.14 starts a quiz that knows the next digit", async ({ page }) => {
  await openHome(page);
  await expect(async () => {
    await page.keyboard.type("3.14");
    await expect(page.getByRole("textbox", { name: "Next digits of pi" })).toBeFocused({ timeout: 500 });
  }).toPass();
  await page.keyboard.type("1592");
  await expect(page.locator(".egg-quiz b")).toHaveText("3.141592");
  await page.keyboard.type("7");
  await expect(page.locator(".egg-quiz")).toContainText("6 digits. That was a 6.");
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`Startle warns before its jumpscare with motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/projects/startle");
    await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
    const icon = page.getByRole("button", { name: "Poke the Startle icon" });
    await expect(async () => {
      await icon.click();
      await expect(page.getByText("One more poke plays a jumpscare")).toBeVisible({ timeout: 300 });
    }).toPass({ intervals: [0] });
    await expect(page.locator(".egg-scare")).toHaveCount(0);
    await icon.click();
    if (reducedMotion === "reduce") {
      await expect(page.getByText("letting you go")).toBeVisible();
      await expect(page.locator(".egg-scare")).toHaveCount(0);
      return;
    }
    await expect(page.locator(".egg-scare video")).toHaveJSProperty("paused", false);
    await page.keyboard.press("Escape");
    await expect(page.getByText("Escape works")).toBeVisible();
    await pageIsUsable(page);
  });
}

test("the screenshot goes down until you climb out", async ({ page }) => {
  await page.goto("/projects/thiswebsite");
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
  const inside = page.getByRole("dialog", { name: "This website, inside this website" });
  await expect(async () => {
    // A slow machine can open it after the check below gives up, and then it covers the picture.
    if (!await inside.isVisible()) await page.locator('[data-egg="screenshot"]').click({ timeout: 500 });
    await expect(inside).toBeVisible({ timeout: 500 });
  }).toPass();
  await inside.click({ position: { x: 20, y: 200 } });
  await pageIsUsable(page);
});

test("the dice names the visitor without opening the project", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
  const tag = page.locator(".egg-tag b");
  await expect(async () => {
    await page.getByRole("button", { name: "Roll a username for me" }).click();
    await expect(tag).toHaveText(/^[A-Z][a-z]+[A-Z][a-z]+\d\d$/, { timeout: 500 });
  }).toPass();
  await expect(page).toHaveURL(/\/projects$/);
  await page.getByRole("button", { name: "Take off the name tag" }).click();
  await expect(tag).toHaveCount(0);
});

test("copied quotes are signed and copied addresses are not", async ({ page }) => {
  await openHome(page);
  const copy = (selector: string) => page.evaluate((target) => {
    getSelection()!.selectAllChildren(document.querySelector(target)!);
    const data = new DataTransfer();
    document.querySelector(target)!.dispatchEvent(new ClipboardEvent("copy", { clipboardData: data, bubbles: true, cancelable: true }));
    return data.getData("text/plain");
  }, selector);
  await expect.poll(() => copy("#faq dd")).toMatch(/ — stolen from Charlie$/);
  expect(await copy('footer a[href^="mailto"]')).toBe("");
});

/** The eggs load after the page, and the console note is the last thing they set up. */
const eggsReady = (page: Page) => page.waitForFunction(() => "eggs" in window);

test("the 404 falls off, climbs back, and can still be pulled to the homepage", async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/not-a-page");
  await eggsReady(page);
  const number = page.locator('[data-egg="lost"]');
  for (let i = 0; i < 5; i += 1) await number.click();
  await expect(page.getByText("Now it’s a 404 for a 404")).toBeVisible();
  await expect(number.locator("span").first()).toHaveCSS("rotate", /^(none|0deg)$/, { timeout: 10_000 });
  const box = (await number.boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  for (const [code, line] of [["418", "I’m a teapot"], ["503", "So close to nothing"], ["200", "Jackpot"]]) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 70, { steps: 5 });
    await page.mouse.up();
    // The line comes once every reel has stopped, and a pull before that is ignored.
    await expect(page.getByText(line)).toBeVisible({ timeout: 8000 });
    await expect(number).toHaveText(code);
  }
  await expect(page).toHaveURL(/\/$/);
});

test("printing the homepage gives a résumé and other pages print themselves", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium");
  await openHome(page);
  await eggsReady(page);
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".egg-resume")).toBeVisible();
  await expect(page.locator("#root")).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.locator("#root")).toBeVisible();

  await page.emulateMedia({ media: "screen" });
  await page.goto("/privacy");
  await eggsReady(page);
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".egg-resume")).toHaveCount(0);
  await expect(page.locator("#root")).toBeVisible();
});

test("the tab gets its own title back", async ({ page }) => {
  await openHome(page);
  await eggsReady(page);
  const title = await page.title();
  const hide = (hidden: boolean) => page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
  await hide(true);
  expect(await page.title()).toBe("Hello?");
  await hide(false);
  // Leaving again straight away must not make the joke permanent.
  await hide(true);
  await hide(false);
  await expect.poll(() => page.title()).toBe(title);
});

test("reaching the end of the privacy page earns a certificate that can be saved", async ({ page }) => {
  await page.goto("/privacy");
  await eggsReady(page);
  await page.locator(".blog-prose > p").last().scrollIntoViewIfNeeded();
  const certificate = page.getByRole("dialog", { name: /Certificate/ });
  await expect(certificate).toBeVisible({ timeout: 12_000 });
  await certificate.getByRole("textbox", { name: "Made out to" }).fill("Ada");
  await expect(certificate.getByRole("img")).toHaveAccessibleName(/made out to Ada/);
  const download = page.waitForEvent("download");
  await certificate.getByRole("button", { name: "Save it" }).click();
  expect((await download).suggestedFilename()).toBe("i-read-the-privacy-page.png");
  await certificate.getByRole("button", { name: "Close" }).click();
  await pageIsUsable(page);
});

test("losing the internet suggests going outside, once", async ({ page, context }) => {
  await openHome(page);
  await eggsReady(page);
  await context.setOffline(true);
  const outside = page.getByRole("dialog", { name: "You are offline. Go outside." });
  await expect(outside).toBeVisible();
  await outside.getByRole("button").click();
  await pageIsUsable(page);
  await context.setOffline(false);
  await context.setOffline(true);
  await page.waitForTimeout(1500);
  await expect(outside).toHaveCount(0);
  await context.setOffline(false);
});

test("goodnight turns the lights off and Escape turns them on", async ({ page }) => {
  await openHome(page);
  await eggsReady(page);
  await page.keyboard.type("goodnight");
  await expect(page.locator(".egg-dark")).toBeAttached();
  await page.keyboard.press("Escape");
  await expect(page.locator(".egg-dark")).toHaveCount(0);
});

test("the site follows the computer's clock into the past and back", async ({ page }) => {
  await page.clock.setFixedTime(new Date("1998-06-10T12:00:00"));
  await openHome(page);
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-year", "1998");
  await expect(page.getByRole("heading", { name: "Charlie’s Home Page" })).toBeVisible();
  await expect(page.getByText("Last updated June 10, 1998")).toBeAttached();
  await page.clock.setFixedTime(new Date("1984-06-10T12:00:00"));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(root).toHaveAttribute("data-year", "1984");
  await expect(page.getByRole("dialog", { name: "Charlie’s desktop, 1984" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-06-10T12:00:00"));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(root).not.toHaveAttribute("data-year");
  await page.keyboard.type("1998");
  await expect(root).toHaveAttribute("data-year", "1998");
  await page.keyboard.press("Escape");
  await expect(root).not.toHaveAttribute("data-year");
});

test("the 1998 homepage leads to the real pages", async ({ page }) => {
  await page.clock.setFixedTime(new Date("1998-06-10T12:00:00"));
  await openHome(page);
  await page.getByRole("dialog", { name: "Charlie’s Home Page, 1998" }).getByRole("link", { name: "Homelab" }).click();
  await expect(page).toHaveURL(/\/projects\/server$/);
  await eggsReady(page);
  await expect(page.locator("html")).not.toHaveAttribute("data-year");
  await pageIsUsable(page);
});

test("the 1984 desktop opens, moves and closes windows, and shuts down", async ({ page, isMobile }) => {
  await openHome(page);
  await eggsReady(page);
  await page.keyboard.type("1984");
  await page.getByRole("button", { name: "OK" }).click();
  const icon = page.getByRole("button", { name: "About Me", exact: true });
  if (isMobile) await icon.tap(); else await icon.dblclick();
  const panel = page.getByRole("region", { name: "About Me" });
  await expect(panel.getByText("I am a student developer")).toBeVisible();
  const before = (await panel.boundingBox())!;
  await page.mouse.move(before.x + before.width - 30, before.y + 8);
  await page.mouse.down();
  await page.mouse.move(before.x + before.width - 60, before.y + 48, { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => Math.round((await panel.boundingBox())!.y - before.y)).toBe(40);
  await page.getByRole("button", { name: "Close About Me" }).click();
  await expect(panel).toHaveCount(0);
  await page.getByRole("button", { name: "Special" }).click();
  await page.getByRole("menuitem", { name: "Shut Down" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-year");
  await pageIsUsable(page);
});

test("late visitors are sent to bed and holidays are only collected on the day", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-06-10T03:07:00"));
  await page.goto("/?holiday=halloween");
  await eggsReady(page);
  expect(await page.evaluate(() => localStorage.getItem("holidays-seen"))).toBeNull();
  await page.goto("/");
  await expect(page.getByText("Go to bed. I’m")).toBeVisible();
  await eggsReady(page);
  await page.clock.setFixedTime(new Date("2026-10-31T12:00:00"));
  await page.goto("/");
  await expect(page.getByText("1 of 14 holidays collected")).toBeVisible();
  await page.goto("/");
  await eggsReady(page);
  expect(await page.evaluate(() => localStorage.getItem("holidays-seen"))).toBe('["halloween"]');
});
