import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Nav from "./Nav";
import CommandPalette from "./CommandPalette";
import PageErrorBoundary from "./PageErrorBoundary";

const Cursor = lazy(() => import("./Cursor"));
const InteractiveDots = lazy(() => import("./InteractiveDots"));

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const progressBar = useRef<HTMLDivElement>(null);

  const [pointerEffectsEnabled, setPointerEffectsEnabled] = useState(false);
  const previousPathname = useRef<string | null>(null);
  const scrollPositions = useRef(new Map<string, number>());
  const savedPosition = useRef<number | undefined>(undefined);

  // The browser restores scroll before a lazy page has its height back, so
  // history entries remember their own position. Reloads stay with the browser.
  useLayoutEffect(() => {
    const positions = scrollPositions.current;
    // Read this before the page swap can fire a scroll event that overwrites it.
    savedPosition.current = navigationType === "POP" ? positions.get(location.key) : undefined;
    const savePosition = () => positions.set(location.key, window.scrollY);
    // A page the reader never scrolls still needs a position to return to.
    if (!positions.has(location.key)) savePosition();
    const releaseToBrowser = () => { window.history.scrollRestoration = "auto"; };
    const takeOver = () => { window.history.scrollRestoration = "manual"; };
    takeOver();
    window.addEventListener("scroll", savePosition, { passive: true });
    window.addEventListener("pagehide", releaseToBrowser);
    window.addEventListener("pageshow", takeOver);
    return () => {
      window.removeEventListener("scroll", savePosition);
      window.removeEventListener("pagehide", releaseToBrowser);
      window.removeEventListener("pageshow", takeOver);
      releaseToBrowser();
    };
  }, [location.key, navigationType]);

  // Easter eggs are never needed, so they load after everything that is.
  useEffect(() => {
    let stop: (() => void) | undefined;
    let unmounted = false;
    import("../eggs").then(({ startEggs }) => { if (!unmounted) stop = startEggs(); }, () => {});
    return () => { unmounted = true; stop?.(); };
  }, []);

  useEffect(() => {
    const updatePointerEffects = () => {
      // Optional chunks must be fetched under worker control to survive offline reloads.
      const canCacheEffects = !import.meta.env.PROD ||
        !("serviceWorker" in navigator) || Boolean(navigator.serviceWorker.controller);
      setPointerEffectsEnabled(
        canCacheEffects && window.matchMedia("(pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
    };
    updatePointerEffects();
    window.addEventListener("resize", updatePointerEffects);
    navigator.serviceWorker?.addEventListener("controllerchange", updatePointerEffects);
    return () => {
      window.removeEventListener("resize", updatePointerEffects);
      navigator.serviceWorker?.removeEventListener("controllerchange", updatePointerEffects);
    };
  }, []);

  // A saved position wins on Back and Forward, then a shared fragment, then the
  // page top. Lazy routes can mount after navigation, so wait for their content.
  useEffect(() => {
    const isFirstPage = previousPathname.current === null;
    const pathnameChanged = previousPathname.current !== location.pathname;
    previousPathname.current = location.pathname;
    const saved = savedPosition.current;

    let scrollToTarget: () => boolean;
    // Editing the fragment in the address bar also arrives as a keyless POP.
    const isFragmentClick = !pathnameChanged && location.hash !== "" && location.key === "default";
    if (saved !== undefined && !isFragmentClick) {
      scrollToTarget = () => {
        if (!document.querySelector('[data-route-ready="true"]')) return false;
        window.scrollTo({ top: saved, behavior: "instant" });
        return true;
      };
    } else if (location.hash) {
      let targetId: string;
      try {
        targetId = decodeURIComponent(location.hash.slice(1));
      } catch {
        return;
      }
      scrollToTarget = () => {
        const target = document.getElementById(targetId);
        if (!target || (target.id !== "main-content" && !target.closest('[data-route-ready="true"]'))) return false;
        target.scrollIntoView({ block: "start", behavior: "instant" });
        // Keyboard and screen reader users continue from the section they chose.
        if (!isFirstPage) target.focus({ preventScroll: true });
        return true;
      };
    } else {
      if (pathnameChanged && !isFirstPage) window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (scrollToTarget()) return;
    const main = document.getElementById("main-content");
    if (!main) return;
    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect();
    });
    observer.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-route-ready"] });
    return () => observer.disconnect();
  }, [location.pathname, location.hash, location.key]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
      if (progressBar.current) progressBar.current.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#050505] overflow-hidden text-white">
        {pointerEffectsEnabled && location.pathname === "/" && (
          <PageErrorBoundary fallback={null}><Suspense fallback={null}><InteractiveDots /></Suspense></PageErrorBoundary>
        )}
      </div>

      <a
        href="#main-content"
        onClick={(event) => {
          // The router gives this history entry its own saved scroll position.
          event.preventDefault();
          navigate({ search: location.search, hash: "#main-content" }, { state: location.state });
        }}
        className="skip-link fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-transform focus:translate-y-0"
      >
        Skip to main content
      </a>

      {pointerEffectsEnabled && <PageErrorBoundary fallback={null}><Suspense fallback={null}><Cursor /></Suspense></PageErrorBoundary>}
      <Nav />

      {/* Scroll progress bar — thin white line at the very top */}
      <div
        ref={progressBar}
        className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-white"
        style={{ transform: "scaleX(0)" }}
        aria-hidden="true"
      />

      <CommandPalette />

      <main id="main-content" tabIndex={-1} className="relative">
        {children}
      </main>

      <footer className="relative z-10 border-t border-white/10">
        <div className="shell flex flex-wrap items-center gap-x-6 py-6 text-[0.9375rem] text-white/70">
          <a href="mailto:Charlie@clh.lol" className="inline-flex min-h-11 items-center transition-colors hover:text-white">Charlie@clh.lol</a>
          <a href="https://github.com/Charlie284/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center transition-colors hover:text-white">GitHub</a>
          <Link to="/privacy" className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:ml-auto">Privacy</Link>
        </div>
      </footer>
    </MotionConfig>
  );
}
