import { getHoliday, holidayIds } from "../lib/holidays";
import { hints } from "./hints";
import type { Era } from "./past";
import { add, move, say } from "./stage";

const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

let darkness: HTMLElement | null = null;
export function turnLightsOff() {
  if (darkness) return;
  darkness = add("egg-dark");
  darkness.style.setProperty("--x", `${pointer.x}px`);
  darkness.style.setProperty("--y", `${pointer.y}px`);
  darkness.animate([{ opacity: 0 }, { opacity: 1 }], 900);
  void say("Goodnight. Tap or press Escape for morning.");
}
function turnLightsOn() {
  const night = darkness;
  darkness = null;
  void night?.animate([{ opacity: 1 }, { opacity: 0 }], 500).finished.then(() => night.remove());
}

const root = document.documentElement;
export const inThePast = () => root.dataset.year !== undefined;

let leaveYear = () => {};
export async function visitYear(era: Era | null, note = "Type 2026 or press Escape to come home.") {
  if (!era && !inThePast()) return;
  leaveYear();
  leaveYear = () => {};
  delete root.dataset.year;
  if (!era) { void say("Back to the present. It’s fine here."); return; }
  root.dataset.year = era;
  try {
    const { openYear } = await import("./past");
    // Someone can change their mind, or their clock, while this loads.
    if (root.dataset.year === era && !document.querySelector(`.egg-${era}`)) leaveYear = openYear(era, note, (next) => { void visitYear(next); });
  } catch {
    delete root.dataset.year;
  }
}

/** A computer that thinks it is the past gets the site it is expecting. */
function followClock(signal: AbortSignal) {
  let believed = new Date().getFullYear();
  const eraOf = (year: number): Era | null => year >= 1980 && year < 1990 ? "1984" : year >= 1990 && year < 2006 ? "1998" : null;
  const check = (first = false) => {
    const year = new Date().getFullYear();
    if (!first && year === believed) return;
    believed = year;
    const era = eraOf(year);
    // Links to the other pages still work, so only the homepage opens in the past.
    if (first && window.location.pathname !== "/") return;
    void visitYear(era, `Your clock says ${year}, so here you go. Press Escape for 2026.`);
  };
  check(true);
  // Changing the clock means leaving for the settings app and coming back.
  window.addEventListener("focus", () => check(), { signal });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); }, { signal });
}

function putCursorToSleep(signal: AbortSignal) {
  let timer = 0;
  let snoring: HTMLElement | null = null;
  const sleep = () => {
    if (document.hidden || !document.querySelector(".custom-cursor") || document.querySelector("[aria-modal='true']")) return;
    root.classList.add("egg-asleep");
    snoring = add("egg-snore", "<i>z</i><i>z</i><i>z</i>");
    snoring.setAttribute("aria-hidden", "true");
    snoring.style.left = `${pointer.x}px`;
    snoring.style.top = `${pointer.y}px`;
  };
  const wake = (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    darkness?.style.setProperty("--x", `${pointer.x}px`);
    darkness?.style.setProperty("--y", `${pointer.y}px`);
    window.clearTimeout(timer);
    if (event.pointerType === "mouse") timer = window.setTimeout(sleep, 12000);
    if (!snoring) return;
    snoring.remove();
    snoring = null;
    root.classList.remove("egg-asleep");
    const alarm = add("egg-alarm", "!");
    alarm.style.left = `${pointer.x}px`;
    alarm.style.top = `${pointer.y}px`;
    void move(alarm, [{ transform: "translate(-50%, 0) scale(.4)" }, { transform: "translate(-50%, -44px) scale(1.2)", offset: 0.3 }, { transform: "translate(-50%, -38px)", opacity: 0 }], { duration: 900 }).finished.then(() => alarm.remove());
  };
  window.addEventListener("pointermove", wake, { passive: true, signal });
  window.addEventListener("pointerdown", wake, { passive: true, signal });
  signal.addEventListener("abort", () => window.clearTimeout(timer));
}

