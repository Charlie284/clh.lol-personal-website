import AskAI from "./AskAI";
import { Link, useLocation } from "react-router-dom";
import { Home, Briefcase, BookOpen } from "lucide-react";

const navItems = [
  { name: "Home", to: "/", icon: Home },
  { name: "Projects", to: "/projects", icon: Briefcase },
  { name: "Blog", to: "/blog", icon: BookOpen },
];

export default function Nav() {
  const { pathname } = useLocation();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-4 pointer-events-none md:pt-6">
      <div className="pointer-events-auto flex max-w-full items-center rounded-[1.5rem] border border-white/[0.08] bg-[#020202]/95 p-1.5 backdrop-blur-md">
        <nav aria-label="Main navigation" className="flex gap-1">
          {navItems.map(({ name, to, icon: Icon }) => {
            const active = to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                aria-label={name}
                className={`relative flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 sm:min-w-16 sm:px-3 transition-colors ${active ? "text-white" : "text-white/70 hover:text-white"}`}
              >
                {active && (
                  <span className="absolute inset-0 rounded-2xl border border-white/10 bg-white/[0.06]" />
                )}
                <Icon size={18} strokeWidth={1.5} className="relative" aria-hidden="true" />
                <span className="relative text-xs font-bold uppercase tracking-[0.06em]">{name}</span>
              </Link>
            );
          })}
        </nav>
        <span className="mx-1 h-6 w-px bg-white/15" aria-hidden="true" />
        <AskAI />
      </div>
    </header>
  );
}
