import { useEffect, useRef, type ReactNode } from "react";
import type { Holiday } from "../lib/holidays";

/* Drawn in place of the dot on the "i" in the hero name. */
const dots: Partial<Record<Holiday["id"], { size: string; art: ReactNode }>> = {
  "new-year": {
    size: "0.32em",
    art: [0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => {
      const color = ["#e8b84a", "#e0564d", "#e8b84a", "#6ea8ff"][index % 4];
      return (
        <g key={angle} transform={`rotate(${angle} 50 50)`}>
          <path d="M50 34V18" stroke={color} strokeWidth="6" strokeLinecap="round" />
          <circle cx="50" cy="5" r="5" fill={color} />
        </g>
      );
    }),
  },
  valentines: {
    size: "0.25em",
    art: <path d="M50 90C20 66 6 50 6 31 6 17 16 8 28 8c10 0 18 6 22 15C54 14 62 8 72 8c12 0 22 9 22 23 0 19-14 35-44 59z" fill="#d8344a" />,
  },
  "leap-day": {
    size: "0.3em",
    art: (
      <g transform="translate(0 36)">
        <ellipse cx="18" cy="82" rx="14" ry="8" fill="#4a9a4c" /><ellipse cx="82" cy="82" rx="14" ry="8" fill="#4a9a4c" />
        <circle cx="27" cy="24" r="17" fill="#6cc566" /><circle cx="73" cy="24" r="17" fill="#6cc566" />
        <ellipse cx="50" cy="56" rx="42" ry="34" fill="#6cc566" />
        <circle cx="27" cy="23" r="10" fill="#fff" /><circle cx="73" cy="23" r="10" fill="#fff" />
        <circle cx="29" cy="24" r="5" fill="#14240f" /><circle cx="71" cy="24" r="5" fill="#14240f" />
        <path d="M26 58Q50 78 74 58" fill="none" stroke="#1f4a22" strokeWidth="5" strokeLinecap="round" />
      </g>
    ),
  },
  "pi-day": {
    size: "0.24em",
    art: <path d="M8 34C14 20 22 16 34 16H94V31H75V68c0 8 3 11 8 11 4 0 7-2 10-5l3 7c-5 7-12 11-20 11-12 0-17-8-17-21V31H42C41 55 37 75 28 91H11C23 73 27 53 28 31c-7 0-11 1-14 6z" fill="#6ea8ff" />,
  },
  birthday: {
    size: "0.3em",
    art: (
      <g transform="translate(0 12)">
        <path d="M50 78V112" stroke="#8a8f98" strokeWidth="5" />
        <path d="M52 0C56 22 78 36 78 60 78 78 66 90 50 90S22 78 22 60C22 42 44 28 52 0z" fill="#f0842c" />
        <path d="M51 38C53 50 64 56 64 68 64 78 58 84 50 84S36 78 36 68C36 58 48 52 51 38z" fill="#ffe08a" />
      </g>
    ),
  },
  easter: {
    size: "0.27em",
    art: (
      <>
        <path d="M50 2C72 2 88 38 88 62 88 85 71 98 50 98S12 85 12 62C12 38 28 2 50 2z" fill="#b9a2f2" />
        <path d="M22 30L36 40 50 30 64 40 78 30" fill="none" stroke="#fff3c4" strokeWidth="8" strokeLinejoin="round" />
        <path d="M13 56H87V72H14z" fill="#7fd6b4" />
        <circle cx="28" cy="64" r="4.5" fill="#fff" /><circle cx="50" cy="64" r="4.5" fill="#fff" /><circle cx="72" cy="64" r="4.5" fill="#fff" />
      </>
    ),
  },
  "july-4": {
    size: "0.36em",
    art: (
      <>
        {[0, 1, 2, 3, 4, 5, 6].map((stripe) => (
          <path key={stripe} d={`M52 ${1 + stripe * 6.5}q17 -8 34 0t34 0`} fill="none" stroke={stripe % 2 ? "#f5f5f7" : "#d0303f"} strokeWidth="6.8" />
        ))}
        <path d="M52 -2.4q15 -7 30 -1.5v25.5q-15 -6 -30 2z" fill="#2f4fa8" />
        {[[59, 1], [67, 0], [75, 1], [59, 9], [67, 8], [75, 9], [59, 17], [67, 16], [75, 17]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#fff" />
        ))}
        <path d="M50 -6V113" stroke="#b8bcc4" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  "programmers-day": {
    size: "0.27em",
    art: <path d="M10 18L44 48 10 78M54 84H96" fill="none" stroke="#5fd08a" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />,
  },
  "pirate-day": {
    size: "0.3em",
    art: (
      <g transform="translate(8 10) scale(0.9)">
        <circle cx="50" cy="58" r="32" fill="#f5f5f7" />
        <path d="M20 46L82 70" stroke="#15161a" strokeWidth="4" />
        <ellipse cx="62" cy="62" rx="10" ry="9" fill="#15161a" />
        <circle cx="38" cy="60" r="4.5" fill="#15161a" />
        <path d="M38 76Q50 84 61 77" fill="none" stroke="#15161a" strokeWidth="4" strokeLinecap="round" />
        <path d="M-4 40C12 34 20 2 50 0C80 2 88 34 104 40C80 52 20 52 -4 40z" fill="#8c3b2a" />
        <path d="M-4 40C20 52 80 52 104 40" fill="none" stroke="#e8b84a" strokeWidth="5" strokeLinecap="round" />
        <circle cx="50" cy="21" r="8" fill="#f5f5f7" /><path d="M45.5 25h9v7h-9z" fill="#f5f5f7" />
        <circle cx="47" cy="21" r="2" fill="#15161a" /><circle cx="53" cy="21" r="2" fill="#15161a" />
      </g>
    ),
  },
  thanksgiving: {
    size: "0.28em",
    art: (
      <g transform="translate(6 12)">
        {[-78, -52, -26, 0, 26, 52, 78].map((angle, index) => (
          <ellipse key={angle} cx="50" cy="26" rx="12" ry="28" fill={["#c8452e", "#e8a33a", "#d9691c"][index % 3]} transform={`rotate(${angle} 50 64)`} />
        ))}
        <ellipse cx="50" cy="68" rx="22" ry="25" fill="#7a4526" />
        <circle cx="50" cy="46" r="14" fill="#93562f" />
        <circle cx="45" cy="43" r="3" fill="#fff" /><circle cx="55" cy="43" r="3" fill="#fff" />
        <circle cx="45" cy="43" r="1.5" fill="#1a0d04" /><circle cx="55" cy="43" r="1.5" fill="#1a0d04" />
        <path d="M44 49H56L50 57z" fill="#f2b33d" />
        <path d="M54 53q5 6 1 11-5-3-1-11z" fill="#d0303f" />
      </g>
    ),
  },
  halloween: {
    size: "0.29em",
    art: (
      <>
        <path d="M47 24c-1-9 2-16 10-20l6 6c-5 3-7 7-6 14z" fill="#5f8a3c" />
        <ellipse cx="26" cy="58" rx="23" ry="32" fill="#d9691c" />
        <ellipse cx="74" cy="58" rx="23" ry="32" fill="#d9691c" />
        <ellipse cx="50" cy="58" rx="25" ry="36" fill="#f0842c" />
        <path d="M27 52l9-13 9 13zM55 52l9-13 9 13zM24 63c8 6 16 8 26 8s18-2 26-8c-3 14-13 21-26 21S27 77 24 63z" fill="#1a0d04" />
      </>
    ),
  },
};

/** One letter of the hero name, decorated when the holiday uses it. */
export function HolidayLetter({ letter, holiday }: { letter: string; holiday?: Holiday }) {
  if (letter === "C" && holiday?.id === "christmas") return <>{letter}<SantaHat /></>;
  if (letter === "i" && holiday?.id === "april-fools") {
    return <span data-upside-down="" className="inline-block rotate-180" style={{ transformOrigin: "50% 53.5%" }}>{letter}</span>;
  }
  if (letter === "i" && holiday?.id === "may-4") return <Lightsaber />;
  const dot = letter === "i" && holiday && dots[holiday.id];
  if (!dot) return letter;
  return (
    <>
      ı
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        data-holiday-dot=""
        style={{ width: dot.size, height: dot.size }}
        className="pointer-events-none absolute left-[48%] top-[0.105em] max-w-none -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        {dot.art}
      </svg>
    </>
  );
}

/** Stands in for the whole letter; the hidden glyph keeps its width. */
function Lightsaber() {
  return (
    <>
      <span className="invisible">ı</span>
      <svg viewBox="0 0 40 100" aria-hidden="true" data-holiday-dot="" className="pointer-events-none absolute left-1/2 top-[0.02em] h-[0.76em] w-[0.304em] max-w-none -translate-x-1/2 overflow-visible">
        <g stroke="#3fa9ff" strokeLinecap="round">
          <path d="M20 6V66" strokeWidth="24" opacity="0.12" />
          <path d="M20 6V66" strokeWidth="17" opacity="0.25" />
          <path d="M20 6V66" strokeWidth="11" />
        </g>
        <path d="M20 6V66" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        <rect x="12" y="64" width="16" height="36" rx="2.5" fill="#b4b9c2" />
        <path d="M10 64H30V69H10z" fill="#e3e6eb" />
        <path d="M12 80H28M12 86H28M12 92H28" stroke="#3a3e46" strokeWidth="3" />
        <circle cx="20" cy="74.5" r="2.5" fill="#d0303f" />
      </svg>
    </>
  );
}

function SantaHat() {
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true" className="pointer-events-none absolute left-[-9%] top-[-13%] w-[62%] -rotate-[17deg]">
      <path d="M14 60C18 28 40 8 66 12c14 2 22 14 23 30-8-9-15-11-21-9 5 9 8 18 9 27z" fill="#c8322b" />
      <path d="M68 33c5 9 8 18 9 27H62c2-10 3-19 6-27z" fill="#9f231f" />
      <rect x="7" y="55" width="78" height="17" rx="8.5" fill="#f5f5f7" />
      <circle cx="89" cy="46" r="9" fill="#f5f5f7" />
    </svg>
  );
}

