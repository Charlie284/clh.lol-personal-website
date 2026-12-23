import { listenForLostPages } from "./lost";
import { startMoods, turnLightsOff, visitYear } from "./moods";
import { listenForOffline } from "./outside";
import { fillWithPi, startPiQuiz } from "./pi";
import { fallIntoScreenshot, nameVisitor, rebootHomelab } from "./programs";
import { pokeStartle } from "./startle";
import { move, prefersStillness, say, spring } from "./stage";

const typingIn = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

const words: [string, () => void][] = [
  ["3.14", startPiQuiz],
  ["314", () => { void fillWithPi(); }],
  ["goodnight", turnLightsOff],
  ["1998", () => { void visitYear("1998"); }],
  ["1984", () => { void visitYear("1984"); }],
];

/** Words typed at the page itself, outside any field. */
function listenForWords(signal: AbortSignal) {
  let typed = "";
  let last = 0;
  window.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1 || event.key === " " || typingIn(event.target)) return;
    if (document.querySelector("[aria-modal=\"true\"]")) return;
    typed = ((event.timeStamp - last > 3000 ? "" : typed) + event.key).slice(-9);
    last = event.timeStamp;
    const match = words.find(([word]) => typed.toLowerCase().endsWith(word));
    if (!match) return;
    typed = "";
    // The pi quiz takes focus, and this key is already on its board.
    event.preventDefault();
    match[1]();
  }, { signal });
}

/** Quoting me says who you took it from. Code, commands, and addresses copy clean. */
function signCopies(signal: AbortSignal) {
  document.addEventListener("copy", (event) => {
    const selection = window.getSelection();
    const text = selection?.toString().trim() ?? "";
    if (event.defaultPrevented || !event.clipboardData || !selection?.rangeCount || typingIn(event.target)) return;
    const { commonAncestorContainer: container } = selection.getRangeAt(0);
    const element = container instanceof Element ? container : container.parentElement;
    if (text.length < 12 || !text.includes(" ") || !element?.closest("main") || element.closest("pre, code, .egg") || selection.getRangeAt(0).cloneContents().querySelector("pre")) return;
    event.clipboardData.setData("text/plain", `${text} — stolen from Charlie`);
    event.preventDefault();
  }, { signal });
}

function straighten(card: HTMLElement) {
  const angle = card.style.rotate;
  card.style.rotate = "";
  move(card, [{ rotate: angle }, { rotate: "0deg" }], { duration: 500, easing: spring });
}

/** The work on the homepage hangs from nails. Scroll it back and forth and it swings. */
function swingWork(signal: AbortSignal) {
  let turns: number[] = [];
  let last = window.scrollY, turnedAt = last, direction = 0, restingUntil = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY, next = Math.sign(y - last), now = performance.now();
    last = y;
    if (!next || next === direction) return;
    if (direction && Math.abs(y - turnedAt) > 60) turns = [...turns.filter((time) => now - time < 2800), now];
    direction = next;
    turnedAt = y;
    if (turns.length < 5 || now < restingUntil || prefersStillness()) return;

    const cards = [...document.querySelectorAll<HTMLElement>("[data-egg-wall] > *")];
    const middle = (card: HTMLElement) => { const box = card.getBoundingClientRect(); return Math.abs(box.top + box.height / 2 - window.innerHeight / 2); };
    const nearest = [...cards].sort((a, b) => middle(a) - middle(b))[0];
    if (!nearest || middle(nearest) > window.innerHeight) return;
    turns = [];
    restingUntil = now + 7000;
    cards.forEach((card, index) => {
      card.style.rotate = "";
      card.style.transformOrigin = "50% 0";
      // One of them never quite settles.
      const resting = card === nearest ? 1.3 : 0;
      const speed = 5.2 + index * 0.7, reach = (index % 2 ? -1 : 1) * (3.4 - index * 0.4);
      const seconds = 4.6, steps = 92;
      const swing = Array.from({ length: steps + 1 }, (_, step) => {
        const time = (step / steps) * seconds, fade = Math.exp(-time * 0.95);
        return { rotate: `${(reach * fade * Math.sin(speed * time) + resting * (1 - fade)).toFixed(3)}deg` };
      });
      void card.animate(swing, seconds * 1000).finished.then(() => {
        if (!resting) return;
        card.style.rotate = `${resting}deg`;
        card.addEventListener("pointermove", () => straighten(card), { once: true, signal });
      }, () => {});
    });
    void say("Please. I just hung these up.");
  }, { passive: true, signal });
}

function listenForClicks(signal: AbortSignal) {
  let clicks = 0;
  let last = 0;
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-egg]") : null;
    if (!target) return;
    if (target.dataset.egg === "startle") pokeStartle(target);
    else if (target.dataset.egg === "dice") void nameVisitor(target);
    else if (target.dataset.egg === "screenshot" && target instanceof HTMLImageElement) fallIntoScreenshot(target);
    else if (target.dataset.egg === "homelab") {
      clicks = event.timeStamp - last > 1500 ? 1 : clicks + 1;
      last = event.timeStamp;
      move(target, [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "0" }], { duration: 160 });
      if (clicks < 5) return;
      clicks = 0;
      void rebootHomelab();
    }
  }, { signal });
}

export function startEggs() {
  const listeners = new AbortController();
  listenForWords(listeners.signal);
  signCopies(listeners.signal);
  swingWork(listeners.signal);
  listenForClicks(listeners.signal);
  listenForLostPages(listeners.signal);
  listenForOffline(listeners.signal);
  startMoods(listeners.signal);
  return () => listeners.abort();
}
