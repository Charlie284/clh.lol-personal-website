import { ArrowUpRight } from "lucide-react";
import CaseStudy, { CaseStudySection } from "../../components/CaseStudy";

const outcomes = [
  "Split each route into its own chunk and kept the blog in local MDX files.",
  "Built the hero, navigation, cards, and page transitions instead of using a template.",
  "Made the layout work from small phone screens up to wide desktops.",
];

const projectFacts = [
  ["Role", "Design and code"],
  ["Status", "Ongoing personal project"],
  ["Content", "Local, version-controlled MDX"],
  ["Built with", "React, TypeScript, Vite, Tailwind CSS, Framer Motion, MDX"],
];

const artifact = (
  <>
    <img
      src="/website-screenshot.webp"
      alt="Current homepage with the Hi, I'm Charlie hero"
      width={1440}
      height={1000}
      loading="eager"
      data-egg="screenshot"
      className="h-auto w-full rounded-xl border border-white/15"
    />
    <div className="mt-6">
      <a href="https://github.com/Charlie284/clh.lol-personal-website" target="_blank" rel="noopener noreferrer" className="button press">
        Source code <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </div>
  </>
);

export default function ThisWebsite() {
  return (
    <CaseStudy
      path="/projects/thiswebsite"
      title="This Website"
      lead="My portfolio, blog, and place to try ideas that would be unnecessary anywhere else."
      facts={projectFacts}
      artifact={artifact}
    >
      <CaseStudySection title="Why I built it">
        <p>
          I needed one place for my projects and notes. A plain profile page
          would have worked, but I wanted the site itself to be one of the projects.
        </p>
        <p>
          This is the latest of several versions. Each rebuild has been an excuse
          to learn something, remove old mistakes, and probably add too much motion.
        </p>
      </CaseStudySection>

      <CaseStudySection title="How it works">
        <p>
          Vite builds the React app. React Router splits the main pages into
          separate chunks, and the blog posts are MDX files stored with the code.
        </p>
        <p>
          Shared components handle navigation, metadata, reduced-motion settings,
          and keyboard controls. The command palette is there because I use it.
        </p>
      </CaseStudySection>

      <CaseStudySection title="What it does">
        <ul className="divide-y divide-white/15 border-y border-white/15">
          {outcomes.map((outcome) => <li key={outcome} className="py-5"><p className="copy">{outcome}</p></li>)}
        </ul>
      </CaseStudySection>
    </CaseStudy>
  );
}
