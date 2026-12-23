export type EggCommand = {
  id: string;
  label: string;
  detail: string;
  /** Shown above the real results instead of replacing them. */
  withResults?: boolean;
  action: () => void;
};

// The palette hands focus and scrolling back a frame after a command runs.
const paletteClosed = () => new Promise<void>((resolve) => { requestAnimationFrame(() => { window.setTimeout(resolve); }); });
const programs = () => paletteClosed().then(() => import("./programs"));
const moods = () => paletteClosed().then(() => import("./moods"));
const digits = () => paletteClosed().then(() => import("./pi"));
/** An egg that fails to load offline is only a joke that did not land. */
const run = (start: Promise<unknown>) => { start.catch(() => {}); };

const greetings = new Map([
  ["hello", "Hi. This is a search box. But hi."],
  ["hi", "Hello yourself."],
  ["hey", "Oh, hey. I didn’t see you typing there."],
]);

/** What the command palette does with things that are not really searches. */
export function findEggCommand(query: string, navigate: (path: string) => void): EggCommand | null {
  const q = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (/^sudo rm -(rf|fr) \/?\*?$/.test(q)) {
    return { id: "sudo-rm", label: "sudo rm -rf /", detail: "This deletes the whole website. Are you sure?", action: () => run(programs().then((m) => m.removeSite())) };
  }
  if (/^rm -(rf|fr)\b/.test(q)) {
    return { id: "rm", label: "Permission denied", detail: "You are not root. There is a word for that.", action: () => run(programs().then((m) => m.askNicely())) };
  }
  if (/^sudo\b/.test(q)) {
    return { id: "sudo", label: "sudo", detail: "You may run exactly one command here: rm -rf /", action: () => run(programs().then((m) => m.sudoList())) };
  }
  const greeting = greetings.get(q);
  if (greeting) {
    return { id: "hello", label: greeting, detail: "Press Enter to say it to me instead.", action: () => { window.location.href = "mailto:Charlie@clh.lol"; } };
  }
  switch (q) {
    case "vim": case "nvim":
      return { id: "vim", label: "Open vim", detail: "Are you sure you know how to leave?", action: () => run(programs().then((m) => m.vim())) };
    case "emacs":
      return { id: "vim", label: "Emacs", detail: "A fine operating system. Here’s vim.", action: () => run(programs().then((m) => m.vim())) };
    case "neofetch": case "fastfetch":
      return { id: "neofetch", label: "neofetch", detail: "Show off a little.", action: () => run(programs().then((m) => m.neofetch())) };
    case "electron":
      return { id: "electron", label: "Electron", detail: "Requires a small download.", withResults: true, action: () => run(programs().then((m) => m.downloadChromium(() => navigate("/blog/why-even-good-electron-apps-are-shit")))) };
    case "goodnight": case "good night":
      return { id: "goodnight", label: "Turn off the lights", detail: "Goodnight.", action: () => run(moods().then((m) => m.turnLightsOff())) };
    case "1998": case "1984":
      return { id: "year", label: `Go to ${q}`, detail: "It was a simpler website.", withResults: true, action: () => run(moods().then((m) => m.visitYear(q))) };
    case "holidays":
      return { id: "holidays", label: "Holidays collected", detail: "One for each you have visited on.", withResults: true, action: () => run(moods().then((m) => m.showHolidays())) };
    case "pi": case "314": case "π":
      return { id: "pi", label: "Calculate pi", detail: "Every digit that fits. Or type 314 on any page.", withResults: true, action: () => run(digits().then((m) => m.fillWithPi())) };
    case "3.14":
      return { id: "pi-quiz", label: "How much pi do you know?", detail: "Keep typing digits after 3.14.", withResults: true, action: () => run(digits().then((m) => m.startPiQuiz())) };
  }
  return null;
}
