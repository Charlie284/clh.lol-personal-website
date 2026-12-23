import { Link, useLocation } from "react-router-dom";
import RouteMeta from "../components/RouteMeta";
import { notFoundMetadata } from "../lib/routeMetadata";

const destinations = [
  {
    to: "/projects",
    label: "Browse projects",
    detail: "Apps, web tools, and a homelab",
  },
  {
    to: "/blog",
    label: "Read the blog",
    detail: "Notes on software, privacy, and self-hosting",
  },
];

export default function NotFound() {
  const location = useLocation();

  return (
    <div className="page-shell">
      <RouteMeta {...notFoundMetadata} path={location.pathname} />
      <p aria-hidden="true" data-egg="lost" className="mb-4 w-max cursor-pointer touch-none select-none font-hero text-[clamp(6rem,18vw,9rem)] font-semibold leading-none text-white/40">
        <span className="inline-block">4</span><span className="inline-block">0</span><span className="inline-block">4</span>
      </p>
      <h1 className="page-title">Took a wrong turn.</h1>
      <p className="page-lead mt-5">
        That page is gone, or I moved it and forgot to leave a sign.
        Everything else is still here.
      </p>
      <Link to="/" className="button press mt-8">Go home</Link>

      <nav aria-label="Useful pages" className="mt-16 max-w-[42rem] divide-y divide-white/15 border-y border-white/15">
        {destinations.map((destination) => (
          <Link key={destination.to} to={destination.to} className="group block py-5">
            <span className="item-title block underline decoration-transparent underline-offset-[6px] transition-colors group-hover:decoration-white/50">{destination.label}</span>
            <span className="copy mt-1 block">{destination.detail}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
