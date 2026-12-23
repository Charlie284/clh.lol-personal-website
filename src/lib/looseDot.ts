import type { Holiday } from "./holidays";

const REFIT = "cubic-bezier(.3, 1.6, .5, 1)";
// Where the dot of the hero "i" sits, matching the holiday artwork in Holidays.tsx.
const DOT_LEFT = 0.48;
const DOT_TOP = 0.105;
const DOT_RADIUS = 0.068;

const loose = new WeakSet<Element>();
const pause = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Clicking the dot in my name knocks it off. On holidays, whatever replaced it falls. */
export function knockDotLoose(target: EventTarget, clientY: number, holiday?: Holiday) {
  // On these days the whole letter is already the joke.
  if (holiday?.id === "april-fools" || holiday?.id === "may-4") return;
  const letter = target instanceof Element ? target.closest<HTMLElement>("[data-hero-letter]") : null;
  if (!letter || loose.has(letter) || !/[iı]/.test(letter.textContent ?? "")) return;
  const size = parseFloat(getComputedStyle(letter).fontSize);
  // A dot is a small thing to hit with a thumb.
  if (clientY - letter.getBoundingClientRect().top > Math.max(size * 0.27, 32)) return;
  loose.add(letter);
  void drop(letter, size).finally(() => loose.delete(letter));
}

async function drop(letter: HTMLElement, size: number) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const art = letter.querySelector<SVGElement>("[data-holiday-dot]");
  const glyph = letter.firstChild as Text;
  const box = (art ?? letter).getBoundingClientRect();
  const radius = art ? box.width / 2 : size * DOT_RADIUS;
  const x = art ? box.left + radius : box.left + box.width * DOT_LEFT;
  const y = art ? box.top + radius : box.top + size * DOT_TOP;

  const ball = document.createElement("div");
  ball.setAttribute("aria-hidden", "true");
  ball.dataset.looseDot = "";
  ball.style.cssText = `position:fixed;left:0;top:0;z-index:90;pointer-events:none;width:${radius * 2}px;height:${radius * 2}px`;
  if (art) {
    const copy = art.cloneNode(true) as SVGElement;
    copy.removeAttribute("class");
    copy.style.cssText = "display:block;width:100%;height:100%;overflow:visible";
    ball.append(copy);
    art.style.visibility = "hidden";
  } else {
    ball.style.background = "#fff";
    ball.style.borderRadius = "50%";
    glyph.data = "ı";
  }
  document.body.append(ball);

  if (still) {
    ball.style.transform = `translate(${x - radius}px, ${y - radius}px)`;
    await ball.animate([{ opacity: 1 }, { opacity: 0 }], 300).finished;
  } else {
    await bounceAway(ball, letter, x, y, radius);
  }
  ball.remove();
  await pause(350);

  const refit: Keyframe[] = still ? [{ opacity: 0 }, { opacity: 1 }] : [{ scale: 0 }, { scale: 1 }];
  if (art) {
    art.style.visibility = "";
    if (art.isConnected) art.animate(refit, { duration: 450, easing: still ? "linear" : REFIT });
    return;
  }
  if (letter.isConnected) {
    const fresh = document.createElement("span");
    fresh.style.cssText = `position:absolute;left:${DOT_LEFT * 100}%;top:${DOT_TOP}em;width:${DOT_RADIUS * 2}em;height:${DOT_RADIUS * 2}em;margin:-${DOT_RADIUS}em;border-radius:50%;background:#fff`;
    letter.append(fresh);
    await fresh.animate(refit, { duration: 450, easing: still ? "linear" : REFIT }).finished;
    fresh.remove();
  }
  glyph.data = "i";
}

function bounceAway(ball: HTMLElement, letter: HTMLElement, x: number, y: number, radius: number) {
  const vx = Math.max(170, (window.innerWidth - x) / 2.6);
  let vy = -260;
  let turn = 0;
  let last = performance.now();
  return new Promise<void>((resolve) => {
    const step = (now: number) => {
      // Leaving the page takes the dot with it.
      if (x - radius > window.innerWidth || !letter.isConnected) return resolve();
      const dt = Math.min(0.032, Math.max(0, now - last) / 1000);
      last = now;
      const floor = window.innerHeight - radius;
      vy += 2300 * dt;
      x += vx * dt;
      y += vy * dt;
      if (y > floor) {
        y = floor;
        vy = Math.abs(vy) > 90 ? -vy * 0.66 : 0;
      }
      turn += (vx * dt) / radius;
      ball.style.transform = `translate(${x - radius}px, ${y - radius}px) rotate(${turn}rad)`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
