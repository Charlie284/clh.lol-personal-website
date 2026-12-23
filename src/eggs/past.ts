import "./past.css";
import { startDesktop } from "./desktop";
import { writeHomepage } from "./homepage";
import { overlay } from "./stage";

export type Era = "1984" | "1998";

/** Puts a site from another year over this one. */
export function openYear(era: Era, note: string, go: (era: Era | null) => void) {
  let typed = "";
  const scene = overlay(`egg-${era}`, era === "1998" ? "Charlie’s Home Page, 1998" : "Charlie’s desktop, 1984", "", {
    dismissable: false,
    onKey: (event) => {
      if (event.key === "Escape") { go(null); return; }
      typed = (typed + event.key).slice(-4);
      if (typed === "2026") go(null);
      else if ((typed === "1984" || typed === "1998") && typed !== era) go(typed);
    },
  });
  let stop = () => {};
  if (era === "1984") stop = startDesktop(scene.node, note, () => go(null));
  else {
    writeHomepage(scene.node, note);
    scene.node.querySelector("button")!.addEventListener("click", () => go(null));
  }
  void scene.closed.then(stop);
  return scene.close;
}
