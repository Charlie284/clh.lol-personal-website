import { move, overlay, prefersStillness, spring } from "./stage";

const WIDTH = 1600, HEIGHT = 1120;
const ink = "#2b2418", green = "#2f5a47", gold = "#a8843a";
const signature = "M58 22C40 8 10 34 14 66C17 92 48 92 64 70C80 48 92 8 84 8C76 8 72 60 70 84C74 62 92 54 94 66C95 76 90 86 100 84C112 82 122 58 112 58C100 58 96 84 108 84C118 84 122 66 123 60C121 74 122 86 132 82C140 78 142 62 146 60C150 66 156 62 160 62C156 72 154 86 164 82C180 74 192 10 182 10C172 12 166 84 178 84C188 84 192 68 194 62C192 74 190 86 200 83C214 78 224 60 214 58C202 58 200 86 216 84C236 82 250 70 268 60M197 45l1 1M34 112C104 97 206 96 288 106";

function duration(seconds: number) {
  if (seconds < 60) return `${seconds} ${seconds === 1 ? "second" : "seconds"}`;
  const minutes = Math.floor(seconds / 60), rest = seconds % 60;
  const head = `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  return rest ? `${head} and ${rest} ${rest === 1 ? "second" : "seconds"}` : head;
}

/** The looping line work banks use, because copying it by hand is miserable. */
function rosette(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, petals: number, rings: number) {
  for (let ring = 0; ring < rings; ring += 1) {
    ctx.beginPath();
    for (let step = 0; step <= 360; step += 1) {
      const angle = step / 180 * Math.PI;
      const r = radius * (0.68 + 0.32 * Math.sin(angle * petals + ring / rings * Math.PI * 2));
      ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    }
    ctx.stroke();
  }
}

function braid(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  const length = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / length, uy = (y2 - y1) / length;
  const waves = Math.round(length / 62);
  for (let strand = 0; strand < 8; strand += 1) {
    ctx.beginPath();
    for (let step = 0; step <= length; step += 3) {
      const offset = Math.sin(step / length * waves * Math.PI * 2 + strand / 8 * Math.PI * 2) * 21;
      ctx.lineTo(x1 + ux * step - uy * offset, y1 + uy * step + ux * offset);
    }
    ctx.stroke();
  }
}

function seal(ctx: CanvasRenderingContext2D, x: number, y: number) {
  for (const [side, color] of [[-1, "#8d2430"], [1, "#a22c39"]] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(side * -0.3);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-34, 40); ctx.lineTo(34, 40); ctx.lineTo(34, 208); ctx.lineTo(0, 176); ctx.lineTo(-34, 208);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.shadowColor = "rgb(50 20 10 / 45%)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 9;
  const wax = ctx.createRadialGradient(x - 36, y - 44, 8, x, y, 116);
  wax.addColorStop(0, "#e25a54");
  wax.addColorStop(0.5, "#bb2f35");
  wax.addColorStop(1, "#821a25");
  ctx.fillStyle = wax;
  ctx.beginPath();
  for (let step = 0; step <= 200; step += 1) {
    const angle = step / 100 * Math.PI;
    // Wax spreads where it wants to.
    const r = 104 + Math.sin(angle * 5 + 1) * 5 + Math.sin(angle * 11) * 3 + Math.sin(angle * 2) * 4;
    ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
  }
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgb(90 12 20 / 55%)";
  ctx.beginPath(); ctx.arc(x, y - 1, 78, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgb(255 190 170 / 40%)";
  ctx.beginPath(); ctx.arc(x, y + 2, 78, 0, Math.PI * 2); ctx.stroke();
  ctx.font = "600 118px \"Charlie Name\", Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgb(255 200 180 / 45%)";
  ctx.fillText("C", x - 1, y + 42);
  ctx.fillStyle = "#74141f";
  ctx.fillText("C", x - 1, y + 38);
}

function paint(canvas: HTMLCanvasElement, name: string, seconds: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const read = seconds >= 20;
  const paper = ctx.createRadialGradient(WIDTH / 2, HEIGHT * 0.42, 100, WIDTH / 2, HEIGHT / 2, WIDTH * 0.66);
  paper.addColorStop(0, "#fcf7e8");
  paper.addColorStop(1, "#eaddbd");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgb(47 90 71 / 9%)";
  rosette(ctx, WIDTH / 2, HEIGHT / 2, 420, 12, 16);
  const edge = 74, right = WIDTH - edge, bottom = HEIGHT - edge;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgb(47 90 71 / 75%)";
  braid(ctx, edge + 70, edge, right - 70, edge);
  braid(ctx, edge + 70, bottom, right - 70, bottom);
  braid(ctx, edge, edge + 70, edge, bottom - 70);
  braid(ctx, right, edge + 70, right, bottom - 70);
  ctx.lineWidth = 1.2;
  for (const x of [edge, right]) for (const y of [edge, bottom]) rosette(ctx, x, y, 62, 8, 7);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(118, 118, WIDTH - 236, HEIGHT - 236);
  ctx.lineWidth = 1;
  ctx.strokeRect(127, 127, WIDTH - 254, HEIGHT - 254);

  const line = (text: string, y: number, font: string, color = ink) => {
    ctx.font = `${font} Fraunces, Georgia, serif`;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.fillText(text, WIDTH / 2, y, WIDTH - 340);
  };
  line("Certificate of", 238, "italic 500 46px");
  line(read ? "Actually Reading It" : "Scrolling Very Confidently", 356, `600 ${read ? 118 : 100}px`, green);
  line("This certifies that", 446, "500 32px");
  line(name || "You", 548, "italic 500 82px");
  ctx.fillStyle = gold;
  ctx.fillRect(WIDTH / 2 - 380, 578, 760, 2);
  line(read ? `read an entire privacy policy in ${duration(seconds)}` : `reached the end of a privacy policy in ${duration(seconds)}`, 646, "500 34px");
  line(read ? "and was not forced to by a lawyer." : "and will be telling people it was read.", 694, "500 34px");

  ctx.save();
  ctx.translate(236, 772);
  ctx.scale(1.12, 1.12);
  ctx.strokeStyle = "#1c2f63";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(signature));
  ctx.restore();
  const field = (label: string, x: number) => {
    ctx.fillStyle = "rgb(43 36 24 / 45%)";
    ctx.fillRect(x, 924, 340, 1.5);
    ctx.fillStyle = ink;
    ctx.font = "500 25px Fraunces, Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x + 170, 960);
  };
  field("Charlie, the only other reader", 230);
  field("Date", WIDTH - 570);
  ctx.font = "italic 500 36px Fraunces, Georgia, serif";
  ctx.fillText(new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), WIDTH - 400, 904);
  seal(ctx, WIDTH / 2, 820);
}

async function award(seconds: number) {
  const fonts = ["600 100px Fraunces", "500 34px Fraunces", "italic 500 80px Fraunces", "600 100px \"Charlie Name\""];
  await Promise.allSettled(fonts.map((font) => document.fonts.load(font)));
  const stage = overlay("egg-shade egg-award", "Certificate for reading the privacy page", `<div><div class="egg-paper-tilt"><canvas width="${WIDTH}" height="${HEIGHT}" role="img"></canvas><i></i></div><form><label>Made out to <input maxlength="32" autocomplete="off" placeholder="Your name"></label><button type="submit" class="button press">Save it</button><button type="button" class="button button-quiet press">Close</button></form></div>`);
  const canvas = stage.node.querySelector("canvas")!, sheet = stage.node.querySelector<HTMLElement>(".egg-paper-tilt")!, form = stage.node.querySelector("form")!, input = stage.node.querySelector("input")!;
  // The username dice, if it has been rolled, already knows who this is.
  input.value = document.querySelector(".egg-tag b")?.textContent ?? "";
  const draw = () => {
    paint(canvas, input.value.trim(), seconds);
    canvas.setAttribute("aria-label", `Certificate made out to ${input.value.trim() || "you"}, for reaching the end of a privacy policy in ${duration(seconds)}`);
  };
  draw();
  input.addEventListener("input", draw);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "i-read-the-privacy-page.png";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  });
  form.querySelector("button[type='button']")!.addEventListener("click", stage.close);
  move(sheet, [{ transform: "translateY(60px) rotate(-5deg) scale(.92)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700, easing: spring });
  if (prefersStillness()) return;
  sheet.addEventListener("pointermove", (event) => {
    const box = sheet.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    sheet.style.transform = `perspective(1200px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg)`;
    sheet.style.setProperty("--shine", `${x * 100}%`);
  });
  sheet.addEventListener("pointerleave", () => { sheet.style.transform = ""; });
}

let awarded = false;

/** Watches for someone reaching the end of the privacy page, and lets them finish it. */
export function watchReader(end: Element, arrived: number) {
  let timer = 0;
  const observer = new IntersectionObserver(([entry]) => {
    window.clearTimeout(timer);
    if (!entry.isIntersecting || awarded) return;
    const waited = performance.now() - arrived;
    timer = window.setTimeout(() => {
      if (document.querySelector("[aria-modal='true']")) return;
      awarded = true;
      void award(Math.max(1, Math.round(waited / 1000)));
    }, Math.max(2000, 6000 - waited));
  }, { threshold: 1 });
  observer.observe(end);
  return () => { observer.disconnect(); window.clearTimeout(timer); };
}
