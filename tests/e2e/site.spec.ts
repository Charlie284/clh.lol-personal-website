import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("production responses contain meaningful content before JavaScript runs", async ({
  request,
}) => {
  const sitemapResponse = await request.get("/sitemap.xml");
  expect(sitemapResponse.ok()).toBe(true);
  const sitemap = await sitemapResponse.text();
  const routes = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (match) =>
    new URL(match[1]).pathname,
  );
  expect(routes).toContain("/");
  expect(routes).toContain("/projects/startle");
  expect(new Set(routes).size).toBe(routes.length);

  for (const route of [...routes, "/newsletter-confirmed", "/404.html"]) {
    const response = await request.get(route);
    expect(response.ok()).toBe(true);

    const html = await response.text();
    const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";
    const root = body.match(/<div id="root">([\s\S]*?)<\/div>/i)?.[1] ?? "";

    expect(body).toContain("<div id=\"root\">");
    expect(root.trim(), `${route} should contain prerendered markup`).not.toBe("");
    expect(body, `${route} should contain its primary heading`).toMatch(/<h1\b/i);
    expect(body, `${route} should not require React to reveal hidden route content`)
      .not.toMatch(/<template id="B:|<div hidden id="S:/);

    const canonicalPath = route === "/404.html" ? "/404" : route;
    const canonical = new URL(canonicalPath, "https://clh.lol").toString();
    expect(html).toContain(`<link rel="canonical" href="${canonical}">`);
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/<meta name="description"/g)).toHaveLength(1);
    expect(html.match(/<meta property="og:title"/g)).toHaveLength(1);
    expect(html.match(/<meta name="twitter:title"/g)).toHaveLength(1);
  }
});

test("article responses include BlogPosting structured data", async ({ request }) => {
  const response = await request.get("/blog/why-i-hate-raycast");
  expect(response.ok()).toBe(true);

  const html = await response.text();
  const structuredData = Array.from(
    html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
    (match) => JSON.parse(match[1]) as Record<string, unknown>,
  );
  const article = structuredData.find((entry) => entry["@type"] === "BlogPosting");

  expect(article).toMatchObject({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: "Why I Hate Raycast",
    datePublished: "2026-08-12",
    dateModified: "2026-08-12",
    url: "https://clh.lol/blog/why-i-hate-raycast",
    author: {
      "@type": "Person",
      name: "Charlie H",
    },
  });
});

test("prerendered metadata stays stable after hydration", async ({ page, request }) => {
  const cases = [
    {
      path: "/",
      title: "Charlie H — Developer Portfolio",
      description: "Charlie is a student developer building a macOS app, websites, and a homelab.",
      robots: "index, follow",
    },
    {
      path: "/newsletter-confirmed",
      title: "Newsletter — Charlie H",
      description: "How to confirm your Still Learning newsletter subscription through Kit.",
      robots: "noindex, nofollow",
    },
  ];

  for (const metadata of cases) {
    const response = await request.get(metadata.path);
    expect(response.ok()).toBe(true);
    const html = await response.text();

    expect(html).toContain(`<title>${metadata.title}</title>`);
    expect(html).toContain(`<meta name="description" content="${metadata.description}">`);
    expect(html).toContain(`<meta name="robots" content="${metadata.robots}">`);
    expect(html).toContain(`<meta property="og:title" content="${metadata.title}">`);
    expect(html).toContain(`<meta name="twitter:title" content="${metadata.title}">`);

    await page.goto(metadata.path);
    await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
    await expect(page).toHaveTitle(metadata.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      metadata.description,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      metadata.robots,
    );
  }
});

test("client navigation replaces route-specific metadata", async ({ page }) => {
  await page.goto("/blog");
  await page.getByRole("link", { name: /Why I Hate Raycast/i }).first().click();

  await expect(page).toHaveURL(/\/blog\/why-i-hate-raycast$/);
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
    "content",
    "Why I Hate Raycast — Charlie H",
  );
  await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute(
    "content",
    "2026-08-12",
  );
  await expect
    .poll(() =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
          .map((script) => JSON.parse(script.textContent ?? "{}") as Record<string, unknown>)
          .some((entry) => entry["@type"] === "BlogPosting"),
      ),
    )
    .toBe(true);

  await page.locator("header").getByRole("link", { name: "Home" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
    "content",
    "Charlie H — Developer Portfolio",
  );
  await expect(page.locator('meta[property="article:published_time"]')).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
          .map((script) => JSON.parse(script.textContent ?? "{}") as Record<string, unknown>)
          .every((entry) => entry["@type"] !== "BlogPosting"),
      ),
    )
    .toBe(true);
});

