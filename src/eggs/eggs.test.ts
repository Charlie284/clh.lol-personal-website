import { describe, expect, it, vi } from "vitest";
import { findEggCommand } from "./commands";
import { piDigits } from "./pi";

describe("egg commands", () => {
  it("only deletes the site with sudo", () => {
    expect(findEggCommand("rm -rf /", vi.fn())?.id).toBe("rm");
    expect(findEggCommand("sudo rm -rf /", vi.fn())?.id).toBe("sudo-rm");
    expect(findEggCommand(" SUDO  rm -fr / ", vi.fn())?.id).toBe("sudo-rm");
    expect(findEggCommand("sudo make me a sandwich", vi.fn())?.id).toBe("sudo");
  });

  it("leaves real searches alone", () => {
    for (const query of ["", "startle", "python", "pixel", "history", "electron apps", "constructor"]) {
      expect(findEggCommand(query, vi.fn())).toBeNull();
    }
  });

  it("keeps the Electron post reachable", () => {
    expect(findEggCommand("electron", vi.fn())?.withResults).toBe(true);
  });
});

describe("piDigits", () => {
  it("is exact, including at the length it was asked for", () => {
    expect(piDigits(50)).toBe("31415926535897932384626433832795028841971693993751");
    // The Feynman point: six nines starting at the 762nd decimal.
    expect(piDigits(768).slice(-6)).toBe("999999");
    expect(piDigits(9000)).toHaveLength(9000);
  });
});
