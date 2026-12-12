import React from "react";
import ReactDOM from "react-dom/client";
import { MDXProvider } from "@mdx-js/react";
import App from "./App";
import { prepareInitialPage } from "./lib/clientPages";

// Import CSS
import "./assets/styles/index.css";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Failed to find the root element");

// Expire only preferences left by earlier versions. Browsers can block cookie access.
try {
  const legacyCookies = new Set([
    "clh_cookie_choice",
    "clh_newsletter_last_visit",
    "clh_newsletter_signup_submitted",
    "clh_newsletter_subscription_confirmed",
  ]);
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.trim().split("=", 1)[0];
    if (legacyCookies.has(name)) document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
} catch {
  // The site works with cookies disabled.
}

const app = (
  <React.StrictMode>
    <MDXProvider>
      <App />
    </MDXProvider>
  </React.StrictMode>
);

const loadSecondaryFonts = () => {
  import("./assets/styles/secondary-fonts.css").catch(() => {});
};

const mountApp = () => {
  if (rootElement.hasChildNodes()) {
    ReactDOM.hydrateRoot(rootElement, app);
  } else {
    ReactDOM.createRoot(rootElement).render(app);
  }
  // The hero uses small, exact font instances. Other faces enhance the
  // below-fold content after the page's handlers have been attached.
  if (document.readyState === "complete") loadSecondaryFonts();
  else window.addEventListener("load", loadSecondaryFonts, { once: true });
};

if (window.location.pathname === "/" && rootElement.hasChildNodes()) {
  prepareInitialPage().then(mountApp, mountApp);
} else {
  mountApp();
}

if ("serviceWorker" in navigator) {
  if (import.meta.env.PROD) {
    // The first page's imports finish before the worker takes control. Preserve
    // those exact chunks too; offline.html can then render the visited route.
    if (!navigator.serviceWorker.controller) {
      const pendingResources = new Set<string>();
      let controlledAt: number | undefined;
      const collectResources = (entries: PerformanceEntry[]) => {
        for (const entry of entries) {
          if (controlledAt !== undefined && entry.startTime > controlledAt) continue;
          const url = new URL(entry.name, window.location.href);
          if (url.origin === window.location.origin &&
            url.pathname.startsWith("/assets/") && /\.(js|css|woff2)$/.test(url.pathname)) {
            pendingResources.add(url.href);
          }
        }
        if (controlledAt !== undefined && navigator.serviceWorker.controller && pendingResources.size) {
          navigator.serviceWorker.controller.postMessage({
            type: "CACHE_INITIAL_RESOURCES",
            urls: [...pendingResources],
          });
          pendingResources.clear();
        }
      };

      if ("PerformanceObserver" in window) {
        // Include requests started before control that finish after the claim.
        new PerformanceObserver((list) => collectResources(list.getEntries()))
          .observe({ type: "resource", buffered: true });
      }
      collectResources(performance.getEntriesByType("resource"));
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        controlledAt = performance.now();
        collectResources(performance.getEntriesByType("resource"));
      }, { once: true });
    }

    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("Service worker registration failed:", error);
      });
    });
  } else {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => {
        registration.unregister();
      });
    });
  }
}
