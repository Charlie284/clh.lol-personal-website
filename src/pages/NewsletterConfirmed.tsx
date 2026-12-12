import { Link } from "react-router-dom";
import RouteMeta from "../components/RouteMeta";

export default function NewsletterConfirmed() {
  return (
    <section className="page-shell flex items-center">
      <RouteMeta path="/newsletter-confirmed" />

      <div className="mx-auto w-full max-w-3xl border-y border-white/10 py-14 sm:py-20">
        <p className="text-[10px] font-bold uppercase tracking-[0.36em] text-white/55">
          Still Learning
        </p>
        <h1 className="page-title mt-5">Thanks for reading.</h1>
        <p className="mt-7 max-w-2xl text-lg font-light italic leading-relaxed text-white/70 sm:text-xl">
          If you haven’t confirmed your subscription yet, follow the link in
          the email from Kit. If you already have, you’re all set.
        </p>
        <div className="mt-10">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center text-xs font-bold uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-white"
          >
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