function missTheVisitor(signal: AbortSignal) {
  const lines = ["Hello?", "I can still see you", "It’s just another tab, right?", "Come back :("];
  const relief = "Oh, thank god";
  let title = "";
  let timer = 0;
  document.addEventListener("visibilitychange", () => {
    window.clearInterval(timer);
    if (document.hidden) {
      // Leaving again mid-relief must not save the joke as the real title.
      if (document.title !== relief) title = document.title;
      let line = 0;
      document.title = lines[0];
      timer = window.setInterval(() => {
        line = Math.min(line + 1, lines.length - 1);
        document.title = lines[line];
      }, 1500);
    } else if (title) {
      document.title = relief;
      const restore = title;
      window.setTimeout(() => { if (document.title === relief) document.title = restore; }, 1800);
    }
  }, { signal });
}

// Only repeats what the site already says, so there is nothing extra to keep true.
const resume = `<h1>Charlie Harper</h1><p>Student developer, Illinois. clh.lol, Charlie@clh.lol, github.com/Charlie284</p>
<h2>What I build</h2><dl><dt>Startle</dt><dd>A macOS menu bar app that plays local videos on a schedule. Swift, SwiftUI, AppKit, AVFoundation.</dd><dt>New Trier Block</dt><dd>An iOS and Android app with bell schedules, a current-period countdown, and personal class schedules. Flutter, Dart.</dd><dt>Pi Calc</dt><dd>Calculates pi with the Chudnovsky algorithm and GMP-backed arithmetic. Rust.</dd><dt>Homelab</dt><dd>An old PC running Ubuntu Server, Docker, and Portainer.</dd></dl>
<h2>What I work with</h2><p>Swift, TypeScript, React, Rust, Flutter, Linux, Docker</p>
<h2>Looking for</h2><p>Internships, part-time roles, and small contract projects.</p><footer>You printed a website. I respect that.</footer>`;

/** Printing the homepage gives you something worth handing to someone. Other pages print themselves. */
function printResume(signal: AbortSignal) {
  window.addEventListener("beforeprint", () => {
    document.querySelector(".egg-resume")?.remove();
    if (window.location.pathname === "/") add("egg-resume", resume);
  }, { signal });
  window.addEventListener("afterprint", () => document.querySelector(".egg-resume")?.remove(), { signal });
}

const COLLECTION = "holidays-seen";
function collected() {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(COLLECTION) ?? "[]");
    return holidayIds.filter((id) => Array.isArray(saved) && saved.includes(id));
  } catch {
    return [];
  }
}

export function showHolidays() {
  const seen = collected();
  const stamps = document.createElement("span");
  stamps.className = "egg-stamps";
  stamps.setAttribute("aria-hidden", "true");
  for (const id of holidayIds) stamps.append(Object.assign(document.createElement("i"), { className: seen.includes(id) ? "egg-stamped" : "" }));
  const line = seen.length === holidayIds.length ? "Every holiday collected. You have been here a lot." : seen.length ? `${seen.length} of ${holidayIds.length} holidays collected.` : `None of ${holidayIds.length} holidays yet. Come back on one.`;
  void say(line, 6000, stamps);
}

function collectHoliday() {
  // `?holiday=` is for looking. Collecting one takes showing up.
  const today = getHoliday(new Date(), "");
  const seen = collected();
  if (!today || window.location.pathname !== "/" || seen.includes(today.id)) return;
  try { localStorage.setItem(COLLECTION, JSON.stringify([...seen, today.id])); } catch { return; }
  window.setTimeout(showHolidays, 1200);
}

function leaveConsoleNote() {
  Object.assign(window, { eggs: () => { console.table(hints); return `${hints.length} hints. No spoilers.`; } });
  console.log("%cOh, hi.", "font: 600 28px Georgia, serif");
  console.log("You opened the console, so we’d probably get along.\nThis site has easter eggs. Run eggs() for hints.");
}

/** Links left in the page source and in the file written for AI assistants. */
function greetInsiders() {
  if (window.location.hash === "#view-source") void say("You read the source. We’d get along.", 6000);
  if (window.location.hash === "#robot-gossip") void say("A robot told you about the dot, didn’t it.", 6000);
}

export function startMoods(signal: AbortSignal) {
  putCursorToSleep(signal);
  missTheVisitor(signal);
  printResume(signal);
  collectHoliday();
  leaveConsoleNote();
  greetInsiders();
  followClock(signal);
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    turnLightsOn();
    // Once a year is open it takes the keyboard. This is for leaving while it loads.
    void visitYear(null);
  }, { signal });
  window.addEventListener("pointerdown", (event) => { if (event.pointerType !== "mouse") turnLightsOn(); }, { signal });
}
