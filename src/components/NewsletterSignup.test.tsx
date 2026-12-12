import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import NewsletterSignup from "./NewsletterSignup";

describe("NewsletterSignup", () => {
  it("describes the newsletter and exposes the privacy link", () => {
    render(
      <MemoryRouter>
        <NewsletterSignup source="blog" />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Still learning." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Every so often, I write about something I built/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "privacy note" })).toHaveAttribute(
      "href",
      "/privacy",
    );
  });

  it("posts email addresses to the published Kit form", () => {
    render(
      <MemoryRouter>
        <NewsletterSignup source="article" />
      </MemoryRouter>,
    );

    const email = screen.getByLabelText("Email address");
    const form = email.closest("form");

    expect(email).toBeEnabled();
    expect(screen.getByRole("button", { name: /send me new posts/i })).toBeEnabled();
    expect(form).toHaveAttribute(
      "action",
      "https://app.kit.com/forms/9788220/subscriptions",
    );
    expect(form).toHaveAttribute("method", "post");
  });
});
