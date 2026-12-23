import { Link } from "react-router-dom";
import RouteMeta from "../components/RouteMeta";

export default function NewsletterConfirmed() {
  return (
    <section className="page-shell">
      <RouteMeta path="/newsletter-confirmed" />

      <h1 className="page-title">Thanks for reading.</h1>
      <p className="page-lead mt-5">
        If you haven’t confirmed your subscription yet, follow the link in
        the email from Kit. If you already have, you’re all set.
      </p>
      <Link to="/" className="button press mt-8">Back home</Link>
    </section>
  );
}
