import { oldPicture } from "./picture";
import { prefersStillness, sleep } from "./stage";

type File = { name: string; icon: "page" | "startle" | "bell" | "pi" | "server" | "disk" | "trash"; at: [number, number]; size: [number, number]; body: string; picture?: string };

const files: Record<string, File> = {
  me: { name: "About Me", icon: "page", at: [168, 40], size: [300, 190], body: `<h2>Hi, I’m Charlie.</h2><p>I am a student developer. I write programs for the Macintosh, and I run a server made of old computer parts.</p><p>I like software that feels obvious once it exists.</p><p>Software. Servers. Still learning.</p>` },
  startle: { name: "Startle", icon: "startle", at: [120, 62], size: [340, 236], picture: "/project-previews/startle-dashboard-1200.webp", body: `<p><b>Startle</b> plays your own videos on a schedule. It will not turn on until the emergency stop works.</p><p><a href="/projects/startle">Read more in 2026</a></p>` },
  bell: { name: "New Trier Block", icon: "bell", at: [190, 84], size: [286, 150], body: `<p><b>New Trier Block</b></p><p>Which period is it, and how much time is left?</p><p>A bell schedule for New Trier students, parents, and teachers. It needs a telephone that does not exist yet.</p><p><a href="/projects/new-trier-block">Read more in 2026</a></p>` },
  pi: { name: "Pi Calc", icon: "pi", at: [96, 106], size: [300, 150], body: `<p><b>Pi Calc</b> finds digits of pi with the Chudnovsky algorithm.</p><p>3.14159265358979323846264338327950288419716939937510582097494459230781640628620899</p><p>It would like more memory.</p>` },
  server: { name: "Homelab", icon: "server", at: [210, 56], size: [270, 166], body: `<p><b>Homelab</b></p><p>An old PC that became a server. One bad config can break an evening.</p><p>• Ubuntu Server<br>• Docker Compose<br>• Portainer<br>• Jellyfin<br>• Homarr</p><p><a href="/projects/server">Read more in 2026</a></p>` },
  mail: { name: "Write to Me", icon: "page", at: [150, 118], size: [280, 124], body: `<p>I am open to internships, part-time jobs, and small contract projects.</p><p><a href="mailto:Charlie@clh.lol">Charlie@clh.lol</a></p><p>If that does nothing, try a stamp.</p>` },
};
const disk: File = { name: "Charlie", icon: "disk", at: [22, 34], size: [330, 206], body: "" };
const trash: File = { name: "Trash", icon: "trash", at: [180, 150], size: [230, 110], body: "<p>Empty. The bad ideas are on GitHub.</p>" };

const art: Record<File["icon"] | "face", string> = {
  page: "M6 1h15l6 6v24H6zM21 1v6h6 M10 12h13M10 15h13M10 18h13M10 21h13M10 24h8",
  startle: "M1 4h29v20H1zM11 28h9M15 24v4 M10 9h2v3h-2zM19 9h2v3h-2zM13 15h5v5h-5z",
  bell: "M15 1h1v3h-1zM8 22V11l2-4 3-3h5l3 3 2 4v11l3 3v2H5v-2zM13 27h5v3h-5z",
  pi: "M3 1h25v29H3zM6 4h19v7H6zM11 6h9M13 6v4M18 6v4 M6 14h4v3H6zM13 14h4v3h-4zM20 14h5v3h-5zM6 20h4v3H6zM13 20h4v3h-4zM20 20h5v7h-5zM6 25h11v2H6z",
  server: "M8 1h15v28H8zM10 4h11v4H10zM10 10h11v4H10zM17 6h2M17 12h2M11 19h9M11 21h9M11 23h9M11 25h9M6 29h19v2H6z",
  disk: "M3 2h24l3 3v25H3zM9 2v10h14V2M18 4v6M8 30V18h17v12M11 22h11M11 25h11",
  trash: "M7 7h18v24H7zM5 4h22v3H5zM13 4V2h6v2M11 11v16M16 11v16M21 11v16",
  face: "M5 1h22v26H5zM8 4h16v13H8zM13 8v2M19 8v2M16 8v4h-1M12 13h1v1h6v-1h1M18 22h6M7 27v4h18v-4",
};
const icon = (kind: keyof typeof art) => `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" shape-rendering="crispEdges"><path d="${art[kind]}" transform="translate(.5 .5)" fill="var(--paper)" stroke="var(--ink)"/></svg>`;

const menus: [string, [string, string?][]][] = [
  ["π", [["About This Website...", "about"]]],
  ["File", [["Open", "open"], ["Close", "close"], ["Close All", "closeall"]]],
  ["Edit", [["Undo"], ["Cut"], ["Copy"], ["Paste"]]],
  ["Special", [["Clean Up", "tidy"], ["Empty Trash"], ["Restart", "restart"], ["Shut Down", "leave"]]],
];

