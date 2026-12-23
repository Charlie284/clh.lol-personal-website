import { Link } from "react-router-dom";

type NewsletterSignupProps = {
  className?: string;
  source: "home" | "blog" | "article";
};

const newsletterFormAction =
  "https://app.kit.com/forms/9788220/subscriptions";

export default function NewsletterSignup({
  className = "",
  source,
}: NewsletterSignupProps) {
  const headingId = `newsletter-${source}-heading`;
  const emailId = `newsletter-${source}-email`;

  return (
    <section
      aria-labelledby={headingId}
      className={`newsletter-signup ${className}`}
    >
      <div className="newsletter-layout grid gap-8">
        <div>
          <h2
            id={headingId}
            className="section-title"
          >
            Still learning.
          </h2>
          <p className="copy mt-4">
            Every so often, I write about something I built, broke, or finally
            figured out.
          </p>
        </div>

        <div>
          <form action={newsletterFormAction} method="post">
            <label
              htmlFor={emailId}
              className="mb-2 block text-[0.9375rem] font-medium"
            >
              Email address
            </label>
            <div className="flex flex-wrap gap-3">
              <input
                id={emailId}
                name="email_address"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                required
                className="min-h-12 min-w-0 flex-[1_1_14rem] rounded-lg border border-white/25 bg-[#070707] px-4 text-base text-white placeholder:text-white/60 transition-colors hover:border-white/50"
              />
              <button
                type="submit"
                className="button press"
              >
                Send me new posts
              </button>
            </div>
          </form>

          <p className="meta mt-4">
            Kit will send a confirmation email first. I do not have a posting
            schedule, and you can unsubscribe anytime. Read the{" "}
            <Link
              to="/privacy"
              className="text-link"
            >
              privacy note
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
