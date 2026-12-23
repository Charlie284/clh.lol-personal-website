import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import { renderToString } from "react-dom/server";
import Home from "./Home";

const motionPreference = vi.hoisted(() => ({ value: null as boolean | null }));
vi.mock("framer-motion", async (importOriginal) => ({
  ...await importOriginal<typeof import("framer-motion")>(),
  useReducedMotion: () => motionPreference.value,
}));

describe("homepage hydration", () => {
  afterEach(() => { motionPreference.value = null; });

  it("retains the prerendered content when the browser requests reduced motion", () => {
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(<MemoryRouter><Home /></MemoryRouter>);
    const prerenderedHeading = container.querySelector("h1");
    const onRecoverableError = vi.fn();

    motionPreference.value = true;
    render(<MemoryRouter><Home /></MemoryRouter>, { container, hydrate: true, onRecoverableError });

    expect(container.querySelector("h1")).toBe(prerenderedHeading);
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});

function LocationProbe() {
  const location = useLocation();
  return <output aria-label="Current path">{location.pathname}</output>;
}

describe("Homepage work", () => {
  it("opens the lead project with one click", async () => {
    render(<MemoryRouter><Home /><LocationProbe /></MemoryRouter>);
    fireEvent.click(screen.getByRole("link", { name: "Startle" }));
    await waitFor(() =>
      expect(screen.getByRole("status", { name: "Current path" })).toHaveTextContent("/projects/startle"),
    );
  });

  it("shows the same projects on every visit and opens repositories in a new tab", () => {
    const visit = () => {
      const view = render(<MemoryRouter><Home /></MemoryRouter>);
      const work = within(screen.getByRole("region", { name: "Featured projects" }));
      const links = work.getAllByRole("link").map((link) => link.getAttribute("href"));
      expect(work.getByRole("link", { name: /Pi Calc/ })).toHaveAttribute("target", "_blank");
      expect(work.getByRole("link", { name: /Pi Calc/ })).toHaveAttribute("rel", "noopener noreferrer");
      view.unmount();
      return links;
    };
    const first = visit();
    expect(first).toEqual([
      "/projects/startle", "/projects/new-trier-block", "/projects/server",
      "https://github.com/Charlie284/pi-calc", "/projects/thiswebsite",
      "https://github.com/Charlie284/sysinfo", "https://github.com/Charlie284/random-username-generator", "/projects",
    ]);
    expect(visit()).toEqual(first);
  });

  it("links to the three newest posts and to email from the availability answer", () => {
    render(<MemoryRouter><Home /></MemoryRouter>);
    const writing = within(screen.getByRole("region", { name: "Lately I wrote" }));
    expect(writing.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Email me" })).toHaveAttribute("href", "mailto:Charlie@clh.lol");
  });
});

describe("Holidays", () => {
  const renderOn = (month: number, day: number) => {
    vi.useFakeTimers({ now: new Date(2027, month - 1, day, 12), toFake: ["Date"] });
    return render(<MemoryRouter><Home /></MemoryRouter>).container;
  };
  afterEach(() => {
    motionPreference.value = null;
    vi.useRealTimers();
  });

  it.each([
    [1, 1, "Happy New Year, I’m"],
    [2, 14, "Happy Valentine’s Day, I’m"],
    [3, 14, "Happy Pi Day, I’m"],
    [4, 17, "It’s my birthday! I’m"],
    [3, 28, "Happy Easter, I’m"],
    [5, 4, "May the 4th be with you, I’m"],
    [7, 4, "Happy 4th of July, I’m"],
    [9, 13, "Happy Programmer’s Day, I’m"],
    [9, 19, "Ahoy, I’m"],
    [10, 31, "Happy Halloween, I’m"],
    [11, 25, "Happy Thanksgiving, I’m"],
  ])("replaces the dot on %i/%i without changing the heading", (month, day, greeting) => {
    const container = renderOn(month, day);
    expect(screen.getByText(greeting)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Charlie" })).toBeInTheDocument();
    expect(container.querySelector("[data-holiday-dot]")).toBeInTheDocument();
    expect(container.querySelector("[data-snow]")).not.toBeInTheDocument();
  });

  it("turns the i upside down on April 1 and says nothing about it", () => {
    const container = renderOn(4, 1);
    expect(screen.getByText("Hi, I’m")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Charlie" })).toBeInTheDocument();
    expect(container.querySelector("[data-upside-down]")).toHaveTextContent("i");
  });

  it("snows only at Christmas", () => {
    const container = renderOn(12, 24);
    expect(screen.getByText("Happy holidays, I’m")).toBeInTheDocument();
    expect(container.querySelector("[data-snow]")).toBeInTheDocument();
    expect(container.querySelector("[data-holiday-dot]")).not.toBeInTheDocument();
  });

  it("shows the usual greeting on other days", () => {
    const container = renderOn(12, 27);
    expect(screen.getByText("Hi, I’m")).toBeInTheDocument();
    expect(container.querySelector("[data-snow], [data-holiday-dot]")).not.toBeInTheDocument();
  });
});

describe("Loose dot", () => {
  const clickLetterI = (search: string, clientY: number) => {
    window.history.replaceState(null, "", `/${search}`);
    const { container } = render(<MemoryRouter><Home /></MemoryRouter>);
    const letter = container.querySelectorAll<HTMLElement>("[data-hero-letter]")[5];
    letter.style.fontSize = "200px";
    fireEvent.click(letter, { clientY });
    return letter;
  };
  afterEach(() => {
    window.history.replaceState(null, "", "/");
    document.querySelectorAll("[data-loose-dot]").forEach((dot) => dot.remove());
  });

  it("falls off when clicked and leaves the heading readable", () => {
    const letter = clickLetterI("", 20);
    expect(document.querySelector("[data-loose-dot]")).toBeInTheDocument();
    expect(letter).toHaveTextContent("ı");
    expect(screen.getByRole("heading", { level: 1, name: "Charlie" })).toBeInTheDocument();
  });

  it("drops the holiday artwork when there is some", () => {
    const letter = clickLetterI("?holiday=halloween", 20);
    expect(document.querySelector("[data-loose-dot] svg")).toBeInTheDocument();
    expect(letter.querySelector("[data-holiday-dot]")).not.toBeVisible();
  });

  it.each([
    ["the stem is clicked", "", 120],
    ["the i is upside down", "?holiday=april-fools", 20],
    ["the i is a lightsaber", "?holiday=may-4", 20],
  ])("stays put when %s", (_, search, clientY) => {
    clickLetterI(search, clientY);
    expect(document.querySelector("[data-loose-dot]")).not.toBeInTheDocument();
  });
});

describe("Homepage contact", () => {
  it("links to Charlie's GitHub profile from the hero", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    const githubLink = screen.getByRole("link", {
      name: "Charlie284 on GitHub",
    });
    expect(githubLink).toHaveAttribute("href", "https://github.com/Charlie284/");
    expect(githubLink).toHaveAttribute("target", "_blank");
  });

  it("does not repeat the GitHub profile callout below the homepage content", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole("link", {
        name: /Most of my code lives on GitHub/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("does not repeat the contact callout on the homepage", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole("heading", { name: "Want to talk?" }),
    ).not.toBeInTheDocument();
  });
});