/** My homepage as the computer that came out in January 1984 would have shown it. */
export function startDesktop(screen: HTMLElement, note: string, leave: () => void) {
  screen.innerHTML = `<div class="egg-mac"><nav aria-label="Menu bar"></nav><main></main><aside></aside></div>`;
  const mac = screen.firstElementChild as HTMLElement;
  const bar = mac.querySelector("nav")!, desk = mac.querySelector("main")!, outline = mac.querySelector("aside")!;
  let scale = 1;
  // Whole pixels only. Bigger screens get bigger pixels, not more of them.
  const fit = () => {
    scale = Math.max(1, Math.floor(Math.min(window.innerWidth / 512, window.innerHeight / 342)));
    mac.style.setProperty("zoom", String(scale));
    mac.style.width = `${window.innerWidth / scale}px`;
    mac.style.height = `${window.innerHeight / scale}px`;
  };
  fit();
  window.addEventListener("resize", fit);

  const box = (node: Element) => {
    const a = node.getBoundingClientRect(), b = desk.getBoundingClientRect();
    return { x: (a.left - b.left) / scale, y: (a.top - b.top) / scale, w: a.width / scale, h: a.height / scale };
  };
  const trace = ({ x, y, w, h }: ReturnType<typeof box>) => {
    outline.style.cssText = `display:block;left:${Math.round(x)}px;top:${Math.round(y) + 20}px;width:${Math.round(w)}px;height:${Math.round(h)}px`;
  };
  /** Nothing slid in 1984. A few outlines were drawn and you believed it. */
  const zoom = async (from: ReturnType<typeof box>, to: ReturnType<typeof box>) => {
    if (prefersStillness()) return;
    for (let i = 0; i <= 7; i += 1) {
      const t = (i / 7) ** 1.6;
      trace({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, w: from.w + (to.w - from.w) * t, h: from.h + (to.h - from.h) * t });
      await sleep(28);
    }
    outline.style.display = "none";
  };

  const windows = () => [...desk.querySelectorAll<HTMLElement>("section")];
  const front = (panel?: HTMLElement) => {
    if (panel && desk.lastElementChild !== panel) desk.append(panel);
    const top = windows().pop();
    for (const each of windows()) each.classList.toggle("egg-front", each === top);
  };
  const drag = (handle: HTMLElement, node: HTMLElement) => handle.addEventListener("pointerdown", (event) => {
    if (event.button || (event.target as Element).closest("button") !== (handle.matches("button") ? handle : null)) return;
    const start = box(node), { clientX, clientY } = event;
    let moved = false, x = start.x, y = start.y;
    const move = (next: PointerEvent) => {
      const dx = (next.clientX - clientX) / scale, dy = (next.clientY - clientY) / scale;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      x = Math.max(24 - start.w, Math.min(desk.clientWidth - 24, start.x + dx));
      y = Math.max(0, Math.min(desk.clientHeight - 18, start.y + dy));
      trace({ ...start, x, y });
    };
    const drop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      if (!moved) return;
      outline.style.display = "none";
      const parent = node.offsetParent ? box(node.offsetParent) : { x: 0, y: 0 };
      const inside = node.offsetParent === desk || !node.offsetParent;
      node.style.left = `${Math.round(inside ? x : x - parent.x)}px`;
      node.style.top = `${Math.round(inside ? y : y - parent.y)}px`;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
  });

  const open = async (file: File, from?: HTMLElement) => {
    const already = windows().find((panel) => panel.getAttribute("aria-label") === file.name);
    if (already) { front(already); return; }
    const w = Math.min(file.size[0], desk.clientWidth - 12), h = Math.min(file.size[1], desk.clientHeight - 12);
    const x = Math.min(file.at[0], desk.clientWidth - w - 6), y = Math.min(file.at[1] - 20, desk.clientHeight - h - 6);
    if (from) await zoom(box(from), { x, y, w, h });
    const panel = document.createElement("section");
    panel.setAttribute("aria-label", file.name);
    panel.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    panel.innerHTML = `<header><button type="button" aria-label="Close ${file.name}"></button><h1>${file.name}</h1></header>${file === disk ? `<p class="egg-room"><span>6 items</span><span>312K in disk</span><span>88K available</span></p>` : ""}<div tabindex="0">${file.body}</div>`;
    const body = panel.querySelector("div")!;
    if (file.picture) body.prepend(oldPicture(file.picture, 300, 128, "mono"));
    if (file === disk) Object.values(files).forEach((each, index) => body.append(shortcut(each, 14 + index % 3 * 102, 10 + Math.floor(index / 3) * 62)));
    panel.querySelector("button")!.addEventListener("click", () => close(panel, from));
    panel.addEventListener("pointerdown", () => front(panel), true);
    drag(panel.querySelector("header")!, panel);
    desk.append(panel);
    front(panel);
  };
  const close = (panel?: HTMLElement, to?: HTMLElement) => {
    if (!panel) return;
    const from = box(panel);
    panel.remove();
    front();
    if (to?.isConnected) void zoom(from, box(to));
  };

  function shortcut(file: File, x: number, y: number) {
    const node = document.createElement("button");
    node.type = "button";
    node.className = "egg-icon";
    node.style.cssText = `left:${x}px;top:${y}px`;
    node.innerHTML = `${icon(file.icon)}<span>${file.name}</span>`;
    const select = () => { mac.querySelector(".egg-picked")?.classList.remove("egg-picked"); node.classList.add("egg-picked"); };
    node.addEventListener("pointerdown", select);
    node.addEventListener("focus", select);
    // A mouse needs the double click. Fingers and the Enter key never learned it.
    let touched = false;
    node.addEventListener("pointerup", (event) => { touched = event.pointerType !== "mouse"; });
    node.addEventListener("click", (event) => { if (event.detail === 0 || touched) void open(file, node); });
    node.addEventListener("dblclick", () => { if (!touched) void open(file, node); });
    drag(node, node);
    return node;
  }

  const alert = (html: string) => {
    mac.querySelector(".egg-alert")?.remove();
    const node = document.createElement("div");
    node.className = "egg-alert";
    node.setAttribute("role", "alertdialog");
    node.innerHTML = `${icon("face")}<div>${html}</div><button type="button">OK</button>`;
    node.querySelector("button")!.addEventListener("click", () => node.remove());
    mac.append(node);
    node.querySelector("button")!.focus();
  };

  const tidy = () => {
    desk.querySelectorAll(":scope > .egg-icon").forEach((node) => node.remove());
    const right = desk.clientWidth - 78;
    desk.prepend(shortcut(disk, right, 10), shortcut(trash, right, desk.clientHeight - 62));
  };
  const actions: Record<string, () => void> = {
    about: () => alert("<b>Charlie’s Website</b><br>The same person, 128K at a time."),
    open: () => mac.querySelector<HTMLElement>(".egg-picked")?.dispatchEvent(new MouseEvent("click")),
    close: () => close(windows().pop()),
    closeall: () => windows().forEach((panel) => panel.remove()),
    tidy,
    restart: () => { void boot(); },
    leave,
  };

  // Menus stay down only while you are using them.
  const shut = () => bar.querySelectorAll("button[aria-expanded='true']").forEach((button) => button.setAttribute("aria-expanded", "false"));
  for (const [title, items] of menus) {
    const holder = document.createElement("div");
    holder.innerHTML = `<button type="button" aria-haspopup="menu" aria-expanded="false">${title}</button><ul role="menu"></ul>`;
    const button = holder.querySelector("button")!;
    const toggle = () => { const down = button.getAttribute("aria-expanded") === "true"; shut(); button.setAttribute("aria-expanded", String(!down)); };
    button.addEventListener("click", toggle);
    button.addEventListener("pointerenter", () => { if (bar.querySelector("[aria-expanded='true']") && button.getAttribute("aria-expanded") !== "true") toggle(); });
    for (const [label, action] of items) {
      const item = document.createElement("li"), choice = document.createElement("button");
      item.setAttribute("role", "none");
      choice.type = "button";
      choice.setAttribute("role", "menuitem");
      choice.textContent = label;
      choice.disabled = !action;
      choice.addEventListener("click", () => { shut(); if (action) actions[action](); });
      item.append(choice);
      holder.querySelector("ul")!.append(item);
    }
    bar.append(holder);
  }
  mac.addEventListener("pointerdown", (event) => { if (!(event.target as Element).closest("nav")) shut(); });

  const boot = async () => {
    desk.replaceChildren();
    mac.querySelector(".egg-alert")?.remove();
    mac.classList.add("egg-boot");
    mac.insertAdjacentHTML("beforeend", `<div class="egg-smile">${icon("face")}</div>`);
    await sleep(prefersStillness() ? 0 : 1100);
    if (!mac.isConnected) return;
    mac.querySelector(".egg-smile")?.remove();
    mac.classList.remove("egg-boot");
    tidy();
    await open(disk, desk.querySelector<HTMLElement>(".egg-icon")!);
    alert(note);
  };
  void boot();
  return () => window.removeEventListener("resize", fit);
}
