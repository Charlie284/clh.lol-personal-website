import { move, prefersStillness, say, sleep, spring } from "./stage";

const pulls = [["418", "I’m a teapot. Pull again."], ["503", "So close to nothing. Pull again."], ["200", "Jackpot. Found the page. It was home."]];

let number: HTMLElement | null = null;
let pokes = 0;
let pulled = 0;
let busy = false;

function digitsOf(node: HTMLElement) {
  if (node !== number) {
    number = node;
    pokes = 0;
    pulled = 0;
    busy = false;
  }
  return [...node.querySelectorAll<HTMLElement>("span")];
}

function settle(digits: HTMLElement[]) {
  digits.forEach((digit) => { digit.style.cssText = `transition: rotate .4s ${spring}, translate .4s ${spring}`; });
}

/** Each click loosens the number until it falls off the page. */
async function poke(node: HTMLElement) {
  const digits = digitsOf(node);
  if (busy) return;
  pokes += 1;
  digits.forEach((digit, i) => {
    digit.style.transition = `rotate .25s ${spring}, translate .25s ${spring}`;
    digit.style.rotate = `${[-5, 3, 8][i] * pokes}deg`;
    digit.style.translate = `${[-1, 0, 2][i] * pokes}px ${[1, 0, 2][i] * pokes}px`;
  });
  if (pokes < 5) return;
  busy = true;
  await sleep(300);
  const falls = prefersStillness() ? [] : digits.map((digit, i) => {
    const box = digit.getBoundingClientRect();
    const drop = window.innerHeight - box.top - box.height * 0.72;
    const turn = [-96, 178, 84][i], slide = [-10, 60, 150][i];
    return digit.animate([
      { translate: digit.style.translate, rotate: digit.style.rotate, easing: "cubic-bezier(.5, 0, .9, .6)" },
      { translate: `${slide * 0.6}px ${drop}px`, rotate: `${turn * 0.8}deg`, offset: 0.5, easing: "ease-out" },
      { translate: `${slide * 0.8}px ${drop - 90}px`, rotate: `${turn * 0.95}deg`, offset: 0.7, easing: "ease-in" },
      { translate: `${slide}px ${drop}px`, rotate: `${turn}deg` },
    ], { duration: 1500, delay: i * 130, fill: "forwards" });
  });
  await sleep(2000);
  void say("Great. Now it’s a 404 for a 404.");
  await sleep(2600);
  // Climbs back up, so there is still something to pull.
  falls.forEach((fall) => fall.updatePlaybackRate(-1.6));
  await Promise.all(falls.map((fall) => fall.finished));
  falls.forEach((fall) => fall.cancel());
  if (node !== number) return;
  settle(digits);
  pokes = 0;
  busy = false;
}

/** Dragging it down works like a slot machine's arm. The third pull always wins. */
async function pull(node: HTMLElement) {
  const digits = digitsOf(node);
  if (busy) return;
  busy = true;
  pokes = 0;
  settle(digits);
  const [code, line] = pulls[pulled];
  pulled = (pulled + 1) % pulls.length;
  await Promise.all(digits.map(async (digit, i) => {
    const until = performance.now() + (prefersStillness() ? 0 : 900 + i * 550);
    digit.style.filter = "blur(1.5px)";
    while (performance.now() < until) {
      digit.textContent = String(Math.floor(Math.random() * 10));
      await sleep(55);
    }
    digit.style.filter = "";
    digit.textContent = code[i];
    move(digit, [{ transform: "translateY(-10px)" }, { transform: "none" }], { duration: 260, easing: spring });
  }));
  if (!node.isConnected) return;
  void say(line, 2600);
  if (code === "200") {
    node.style.color = "#5fd08a";
    await sleep(1900);
    if (node.isConnected) document.querySelector<HTMLAnchorElement>('main a[href="/"]')?.click();
  }
  busy = false;
}

export function listenForLostPages(signal: AbortSignal) {
  let held: { node: HTMLElement; y: number } | null = null;
  const release = (event: PointerEvent) => {
    if (!held) return;
    const { node, y } = held;
    held = null;
    node.style.transition = `translate .35s ${spring}`;
    node.style.translate = "";
    if (event.type === "pointercancel") return;
    void (event.clientY - y > 40 ? pull(node) : poke(node));
  };
  document.addEventListener("pointerdown", (event) => {
    const node = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-egg='lost']") : null;
    if (!node) return;
    // Otherwise the drag selects the number instead of pulling it.
    event.preventDefault();
    held = { node, y: event.clientY };
    node.style.transition = "";
  }, { signal });
  document.addEventListener("pointermove", (event) => {
    if (held) held.node.style.translate = `0 ${Math.max(0, Math.min(36, (event.clientY - held.y) * 0.5))}px`;
  }, { signal });
  document.addEventListener("pointerup", release, { signal });
  document.addEventListener("pointercancel", release, { signal });
}
