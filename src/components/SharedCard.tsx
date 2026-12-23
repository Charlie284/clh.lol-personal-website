import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Project } from "../data/projects";

export default function SharedCard({ item, projectsReturnTo }: { item: Project; projectsReturnTo?: string }) {
  const external = !item.href.startsWith("/");
  const content = (
    <>
      <div className="min-w-0">
        <h2 className="item-title underline decoration-transparent underline-offset-[6px] transition-colors group-hover:decoration-white/50">
          {item.title}
          {external && <ArrowUpRight size={18} aria-hidden="true" className="ml-1.5 inline text-white/65" />}
        </h2>
        <p className="meta mt-1.5">{item.technologies.join(", ")}</p>
        <p className="meta">{item.category}, {item.status.toLowerCase()}</p>
      </div>
      <div className="min-w-0">
        <p className="copy">{item.desc}</p>
        <p className="mt-3 text-[0.9375rem] font-medium">{external ? "View on GitHub" : "Read case study"}</p>
      </div>
      {item.img && (
        <img
          src={item.img}
          alt=""
          width={320}
          height={200}
          loading="lazy"
          className="aspect-[16/10] w-full rounded-lg border border-white/15 bg-[#101114] object-cover object-top"
        />
      )}
    </>
  );
  const className = "group grid gap-4 py-7 sm:py-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)_13rem] md:gap-8";

  return external ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>
  ) : (
    <Link to={item.href} state={projectsReturnTo ? { projectsReturnTo } : undefined} className={className}>{content}</Link>
  );
}