test("prerendered pages remain readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  try {
    for (const path of [
      "/",
      "/projects",
      "/projects/startle",
      "/blog/why-i-hate-raycast",
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("#main-content > div")).toHaveCSS("opacity", "1");
    }
  } finally {
    await context.close();
  }
});

test("prerendered pages hydrate without browser errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  const paths = [
    "/",
    "/projects",
    "/blog",
    "/blog/why-i-hate-raycast",
    "/privacy",
    "/newsletter-confirmed",
    "/projects/server",
    "/projects/startle",
    "/projects/thiswebsite",
    "/404.html",
  ];

  for (const path of paths) {
    errors.length = 0;
    await page.goto(path);
    await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(errors, `${path} should hydrate cleanly`).toEqual([]);
  }
});

test("returning visitors lose only obsolete site cookies", async ({ context, page, baseURL }) => {
  await context.addCookies([
    { name: "clh_cookie_choice", value: "allow-v2", url: baseURL! },
    { name: "clh_newsletter_subscription_confirmed", value: "1", url: baseURL! },
    { name: "clh_newsletter_signup_submitted", value: "1", url: baseURL! },
    { name: "clh_newsletter_last_visit", value: "123", url: baseURL! },
    { name: "unrelated", value: "keep", url: baseURL! },
  ]);

  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  for (const path of ["/", "/blog", "/privacy"]) {
    errors.length = 0;
    await page.goto(path);
    await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(errors, `${path} should hydrate cleanly`).toEqual([]);
    expect((await context.cookies()).map(cookie => cookie.name)).toEqual(["unrelated"]);
  }
});

test("primary navigation and command palette reach public routes", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Charlie H/);

  const navigation = page.locator("header");
  await expect(navigation.getByRole("link")).toHaveCount(3);
  await expect(navigation.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Blog" })).toBeVisible();
  await expect(
    navigation.getByRole("link", { name: "GitHub profile" }),
  ).toHaveCount(0);
  await expect(
    navigation.getByRole("link", { name: "Privacy" }),
  ).toHaveCount(0);

  const homeLabel = navigation.getByText("Home", { exact: true });
  await expect(homeLabel).toHaveCSS("font-size", "15px");

  await navigation.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page
      .getByRole("contentinfo")
      .getByRole("link", { name: "Privacy" }),
  ).toHaveAttribute("href", "/privacy");

  if (!testInfo.project.name.startsWith("mobile")) {
    await page.keyboard.press("/");
    const palette = page.getByRole("dialog", { name: "Command palette" });
    await expect(palette).toBeVisible();
    await palette.getByRole("combobox", { name: "Search commands" }).fill("writing");
    await palette.getByRole("option", { name: /Blog/i }).click();
    await expect(page).toHaveURL(/\/blog$/);
  }
});

test("homepage shows real product screens that load", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
  const images = page.getByRole("region", { name: "Featured projects" }).getByRole("img");
  await expect(images).toHaveCount(2);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  }
});

test("homepage keeps the journey concise with work visible on arrival", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith("mobile"));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Email Charlie Harper", exact: true })).toBeInViewport();
  await expect(page.getByRole("img", { name: /Startle/ })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight)).toBeLessThanOrEqual(10);
  const top = (selector: string) => page.locator(selector).evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
  expect(await top("#newsletter")).toBeGreaterThan(await top("#faq"));
});

test("homepage gives mobile visitors labeled navigation and usable touch targets", async ({
  page,
}, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("mobile"));
  await page.goto("/");

  await expect(page.locator("header").getByText("Projects", { exact: true })).toBeVisible();

  for (const target of [
    page.locator("header").getByRole("link", { name: "Home" }),
    page.getByRole("link", { name: "Email Charlie Harper", exact: true }).first(),
  ]) {
    const box = await target.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  await expect(page.getByText("Press / for quick navigation")).toBeHidden();
});

