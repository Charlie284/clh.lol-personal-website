import scareUrl from "../assets/startle-jumpscare.mp4";
import { move, overlay, prefersStillness, say } from "./stage";

let pokes = 0;
let video: HTMLVideoElement | null = null;

function loadScare() {
  if (video) return video;
  video = document.createElement("video");
  video.src = scareUrl;
  video.preload = "auto";
  video.playsInline = true;
  video.volume = 0.5;
  return video;
}

/** Three warnings, then the thing the app is for. */
export function pokeStartle(icon: HTMLElement) {
  if (document.querySelector(".egg-scare")) return;
  pokes += 1;
  if (pokes < 4) {
    if (!prefersStillness()) loadScare();
    const height = 20 + pokes * 16;
    move(icon, [
      { transform: "none" },
      { transform: `translateY(-${height}px) rotate(${pokes % 2 ? -14 : 14}deg) scale(1.08, .95)`, offset: 0.35, easing: "ease-in" },
      { transform: "translateY(0) scale(1.18, .8)", offset: 0.7 },
      { transform: "none" },
    ], { duration: 520, easing: "ease-out" });
    // Startle never plays without consent, so this does not either.
    if (pokes === 3) void say("One more poke plays a jumpscare. It’s loud.", 5000);
    return;
  }
  pokes = 0;
  if (prefersStillness()) { void say("You asked for reduced motion, so I’m letting you go."); return; }
  document.querySelector(".egg-say")?.remove();

  const scare = loadScare();
  scare.currentTime = 0;
  const screen = overlay("egg-scare", "Jumpscare. Press Escape to stop it.", "");
  screen.node.append(scare);
  screen.node.addEventListener("click", screen.close);
  let failed = false;
  scare.onended = screen.close;
  scare.play().catch(() => { failed = true; screen.close(); });
  void screen.closed.then(() => {
    const finished = scare.ended;
    scare.pause();
    void say(failed ? "It got scared and ran off." : finished ? "That’s the whole app, in three seconds." : "Escape works. That was the hard part to build.");
  });
}
