import { growMeadow } from "./meadow";
import { overlay, say, type Overlay } from "./stage";

/** Losing the connection once is a hint. The site still works offline, so it is only a hint. */
export function listenForOffline(signal: AbortSignal) {
  let scene: Overlay | null = null;
  let shown = false;
  let timer = 0;
  window.addEventListener("offline", () => {
    if (shown) return;
    // Ignore the blip of changing networks.
    timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true']")) return;
      shown = true;
      const field = overlay("egg-outside", "You are offline. Go outside.", "<canvas aria-hidden=\"true\"></canvas><div><h2>Good.</h2><p>Go outside.</p><button type=\"button\" class=\"button press\">I’d rather keep reading</button></div>");
      scene = field;
      field.node.animate([{ opacity: 0 }, { opacity: 1 }], 700);
      const stop = growMeadow(field.node.querySelector("canvas")!);
      field.node.querySelector("button")!.addEventListener("click", field.close);
      void field.closed.then(() => { stop?.(); scene = null; });
    }, 1200);
  }, { signal });
  window.addEventListener("online", () => {
    window.clearTimeout(timer);
    if (!scene) return;
    scene.close();
    void say("Back already?");
  }, { signal });
}
