import { useEffect, useRef } from "react";

const interactive = 'a, button, summary, [role="button"], .cursor-pointer';

/* The dot replaces the native cursor, so it sits exactly where a click lands. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("custom-cursor-active");

    let pressed = false;
    let hovering = false;
    const show = (visible: boolean) => { if (dot.current) dot.current.style.opacity = visible ? "1" : "0"; };
    const resize = () => {
      if (dot.current) dot.current.style.setProperty("--cursor-scale", pressed ? "0.6" : hovering ? "1.5" : "1");
    };
    const move = (event: MouseEvent) => {
      if (!dot.current) return;
      dot.current.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      show(true);
    };
    const over = (event: MouseEvent) => {
      hovering = event.target instanceof Element && Boolean(event.target.closest(interactive));
      resize();
    };
    const down = () => { pressed = true; resize(); };
    const up = () => { pressed = false; resize(); };
    const leave = () => show(false);

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    document.addEventListener("mouseleave", leave);
    return () => {
      root.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
      document.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="custom-cursor pointer-events-none fixed left-0 top-0 z-[160] opacity-0 mix-blend-difference"
    >
      <div className="-ml-[7px] -mt-[7px] h-3.5 w-3.5 rounded-full bg-white transition-transform duration-150 ease-out [transform:scale(var(--cursor-scale,1))]" />
    </div>
  );
}
