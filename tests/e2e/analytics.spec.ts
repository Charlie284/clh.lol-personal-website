import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("browsing and newsletter signup work without cookies or PostHog", async ({ page, context }) => {
  const requests: string[] = [];
  await page.route(/https:\/\/[^/]*posthog\.com\//, async route => {
    requests.push(route.request().url());
    await route.abort();
  });
  let kitPost: string | null = null;
  await page.route("https://app.kit.com/forms/9788220/subscriptions", async route => {
    expect(route.request().method()).toBe("POST");
    kitPost = route.request().postData();
    await route.fulfill({ contentType: "text/html", body: "<p>Submission received</p>" });
  });

  await page.goto("/");
  await expect(page.locator('[data-route-ready="true"]')).toBeVisible();
  await page.getByRole("link", { name: "See Startle", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/startle$/);
  await page.getByRole("navigation").getByRole("link", { name: "Blog" }).click();
  const email = page.getByRole("textbox", { name: "Email address", exact: true });
  const submit = page.getByRole("button", { name: "Send me new posts", exact: true });
  await email.fill("invalid");
  await submit.click();
  expect(kitPost).toBeNull();
  expect(await context.cookies()).toEqual([]);

  await email.fill("reader@example.com");
  await submit.click();
  await expect(page.getByText("Submission received")).toBeVisible();
  expect(new URLSearchParams(kitPost ?? "").get("email_address")).toBe("reader@example.com");
  expect(requests).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});