test("homepage links its work to real project evidence", async ({ page }) => {
  await page.goto("/");
  const work = page.getByRole("region", { name: "Featured projects" });
  await expect(work.getByRole("link", { name: "Startle", exact: true })).toHaveAttribute("href", "/projects/startle");
  await expect(work.getByRole("link", { name: "New Trier Block", exact: true })).toHaveAttribute("href", "/projects/new-trier-block");
  await expect(work.getByRole("link", { name: "Read how it is set up" })).toHaveAttribute("href", "/projects/server");
});

test("Startle case-study heading and introduction keep separate geometry", async ({
  page,
}) => {
  await page.goto("/projects/startle");

  const headingGeometry = await page
    .getByRole("heading", { level: 1, name: "Startle", exact: true })
    .evaluate((element) => ({
      bounds: element.getBoundingClientRect().toJSON(),
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
  const introBounds = await page
    .getByText(/^A menu bar app that plays local videos on a schedule/)
    .evaluate((element) => element.getBoundingClientRect().toJSON());

  const verticallySeparated = headingGeometry.bounds.bottom <= introBounds.top;
  const horizontallySeparated = headingGeometry.bounds.right <= introBounds.left;
  expect(headingGeometry.scrollWidth).toBeLessThanOrEqual(
    headingGeometry.clientWidth,
  );
  expect(verticallySeparated || horizontallySeparated).toBe(true);
});

test("pages fit the viewport and avoid accessibility violations", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const paths = [
    "/",
    "/projects",
    "/blog",
    "/blog/why-i-hate-raycast",
    "/privacy",
    "/newsletter-confirmed",
    "/projects/server",
    "/projects/startle",
    "/projects/thiswebsite",
    "/404.html",
  ];

  for (const path of paths) {
    await test.step(path, async () => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("#main-content > div")).toHaveCSS("opacity", "1");
      await page.waitForTimeout(1_000);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }
});

test("production app reloads and navigates previously visited pages offline", async ({ page, context }) => {
  await page.goto("/");

  // Unvisited pages are no longer downloaded speculatively during installation.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), { once: true });
      });
    }
  });
  await page.locator("header").getByRole("link", { name: "Projects" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Things I’ve\s*built/i);
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
  await page.locator("header").getByRole("link", { name: "Home" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Charlie" })).toBeVisible();
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();

  const serviceWorker = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), {
          once: true,
        });
      });
    }
    return {
      scriptUrl: registration.active?.scriptURL ?? "",
      cacheUrls: (await Promise.all(
        (await caches.keys())
          .filter((key) => key.startsWith("charlie-site-"))
          .map(async (key) => (await (await caches.open(key)).keys()).map((request) => request.url)),
      )).flat(),
    };
  });

  expect(serviceWorker.scriptUrl).toMatch(/\/sw\.js$/);
  expect(serviceWorker.cacheUrls.some((url) => /\/assets\/.*\.js$/.test(url))).toBe(true);
  expect(serviceWorker.cacheUrls.some((url) => /\/assets\/.*\.css$/.test(url))).toBe(true);

  const failedOfflineAssets: string[] = [];
  page.on("requestfailed", (request) => {
    const resourceType = request.resourceType();
    const isStaticAsset = resourceType === "script" || resourceType === "stylesheet";
    if (isStaticAsset && new URL(request.url()).origin === new URL(page.url()).origin) {
      failedOfflineAssets.push(`${resourceType}: ${request.url()}`);
    }
  });

  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Charlie" })).toBeVisible();

    await page.locator("header").getByRole("link", { name: "Projects" }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Things I’ve\s*built/i);
    expect(failedOfflineAssets, "same-origin assets should load from the service-worker cache")
      .toEqual([]);
  } finally {
    await context.setOffline(false);
  }
});


test("blog listings do not download articles until one is opened", async ({ page }) => {
  const articles = new Set<string>();
  page.on("request", (request) => {
    const filename = new URL(request.url()).pathname;
    if (/\/assets\/2026-.*\.js$/.test(filename)) articles.add(filename);
  });
  await page.goto("/blog");
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  expect([...articles]).toEqual([]);

  await page.getByRole("link", { name: /Why I Hate Raycast/i }).first().click();
  await expect(page.locator("article h2").first()).toBeVisible();
  expect([...articles]).toHaveLength(1);
  expect([...articles][0]).toContain("why-i-hate-raycast");
});
