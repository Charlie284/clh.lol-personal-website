import React, { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { Link } from "react-router-dom";
import { HolidayLetter, Snow } from "../components/Holidays";
import NewsletterSignup from "../components/NewsletterSignup";
import RouteMeta from "../components/RouteMeta";
import { projectsList } from "../data/projects";
import { formatBlogDate, getAllBlogPosts } from "../lib/blog";
import { hidePopoverOnFocusLeave } from "../lib/popover";
import { getHoliday, type Holiday } from "../lib/holidays";
import { knockDotLoose } from "../lib/looseDot";
const subscribeToHydration = () => () => {};

function useHydratedReducedMotion() {
  const prefersReducedMotion = useReducedMotion();
  // The prerender cannot know the browser's preference. Match its first
  // render before applying reduced motion, including conditional decoration.
  return React.useSyncExternalStore(subscribeToHydration, () => prefersReducedMotion, () => null);
}

// Static HTML is built on some other day, so the date only applies after hydration.
const getCurrentHoliday = () => getHoliday();
const useHoliday = () => React.useSyncExternalStore(subscribeToHydration, getCurrentHoliday, () => undefined);

const isPastBedtime = () => { const hour = new Date().getHours(); return hour >= 2 && hour < 5; };
const usePastBedtime = () => React.useSyncExternalStore(subscribeToHydration, isPastBedtime, () => false);

/* ---------- Hero name: per-letter depth + spotlight (no block tilt) ---------- */

const heroNameLetters = Array.from("Charlie");

function HeroName({ prefersReducedMotion, holiday }: { prefersReducedMotion: boolean | null; holiday?: Holiday }) {
  const ref = useRef<HTMLDivElement>(null);
  const isLate = usePastBedtime();
  const [isTouch, setIsTouch] = React.useState(false);

  React.useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  const updateLetters = React.useCallback((position: number) => {
    const interactive = !isTouch && !prefersReducedMotion;
    ref.current?.querySelectorAll<HTMLSpanElement>("[data-hero-letter]").forEach((span, index) => {
      const depth = Math.sin(index / (heroNameLetters.length - 1) * Math.PI) * -60;
      const center = (index + 0.5) / heroNameLetters.length - 0.5;
      const scale = interactive ? 1 + Math.max(-0.5, Math.min(0.5, position)) * 0.12 : 1;
      const brightness = 1.15 - Math.min(0.5, Math.abs(position)) * 0.9 + Math.max(0, 1 - Math.abs(position - center) * 4) * 0.5;
      span.style.transform = `translateZ(${depth}px) scale(${scale})`;
      span.style.filter = `brightness(${interactive ? brightness : 1})`;
    });
  }, [isTouch, prefersReducedMotion]);

  React.useEffect(() => updateLetters(0), [updateLetters]);

  return (
    <div
      ref={ref}
      onPointerMove={(event) => {
        if (isTouch || prefersReducedMotion) return;
        const rect = event.currentTarget.getBoundingClientRect();
        updateLetters((event.clientX - rect.left) / rect.width - 0.5);
      }}
      onPointerLeave={() => updateLetters(0)}
      onClick={(event) => { if (event.target) knockDotLoose(event.target, event.clientY, holiday); }}
      className="flex flex-col items-center select-none overflow-visible"
      style={{ perspective: 1000, zIndex: 10 }}
    >
      <div
        className="font-hero text-[clamp(2rem,min(8vw,8svh),4.5rem)] font-medium italic text-white/65 leading-none mb-2 whitespace-nowrap"
      >
        {holiday?.greeting
          ? <span className="inline-block -translate-y-[0.3em] text-[min(0.7em,6vw)]">{holiday.greeting}</span>
          : <span>{isLate ? "Go to bed. I’m" : "Hi, I’m"}</span>}
      </div>
      <h1
        aria-label="Charlie"
        style={{ fontFamily: '"Charlie Name", Fraunces, Georgia, serif', fontWeight: 600 }}
        className="font-hero text-[clamp(3.5rem,min(19vw,23svh),12rem)] leading-[0.85] text-white relative"
      >
        <span className="flex items-baseline">
          {heroNameLetters.map((letter, index) => (
            <span
              key={letter}
              data-hero-letter=""
              style={{ transform: `translateZ(${Math.sin(index / (heroNameLetters.length - 1) * Math.PI) * -60}px)`, transformStyle: "preserve-3d" }}
              className="relative inline-block will-change-transform"
            ><HolidayLetter letter={letter} holiday={holiday} /></span>
          ))}
        </span>
      </h1>
    </div>
  );
}

const homelabServices = [
  ["Ubuntu Server", "runs on the machine"],
  ["Docker Compose", "defines the services"],
  ["Portainer", "checks on the containers"],
  ["Jellyfin", "plays the media"],
  ["Homarr", "is the dashboard"],
];

const smallerProjects = ["Pi Calc", "This Website", "Sysinfo CLI", "Username Generator"]
  .map((title) => projectsList.find((project) => project.title === title))
  .filter((project) => project !== undefined);

const recentPosts = getAllBlogPosts().slice(0, 3);

function WorkSection() {
  return (
    <section aria-label="Featured projects" data-egg-wall="" className="shell relative z-10 space-y-20 pb-20 md:space-y-28 md:pb-28">
      <article>
        <Link to="/projects/startle" className="group block" aria-labelledby="work-startle">
          <img
            src="/project-previews/startle-dashboard.webp"
            srcSet="/project-previews/startle-dashboard-1200.webp 1200w, /project-previews/startle-dashboard.webp 2100w"
            sizes="(min-width: 1200px) 1152px, 100vw"
            loading="lazy"
            alt="Startle’s macOS dashboard, with scheduling controls and local activity counts"
            width={2100}
            height={1440}
            className="aspect-[4/3] w-full rounded-xl object-cover object-left-top sm:aspect-[2100/960] sm:object-top"
          />
          <div className="mt-6 grid gap-3 md:grid-cols-2 md:gap-10">
            <h2 id="work-startle" className="section-title">Startle</h2>
            <div>
              <p className="copy">
                A macOS menu bar app that plays your own videos on a schedule. It will not turn on
                until the emergency stop works.
              </p>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <span className="text-link group-hover:decoration-white">Read the case study</span>
                <span className="meta">Swift, SwiftUI, in progress</span>
              </p>
            </div>
          </div>
        </Link>
      </article>

      <article>
        {/* The panel continues the app's own background color. */}
        <Link
          to="/projects/new-trier-block"
          aria-labelledby="work-new-trier"
          className="group grid overflow-hidden rounded-xl bg-[#ebc450] text-black md:grid-cols-2"
        >
          <div className="flex flex-col p-6 sm:p-10 lg:p-14">
            <h2 id="work-new-trier" className="section-title !text-black">New Trier Block</h2>
            <p className="mt-4 max-w-[30rem] text-[1.0625rem] leading-relaxed text-black/80">
              Which period is it, and how much time is left? A bell-schedule app for New Trier
              students, parents, and teachers.
            </p>
            <p className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 md:mt-auto">
              <span className="font-medium underline decoration-black/40 underline-offset-4 group-hover:decoration-black">Read the case study</span>
              <span className="text-sm text-black/75">Flutter for iOS and Android, in progress</span>
            </p>
          </div>
          <div className="mx-auto h-72 w-full max-w-[22rem] overflow-hidden px-6 sm:h-96 md:h-[30rem] md:px-0">
            <img
              src="/project-previews/new-trier-home.webp"
              alt="New Trier Block showing the Winnetka bell times for a sample Anchor Day"
              width={576}
              height={800}
              loading="lazy"
              className="h-auto w-full"
            />
          </div>
        </Link>
      </article>

      <article className="grid gap-8 md:grid-cols-2 md:gap-10">
        <div>
          <h2 className="section-title">Homelab</h2>
          <p className="copy mt-4">
            An old PC that became a server. It is where I learned most of what I know about Linux,
            containers, and how easily one bad config can break an evening.
          </p>
          <Link to="/projects/server" className="text-link mt-3 inline-flex min-h-11 items-center">Read how it is set up</Link>
        </div>
        <dl className="divide-y divide-white/15 border-y border-white/15">
          {homelabServices.map(([service, job]) => (
            <div key={service} className="flex flex-wrap items-baseline justify-between gap-x-6 py-3">
              <dt className="font-hero text-xl font-semibold sm:text-2xl">{service}</dt>
              <dd className="text-white/65">{job}</dd>
            </div>
          ))}
        </dl>
      </article>

      <div>
        <h2 className="section-title">Smaller things</h2>
        <ul className="mt-6 divide-y divide-white/15 border-y border-white/15">
          {smallerProjects.map((project) => {
            const external = !project.href.startsWith("/");
            return (
              <li key={project.href}>
                <Link
                  to={project.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="group grid gap-x-10 gap-y-1 py-5 md:grid-cols-2"
                >
                  <h3 className="item-title underline decoration-transparent underline-offset-[6px] transition-colors group-hover:decoration-white/50">
                    {project.title}
                    {external && <ArrowUpRight size={18} aria-hidden="true" className="ml-1.5 inline text-white/65" />}
                  </h3>
                  <p className="copy">{project.desc}</p>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link to="/projects" className="text-link mt-5 inline-flex min-h-11 items-center">See all {projectsList.length} projects</Link>
      </div>
    </section>
  );
}

function WritingSection() {
  return (
    <section aria-labelledby="writing-heading" className="relative z-10 border-t border-white/15 py-16 md:py-24">
      <div className="shell grid gap-8 md:grid-cols-2 md:gap-10">
        <div>
          <h2 id="writing-heading" className="section-title">Lately I wrote</h2>
          <Link to="/blog" className="text-link mt-3 inline-flex min-h-11 items-center">Read the blog</Link>
        </div>
        <ul className="divide-y divide-white/15 border-y border-white/15">
          {recentPosts.map(({ meta }) => (
            <li key={meta.slug}>
              <Link to={`/blog/${meta.slug}`} className="group block py-5">
                <h3 className="item-title underline decoration-transparent underline-offset-[6px] transition-colors group-hover:decoration-white/50">{meta.title}</h3>
                <p className="meta mt-1">{formatBlogDate(meta.date)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Hero — the headline responds to scroll, while the value proposition and
   primary actions stay visible from the initial viewport. */
function HeroSection({
  prefersReducedMotion,
  holiday,
  children,
  subContent,
}: {
  prefersReducedMotion: boolean | null;
  holiday?: Holiday;
  children: React.ReactNode;
  subContent: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const headline = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!ref.current || !headline.current) return;
      const still = prefersReducedMotion || window.matchMedia("(max-width: 640px), (pointer: coarse)").matches;
      const rect = ref.current.getBoundingClientRect();
      const progress = still ? 0 : Math.min(1, Math.max(0, -rect.top / rect.height));
      headline.current.style.transform = `translateY(${-60 * progress}px) scale(${1 - progress * 0.08})`;
      headline.current.style.opacity = String(1 - Math.min(1, progress / 0.8));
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
  }, [prefersReducedMotion]);

  return (
    <div ref={ref} className="relative isolate flex min-h-[min(38rem,80svh)] flex-col items-center justify-center overflow-visible px-5 pb-14 pt-24 sm:px-8 md:min-h-[min(42rem,78svh)] md:pb-16 md:pt-28">
      {holiday?.id === "christmas" && <Snow still={Boolean(prefersReducedMotion)} />}
      {/* Headline — visible immediately, recedes on scroll */}
      <div
        ref={headline}
        className="w-full max-w-[140rem] flex flex-col items-center will-change-transform overflow-visible"
      >
        {children}
      </div>
      {/* The value proposition should not require a scroll to discover. */}
      <div
        className="flex w-full max-w-[140rem] flex-col items-center"
      >
        {subContent}
      </div>
    </div>
  );
}

const contactLinks = [
  { label: "Email", name: "Email Charlie Harper", href: "mailto:Charlie@clh.lol" },
  { label: "GitHub", name: "Charlie284 on GitHub", href: "https://github.com/Charlie284/" },
  { label: "X", name: "Charlie_284 on X", href: "https://x.com/Charlie_284" },
  { label: "LinkedIn", name: "Charlie Harper on LinkedIn", href: "https://www.linkedin.com/in/charlie-harper-ch/" },
];

const sshCommand = "ssh ssh.clh.lol";

function SshCallout() {
  const id = React.useId();
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "manual">("idle");

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(sshCommand);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label="Try it over SSH"
        onClick={() => setCopyState("idle")}
        className="press inline-flex min-h-11 items-center px-3 text-[0.9375rem] text-white/70 hover:text-white"
      >
        <span><span className="hidden sm:inline">Try it over </span>SSH</span>
      </button>
      <section
        id={id}
        popover="auto"
        onBlur={hidePopoverOnFocusLeave}
        aria-labelledby={`${id}-title`}
        className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2.5rem)] w-[22rem] max-w-[calc(100vw-2.5rem)] overflow-y-auto rounded-2xl border border-white/20 bg-[#0b0b0c] p-5 text-left text-white"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id={`${id}-title`} className="font-hero text-xl font-semibold">Portfolio over SSH</h2>
          <button
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            aria-label="Close SSH pop-up"
            className="-mr-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-white/70 hover:bg-white/5 hover:text-white"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="mb-4 text-sm text-white/70">Run this in your terminal.</p>
        <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03]">
          <code className="select-text whitespace-nowrap px-3 text-sm text-white/90">{sshCommand}</code>
          <button
            type="button"
            aria-label="Copy SSH command"
            onClick={copyCommand}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-r-lg border-l border-white/10 text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            {copyState === "copied" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          </button>
        </div>
        <p role="status" className={copyState === "manual" ? "mt-2 text-sm text-white/70" : "sr-only"}>
          {copyState === "copied" ? "SSH command copied to clipboard." : copyState === "manual" ? "Select and copy the command manually." : ""}
        </p>
      </section>
    </>
  );
}

const faqItems = [
  {
    question: "Are you available for work?",
    answer:
      <>It depends on school and whatever I am building at the time, but I am open to internships, part-time roles, and small contract projects. <a href="mailto:Charlie@clh.lol" className="text-link">Email me</a> and I will tell you honestly if I have room.</>,
  },
  {
    question: "What kind of work do you prefer?",
    answer:
      "I like software with a clear job to do: native apps, useful websites, developer tools, and self-hosted systems. The best projects let me think about both the interface and what is happening underneath it.",
  },
  {
    question: "Where are you based?",
    answer:
      "I am in the United States on Central Time. Remote work is the easiest fit, but I can make time-zone overlap work when a project needs it.",
  },
  {
    question: "How do you like to collaborate?",
    answer:
      "Give me a clear problem, direct feedback, and something real to test early. I am happy working through GitHub and written updates, with a call when talking is actually faster.",
  },
];

function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="relative z-10 border-t border-white/15 py-16 md:py-24">
      <div className="shell grid gap-14 md:grid-cols-2 md:gap-10">
        <div className="md:sticky md:top-28 md:self-start">
          <h2 id="about-heading" className="section-title">
            Software. Servers.<br /><em className="font-medium text-white/65">Still learning.</em>
          </h2>
          <div className="copy mt-6 space-y-4">
            <p>I&rsquo;m a student developer. I build small tools, websites, and a homelab from whatever hardware I have around.</p>
            <p>Away from the keyboard, I like rebuilding PCs, soldering, and taking electronics apart to see how they work.</p>
          </div>
        </div>

        <div id="faq">
          <h2 className="sr-only">Good to know before emailing me</h2>
          <dl className="divide-y divide-white/15 border-y border-white/15">
            {faqItems.map((item) => (
              <div key={item.question} className="py-6 sm:py-7">
                <dt className="item-title">{item.question}</dt>
                <dd className="copy mt-2">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const prefersReducedMotion = useHydratedReducedMotion();
  const holiday = useHoliday();

  return (
    <>
      <RouteMeta path="/" />
      {/* Hero — identity, value proposition, and primary work are visible at load. */}
      <HeroSection
        prefersReducedMotion={prefersReducedMotion}
        holiday={holiday}
        subContent={
          <div className="mt-7 flex w-full flex-col items-center gap-6 text-center md:mt-8">
            <p className="max-w-2xl text-balance text-xl leading-snug text-white/75 sm:text-2xl">
              Student developer building <span className="whitespace-nowrap text-white">a macOS app</span>, websites, and{" "}
              <span className="whitespace-nowrap text-white">self-hosted tools.</span>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/projects/startle" className="button press">See Startle</Link>
              <Link to="/projects" className="button button-quiet press">All projects</Link>
            </div>
            <div className="flex flex-wrap items-center justify-center">
              {contactLinks.map(({ label, name, href }) => (
                <a
                  key={href}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={name}
                  className="press inline-flex min-h-11 min-w-11 items-center justify-center px-3 text-[0.9375rem] text-white/70 hover:text-white"
                >
                  {label}
                </a>
              ))}
              <SshCallout />
            </div>
          </div>
        }
      >
        <div className="flex w-full flex-col items-center">
          <HeroName prefersReducedMotion={prefersReducedMotion} holiday={holiday} />
        </div>
      </HeroSection>

      <WorkSection />
      <WritingSection />
      <AboutSection />
      <div id="newsletter" className="relative z-10 border-t border-white/15 py-16 md:py-24">
        <div className="shell"><NewsletterSignup source="home" /></div>
      </div>
    </>
  );
}
