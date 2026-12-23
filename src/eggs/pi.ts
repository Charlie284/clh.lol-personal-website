import { add, prefersStillness, say, sleep } from "./stage";

/** Machin's formula. Exact digits, with no table of them to ship. */
export function piDigits(count: number) {
  const one = 10n ** BigInt(count + 10);
  const arctan = (inverse: bigint) => {
    const square = inverse * inverse;
    let power = one / inverse, sum = power, divisor = 1n, sign = -1n;
    while (power) {
      power /= square;
      divisor += 2n;
      sum += sign * (power / divisor);
      sign = -sign;
    }
    return sum;
  };
  return (4n * (4n * arctan(5n) - arctan(239n))).toString().slice(0, count);
}

export async function fillWithPi() {
  if (document.querySelector(".egg-pi")) return;
  const size = 18, line = size * 1.25;
  const columns = Math.ceil(window.innerWidth / size);
  const total = columns * Math.ceil(window.innerHeight / line);
  const digits = piDigits(total);
  const canvas = document.createElement("canvas");
  canvas.className = "egg egg-pi";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  const ctx = canvas.getContext("2d");
  if (!ctx) { canvas.remove(); return; }
  ctx.scale(ratio, ratio);
  ctx.font = "15px ui-monospace, Menlo, monospace";
  let shown = 0;
  while (shown < total) {
    const next = prefersStillness() ? total : Math.min(total, shown + Math.ceil(4 + shown / 34));
    for (; shown < next; shown += 1) {
      // Bigger digits glow brighter, so the noise has some texture.
      ctx.fillStyle = `rgba(110, 168, 255, ${shown < 3 ? 1 : 0.35 + Number(digits[shown]) * 0.055})`;
      ctx.fillText(digits[shown], (shown % columns) * size + 4, Math.floor(shown / columns) * line + 17);
    }
    await sleep(24);
  }
  void say(`${total.toLocaleString("en-US")} digits. Only infinity to go.`);
  await sleep(2600);
  await canvas.animate([{ opacity: 1 }, { opacity: 0 }], 900).finished;
  canvas.remove();
}

export function startPiQuiz() {
  document.querySelector(".egg-quiz")?.remove();
  const digits = piDigits(1200);
  const answer = `${digits[0]}.${digits.slice(1)}`;
  const quiz = add("egg-quiz", "<b>3.14</b><p role=\"status\">2 digits. Keep going.</p><input inputmode=\"numeric\" autocomplete=\"off\" aria-label=\"Next digits of pi\" value=\"3.14\">");
  const shown = quiz.querySelector("b")!, status = quiz.querySelector("p")!, input = quiz.querySelector("input")!;
  let typed = "3.14";
  let over = false;
  const finish = (line: string) => {
    over = true;
    status.textContent = line;
    input.remove();
    window.setTimeout(() => quiz.remove(), 4200);
  };
  input.addEventListener("input", () => {
    for (const digit of input.value.slice(typed.length).replace(/\D/g, "")) {
      const count = typed.length - 2;
      const expected = answer[typed.length];
      if (digit !== expected) {
        const wrong = document.createElement("s");
        wrong.textContent = digit;
        shown.append(wrong);
        finish(`${count} digits. That was a ${expected}. ${count > 20 ? "Still, wow." : count > 8 ? "Respectable." : "My calculator is worried."}`);
        return;
      }
      typed += digit;
      shown.textContent = typed;
      if (typed.length === answer.length) { finish("That’s all I checked. Please go outside."); return; }
      status.textContent = `${count + 1} digits. Keep going.`;
    }
    input.value = typed;
  });
  input.addEventListener("keydown", (event) => { if (event.key === "Escape") quiz.remove(); });
  // Switching windows is not giving up. Clicking elsewhere is.
  input.addEventListener("blur", () => { if (!over && document.hasFocus()) quiz.remove(); });
  input.focus({ preventScroll: true });
  input.setSelectionRange(typed.length, typed.length);
}
