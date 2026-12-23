import "./eggs.css";

export const sleep = (ms: number) => new Promise<void>((resolve) => { window.setTimeout(resolve, ms); });
export const prefersStillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const spring = "cubic-bezier(.3, 1.6, .5, 1)";

/** Reduced motion keeps the joke and drops the movement. */
export function move(target: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
  return prefersStillness()
    ? target.animate([{ opacity: 0.4 }, { opacity: 1 }], 300)
    : target.animate(frames, options);
}

/** `html` is always a literal from this folder, never something a visitor typed. */
export function add(className: string, html = "") {
  const node = document.createElement("div");
  node.className = `egg ${className}`;
  node.innerHTML = html;
  document.body.append(node);
  return node;
}

/** A line from me at the bottom of the page. */
export async function say(text: string, ms = 4200, above?: HTMLElement) {
  document.querySelector(".egg-say")?.remove();
  const node = add("egg-say");
  node.setAttribute("role", "status");
  node.append(...(above ? [above, text] : [text]));
  await sleep(ms);
  if (!node.isConnected) return;
  await node.animate([{ opacity: 1 }, { opacity: 0 }], 250).finished;
  node.remove();
}

export type Overlay = { node: HTMLElement; close: () => void; closed: Promise<void> };

/** Covers the page, takes focus and the keyboard, and gives both back. */
export function overlay(className: string, label: string, html: string, options: { onKey?: (event: KeyboardEvent) => void; dismissable?: boolean } = {}): Overlay {
  const { onKey, dismissable = true } = options;
  const node = add(className, html);
  node.setAttribute("role", "dialog");
  node.setAttribute("aria-modal", "true");
  node.setAttribute("aria-label", label);
  node.tabIndex = -1;
  const page = document.getElementById("root");
  if (page) page.inert = true;
  const scroll = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  let finish = () => {};
  const closed = new Promise<void>((resolve) => { finish = resolve; });
  const handleKey = (event: KeyboardEvent) => {
    // Browser shortcuts still belong to the browser.
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    event.stopPropagation();
    if (onKey) onKey(event);
    else if (event.key === "Escape" && dismissable) close();
  };
  const close = () => {
    if (!node.isConnected) return;
    window.removeEventListener("keydown", handleKey, true);
    node.remove();
    if (page) page.inert = false;
    document.body.style.overflow = scroll;
    finish();
  };
  window.addEventListener("keydown", handleKey, true);
  if (dismissable) node.addEventListener("click", (event) => { if (event.target === node) close(); });
  node.focus({ preventScroll: true });
  return { node, close, closed };
}

/** A terminal window. Everything printed is written here, so it can carry markup. */
export function terminal(title: string, options?: Parameters<typeof overlay>[3]) {
  const shell = overlay("egg-shade", title, `<div class="egg-term"><header><button type="button" aria-label="Close"></button><i></i><i></i><span>${title}</span></header><pre></pre></div>`, options);
  const body = shell.node.querySelector("pre")!;
  if (options?.dismissable !== false) shell.node.querySelector("button")!.addEventListener("click", shell.close);
  return {
    ...shell,
    body,
    print: async (html: string, delay = 90) => {
      body.insertAdjacentHTML("beforeend", `${html}\n`);
      body.scrollTop = body.scrollHeight;
      await sleep(delay);
    },
  };
}
