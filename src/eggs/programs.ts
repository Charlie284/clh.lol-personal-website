import { add, move, overlay, say, sleep, terminal } from "./stage";

const opened = performance.now();
const ok = "<span class=\"egg-ok\">[  OK  ]</span>";

export function askNicely() {
  terminal("clh.lol").print("$ rm -rf /\nrm: cannot remove ‘/’: Permission denied\n\nYou forgot the magic word.\n<b>sudo rm -rf /</b>");
}

export function sudoList() {
  terminal("clh.lol").print("$ sudo -l\nUser <b>visitor</b> may run the following commands on <b>clh.lol</b>:\n\n    (charlie) NOPASSWD: <em>rm -rf /</em>\n\nI should probably look into that.");
}

const removed = ["/projects/startle", "/projects/new-trier-block", "/projects/thiswebsite", "/projects/server", "/projects", "/blog/why-i-hate-raycast", "/blog/why-i-hate-python", "/blog/everything-else-i-hate", "/blog", "/privacy", "/fonts/fraunces.woff2", "/the-dot-on-the-i", "/backups"];

export async function removeSite() {
  let stopped = false;
  const stage = overlay("egg-void", "Deleting the website", "<pre role=\"status\"></pre>", {
    onKey: (event) => { if (event.key === "Escape") stage.close(); },
  });
  const gone: Animation[] = [];
  stage.closed.then(() => { stopped = true; gone.forEach((animation) => animation.cancel()); });
  const out = stage.node.querySelector("pre")!;
  const print = async (line: string, delay: number) => {
    if (stopped) return;
    out.insertAdjacentHTML("beforeend", `${line}\n`);
    await sleep(delay);
  };

  const pieces = [...document.querySelectorAll<HTMLElement>("[data-hero-letter], main :is(h1, h2, h3, p, a, button, img, dt, dd, li, canvas), header > *, footer")]
    .filter((node) => {
      const box = node.getBoundingClientRect();
      return box.width > 0 && box.bottom > 0 && box.top < window.innerHeight;
    })
    .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);
  // Long pages have hundreds of pieces. The whole thing still takes about two seconds.
  const pace = Math.min(90, 2000 / pieces.length);
  for (const piece of pieces) {
    if (stopped) return;
    gone.push(piece.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" }));
    await sleep(pace);
  }
  await sleep(500);
  stage.node.classList.add("egg-void-black");
  await print("$ sudo rm -rf /", 500);
  for (const path of removed) await print(`removed ‘${path}’`, 70);
  await print("removed ‘/backu—", 1100);
  await print("\nThe website is gone. You did that.", 1900);
  await print("\nChecking the PC under my desk…", 900);
  await print(`${ok} Found another copy`, 700);
  await print("Good thing one of us self-hosts.", 1600);
  if (stopped) return;
  gone.forEach((animation) => animation.cancel());
  await stage.node.animate([{ opacity: 1 }, { opacity: 0 }], 500).finished;
  stage.close();
}

export function vim() {
  const lines = ["Nice try.", "That does something here. Just not that.", "It’s :q"];
  let command = "";
  let tries = 0;
  const leave = (line: string) => { shell.close(); void say(line); };
  // Nobody is held for more than a few tries.
  const refuse = () => {
    if (tries === lines.length) return leave("Fine. That one was a freebie.");
    command = "";
    status.textContent = lines[tries];
    tries += 1;
  };
  const shell = terminal("vim", {
    dismissable: false,
    onKey: (event) => {
      if (event.key === "Tab") return;
      event.preventDefault();
      if (event.key === "Escape") refuse();
      else if (event.key === "Enter") {
        if (/^:(q|wq|x)a?!?$/.test(command)) return leave("You left vim. Put it on your résumé.");
        status.textContent = command ? `E492: Not an editor command: ${command.slice(1)}` : "";
        command = "";
      } else if (event.key === "Backspace") {
        command = command.slice(0, -1);
        status.textContent = command;
      } else if (event.key.length === 1) {
        if (event.key === ":" || command) {
          command += event.key;
          status.textContent = command;
        } else status.textContent = "-- NOT INSERT --";
      }
    },
  });
  shell.body.classList.add("egg-vim");
  shell.body.innerHTML = `<b>My plans for today</b>\n\n1. Open vim\n2. Leave vim\n${"<i>~</i>\n".repeat(9)}<span role="status">"plans.txt" 4L, 47B</span>`;
  const status = shell.body.querySelector("span")!;
  // Phones have no Escape key, so tapping counts as trying.
  shell.node.addEventListener("click", refuse);
}

