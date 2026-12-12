import { Link } from "react-router-dom";
import RouteMeta from "../components/RouteMeta";

export default function Privacy() {
  return (
    <div className="page-shell">
      <RouteMeta path="/privacy" />

      <article className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="mb-5 inline-flex min-h-11 items-center text-xs font-bold uppercase tracking-[0.14em] text-white/60 transition-colors hover:text-white"
        >
          ← Back home
        </Link>

        <header className="mb-8 border-b border-white/10 pb-8">
          <h1 className="page-title">
            Privacy
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-light italic leading-relaxed text-white/70 sm:text-xl">
            What this site collects, what it does not, and why.
          </p>
        </header>

        <div className="blog-prose">
          <p>
            This site works without cookies. I don’t track project clicks or
            save newsletter preferences in your browser.
          </p>

          <h2>Newsletter</h2>
          <p>
            If you sign up for Still Learning, I send your email address to Kit.
            Kit uses it to confirm your subscription and deliver new posts. I do
            not sell your address or add it to unrelated lists.
          </p>

          <h2>Confirmation and unsubscribing</h2>
          <p>
            Kit asks you to confirm new subscriptions by email. Every message
            has an unsubscribe link, and you can leave whenever you want.
          </p>

          <h2>Delivery information</h2>
          <p>
            Kit may record deliveries, opens, and link clicks. I use that
            information to see whether messages arrive and whether anyone finds
            them useful.
          </p>

          <h2>Site analytics</h2>
          <p>
            I use Cloudflare Web Analytics for broad numbers such as page visits,
            referring sites, browser and device categories, approximate country,
            and page performance. It does not use analytics cookies, advertising
            identifiers, or cross-site tracking. It does not build a personal
            profile of you.
          </p>
          <p>
            Cloudflare processes the technical information needed to produce
            those aggregate reports. I use the reports to see which pages people
            read and to catch performance problems.
          </p>

          <h2>Retention and deletion</h2>
          <p>
            Kit keeps subscriber information while you are subscribed and as
            needed to honor an unsubscribe request. If you want your newsletter
            data deleted, email{" "}
            <a href="mailto:Charlie@clh.lol">Charlie@clh.lol</a>.
          </p>

          <h2>Other site data</h2>
          <p>
            This site does not ask you to create an account, enter payment
            information, or fill out a profile. Normal hosting and security logs
            may keep basic request information to keep the site reliable and
            prevent abuse.
          </p>

          <p>
            I last updated this page on December 11, 2026. I will update it if the
            site starts collecting anything meaningfully different.
          </p>
        </div>
      </article>
    </div>
  );
}
