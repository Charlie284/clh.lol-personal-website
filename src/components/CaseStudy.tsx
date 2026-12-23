import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { usePrerenderedReturnTo } from "../lib/usePrerenderedReturnTo";
import type { staticPageMetadata } from "../lib/routeMetadata";
import RouteMeta from "./RouteMeta";

type CaseStudyProps = {
  path: keyof typeof staticPageMetadata;
  title: string;
  /** Names the easter egg behind the title. */
  titleEgg?: string;
  /** Sits on the title line. */
  icon?: ReactNode;
  lead: string;
  facts: string[][];
  /** Full-width material between the introduction and the body. */
  artifact?: ReactNode;
  /** Sits above the facts, beside the body. */
  aside?: ReactNode;
  children: ReactNode;
};

export default function CaseStudy({ path, title, titleEgg, icon, lead, facts, artifact, aside, children }: CaseStudyProps) {
  const projectsReturnTo = usePrerenderedReturnTo("/projects");

  return (
    <div className="page-shell">
      <RouteMeta path={path} />
      <Link to={projectsReturnTo} className="mb-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-white/70 transition-colors hover:text-white">
        <ArrowLeft size={16} aria-hidden="true" /> All projects
      </Link>
      <header className="page-intro">
        <div className="flex items-center gap-4">
          <h1 className="page-title" data-egg={titleEgg}>{title}</h1>
          {icon}
        </div>
        <p className="page-lead mt-5">{lead}</p>
      </header>

      {artifact}

      <div className={`grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-20 ${artifact ? "mt-16 sm:mt-20" : ""}`}>
        <aside className="space-y-10 lg:order-2" aria-label="Project facts">
          {aside}
          <dl className="divide-y divide-white/15 border-y border-white/15 text-[0.9375rem] leading-relaxed">
            {facts.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 py-3">
                <dt className="text-white/65">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </aside>
        <div className="space-y-14 sm:space-y-16">{children}</div>
      </div>
    </div>
  );
}

export function CaseStudySection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section>
      <h2 id={id} className="section-title">{title}</h2>
      <div className="mt-5 space-y-5 [&>p]:copy">{children}</div>
    </section>
  );
}

export function RuledList({ items }: { items: { title: string; body: string }[] }) {
  return (
    <div className="divide-y divide-white/15 border-y border-white/15">
      {items.map((item) => (
        <article key={item.title} className="py-6 sm:py-7">
          <h3 className="item-title">{item.title}</h3>
          <p className="copy mt-2">{item.body}</p>
        </article>
      ))}
    </div>
  );
}
