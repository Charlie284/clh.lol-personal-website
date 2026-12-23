import AskAI from "./AskAI";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { name: "Home", to: "/" },
  { name: "Projects", to: "/projects" },
  { name: "Blog", to: "/blog" },
];

export default function Nav() {
  const { pathname } = useLocation();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 md:pt-5">
      <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center rounded-[1.75rem] border border-white/15 bg-[#0b0b0c] p-1">
        <nav aria-label="Main navigation" className="flex flex-wrap justify-center">
          {navItems.map(({ name, to }) => {
            const active = to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className={`press inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-[min(0.75rem,3vw)] text-[min(0.9375rem,4.8vw)] font-medium sm:px-4 ${active ? "bg-white/[0.12] text-white" : "text-white/70 hover:text-white"}`}
              >
                {name}
              </Link>
            );
          })}
        </nav>
        <span className="mx-1 h-5 w-px bg-white/20" aria-hidden="true" />
        <AskAI />
      </div>
    </header>
  );
}