const secondsToSettle = 60;

/** Snow that settles into a low drift. `still` shows only the finished drift. */
export function Snow({ still }: { still: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let settled = still ? 1 : 0;
    let flakes: { x: number; y: number; radius: number; phase: number }[] = [];

    const surface = (x: number) => height - settled *
      (13 + 5 * Math.sin(x / 61 + 1) + 3 * Math.sin(x / 23) + 1.2 * Math.sin(x / 9 + 2));

    const drawDrift = () => {
      ctx.fillStyle = "#dfe4ec";
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width + 4; x += 4) ctx.lineTo(x, surface(x));
      ctx.lineTo(width + 4, height);
      ctx.fill();
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const previousWidth = width;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Resizing a canvas clears it, and a still drift has no next frame.
      if (still) drawDrift();
      if (still || width === previousWidth) return;
      flakes = Array.from({ length: Math.min(80, Math.round(width / 16)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const draw = (time: number) => {
      // Resuming after a pause must not make every flake jump.
      const elapsed = Math.min(50, time - last) / 1000;
      last = time;
      settled = Math.min(1, settled + elapsed / secondsToSettle);
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += (8 + flake.radius * 9) * elapsed;
        if (flake.y > surface(flake.x)) {
          flake.y = -3;
          flake.x = Math.random() * width;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + flake.radius * 0.2})`;
        ctx.beginPath();
        ctx.arc(flake.x + Math.sin(time / 1800 + flake.phase) * 7, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      drawDrift();
      frame = requestAnimationFrame(draw);
    };

    const sizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(draw);
    });
    resize();
    sizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [still]);

  return <canvas ref={canvasRef} data-snow="" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />;
}