export async function neofetch() {
  const seconds = Math.round((performance.now() - opened) / 1000);
  const art = ["   ▄████████▄ ", " ▄██▀     ▀██▄", "▐██▌          ", "▐██▌          ", "▐██▌          ", " ▀██▄     ▄██▀", "   ▀████████▀ "];
  const facts = [
    "<b>charlie</b>@<b>clh.lol</b>", "───────────────",
    "<b>OS</b>        clh.lol, rolling release", "<b>Host</b>      Your browser", "<b>Kernel</b>    Preact 11",
    `<b>Uptime</b>    ${seconds} ${seconds === 1 ? "second" : "seconds"}`, `<b>Display</b>   ${window.innerWidth}×${window.innerHeight}`,
    "<b>Shell</b>     This search box", "<b>Theme</b>     Black. Obviously.", "<b>Memory</b>    Less than Electron", "<b>Cookies</b>   None",
  ];
  const shell = terminal("charlie@clh.lol");
  for (const [index, fact] of facts.entries()) await shell.print(`<em>${(art[index] ?? "").padEnd(17)}</em>${fact}`, 60);
  const swatches = ["#ff6842", "#f0b849", "#5fd08a", "#3fa9ff", "#a78bfa", "#fff"].map((color) => `<span style="color:${color}">███</span>`).join("");
  await shell.print(`\n${" ".repeat(17)}${swatches}`);
}

export async function downloadChromium(openPost: () => void) {
  const box = overlay("egg-shade", "Downloading Chromium", "<div class=\"egg-download\"><p>To show you one blog post, this website needs its own copy of Chromium.</p><progress max=\"312\" value=\"0\"></progress><span>0 MB of 312 MB</span></div>");
  let skipped = false;
  void box.closed.then(() => { skipped = true; openPost(); });
  const bar = box.node.querySelector("progress")!;
  const label = box.node.querySelector("span")!;
  for (const size of [4, 19, 48, 97, 143, 188, 231, 277, 309, 310, 311, 311, 311, 312]) {
    if (skipped) return;
    bar.value = size;
    label.textContent = `${size} MB of 312 MB`;
    await sleep(230);
  }
  label.textContent = "Just kidding. It’s a web page.";
  await sleep(1300);
  box.close();
}

export async function rebootHomelab() {
  const shell = terminal("ssh homelab");
  await shell.print("<b>Connection lost.</b> Someone kept clicking the server.\n", 900);
  for (const line of ["Starting an old PC…", `${ok} Fan spinning (loudly)`, `${ok} Ubuntu Server`, `${ok} Docker`, "<em>[FAILED]</em> Portainer", `${ok} Portainer (turned it off and on again)`, `${ok} Jellyfin`, `${ok} That one container nobody remembers`]) {
    await shell.print(line, 420);
  }
  await shell.print("\nWe’re back. Please stop.", 2200);
  shell.close();
}

// Each copy is this much smaller than the one around it, so the loop has no seam.
const NESTED = 0.36;

export function fallIntoScreenshot(image: HTMLImageElement) {
  if (document.querySelector(".egg-droste")) return;
  const from = image.getBoundingClientRect();
  const layer = (depth: number): string => depth ? `<div><img src="${image.getAttribute("src")}" alt="">${layer(depth - 1)}</div>` : "";
  const hall = overlay("egg-droste", "This website, inside this website", layer(7));
  hall.node.addEventListener("click", hall.close);
  const outer = hall.node.firstElementChild!;
  const start = `translate(${from.left + from.width / 2 - window.innerWidth / 2}px, ${from.top + from.height / 2 - window.innerHeight / 2}px) scale(${from.width / window.innerWidth})`;
  const enter = move(outer, [{ transform: start }, { transform: "none" }], { duration: 700, easing: "ease-in-out" });
  void enter.finished.then(() => {
    if (!hall.node.isConnected || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Zooming only looks steady when each moment scales by the same ratio.
    const steps = 24;
    const zoom = Array.from({ length: steps + 1 }, (_, step) => ({ transform: `scale(${NESTED ** (-step / steps)})` }));
    outer.animate(zoom, { duration: 1900, iterations: Infinity });
  });
  void say("It’s Charlies all the way down. Click to climb out.", 5000);
  void hall.closed.then(() => { document.querySelector(".egg-say")?.remove(); });
}

const adjectives = ["Soggy", "Turbo", "Legally", "Feral", "Crispy", "Suspicious", "Unpaid", "Tactical"];
const nouns = ["Penguin", "Toaster", "Goose", "Router", "Spreadsheet", "Burrito", "Intern", "Raccoon"];
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
let rolling = false;

export async function nameVisitor(dice: HTMLElement) {
  if (rolling) return;
  rolling = true;
  let tag = document.querySelector<HTMLElement>(".egg-tag");
  if (!tag) {
    tag = add("egg-tag", "<small>Hello, my name is</small><b role=\"status\"></b><button type=\"button\" aria-label=\"Take off the name tag\">×</button>");
    tag.querySelector("button")!.addEventListener("click", () => { document.querySelector(".egg-tag")?.remove(); });
  }
  const name = tag.querySelector("b")!;
  move(dice, [{ rotate: "0deg" }, { rotate: "540deg" }], { duration: 600, easing: "ease-out" });
  for (let i = 0; i < 9; i += 1) {
    dice.textContent = pick(["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"]);
    name.textContent = `${pick(adjectives)}${pick(nouns)}${Math.floor(Math.random() * 90 + 10)}`;
    await sleep(60 + i * 9);
  }
  move(tag, [{ scale: 1.2 }, { scale: 1 }], { duration: 400, easing: "ease-out" });
  rolling = false;
}
