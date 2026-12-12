import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import NewsletterConfirmed from "./NewsletterConfirmed";

it("explains the Kit confirmation step without assuming a direct visitor subscribed", () => {
  render(
    <MemoryRouter>
      <NewsletterConfirmed />
    </MemoryRouter>,
  );

  expect(screen.getByRole("heading", { name: "Thanks for reading." })).toBeInTheDocument();
  expect(screen.getByText(/follow the link in the email from Kit/i)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back home" })).toHaveAttribute("href", "/");
});
