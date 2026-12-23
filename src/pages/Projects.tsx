import { useMemo, useRef, useState } from "react";
import { usePrerenderedSearchParams } from "../lib/usePrerenderedSearchParams";
import { AnimatePresence, motion } from "framer-motion";
import FilterSelect from "../components/FilterSelect";
import SharedCard from "../components/SharedCard";
import RouteMeta from "../components/RouteMeta";

import { projectsList } from "../data/projects";

const technologyOptions = Array.from(
  new Set(projectsList.flatMap((project) => project.technologies)),
).sort();
const categoryOptions = Array.from(
  new Set(projectsList.map((project) => project.category)),
).sort();
const statusOptions = Array.from(
  new Set(projectsList.map((project) => project.status)),
).sort();

const toOptions = (allLabel: string, values: string[]) =>
  [{ value: "All", label: allLabel }, ...values.map((value) => ({ value, label: value }))];

export default function Projects() {
  const [searchParams, setSearchParams, filtersReady] = usePrerenderedSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersRef = useRef<HTMLDivElement>(null);
  const filtersTriggerRef = useRef<HTMLButtonElement>(null);
  const technology = technologyOptions.find((value) => value === searchParams.get("technology")) ?? "All";
  const category = categoryOptions.find((value) => value === searchParams.get("category")) ?? "All";
  const status = statusOptions.find((value) => value === searchParams.get("status")) ?? "All";
  const returnSearch = searchParams.toString();
  const projectsReturnTo = `/projects${returnSearch ? `?${returnSearch}` : ""}`;

  function updateFilter(name: "technology" | "category" | "status", value: string) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value === "All") next.delete(name);
      else next.set(name, value);
      return next;
    }, { replace: true, preventScrollReset: true });
  }

  const filteredProjects = useMemo(
    () =>
      projectsList.filter(
        (project) =>
          (technology === "All" || project.technologies.includes(technology)) &&
          (category === "All" || project.category === category) &&
          (status === "All" || project.status === status),
      ),
    [category, status, technology],
  );

  const hasActiveFilters =
    technology !== "All" || category !== "All" || status !== "All";

  const resetFilters = () => {
    const firstFilter = filtersRef.current?.querySelector("select");
    const target = firstFilter?.getClientRects().length ? firstFilter : filtersTriggerRef.current;
    target?.focus({ preventScroll: true });
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const name of ["technology", "category", "status"]) next.delete(name);
      return next;
    }, { replace: true, preventScrollReset: true });
  };

  return (
    <div className="page-shell">
      <RouteMeta path="/projects" />
      <header className="page-intro">
        <h1 className="page-title">
          Things I&rsquo;ve <em className="font-medium text-white/65">built.</em>
        </h1>
        <p className="page-lead mt-5">
          Apps, web tools, this site, and an old PC that became a server.
        </p>
      </header>

      <section aria-labelledby="project-filters-heading" className="border-y border-white/15 py-3 lg:flex lg:items-center lg:justify-between lg:gap-8">
        <h2 id="project-filters-heading" className="sr-only">Find a project</h2>
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-5 lg:justify-start">
          <p aria-live="polite" className="meta">Showing {filteredProjects.length} of {projectsList.length}</p>
          <div className="flex items-center gap-5 text-[0.9375rem]">
            <button
              type="button"
              ref={filtersTriggerRef}
              disabled={!filtersReady}
              aria-expanded={filtersOpen}
              aria-controls="project-filter-fields"
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="text-link inline-flex min-h-11 items-center gap-2 sm:hidden"
            >
              {filtersOpen ? "Hide filters" : "Filter projects"}
              {hasActiveFilters && <span aria-label="active filters">({[technology, category, status].filter((value) => value !== "All").length})</span>}
            </button>
            {hasActiveFilters && <button type="button" onClick={resetFilters} className="text-link min-h-11">Clear filters</button>}
          </div>
        </div>
        <div ref={filtersRef} id="project-filter-fields" className={`${filtersOpen ? "grid" : "hidden"} mt-2 gap-3 pb-2 sm:mt-0 sm:grid sm:grid-cols-3 sm:pb-0 lg:w-[38rem]`}>
          <FilterSelect id="technology-filter" label="Technology" value={technology} disabled={!filtersReady} options={toOptions("All technologies", technologyOptions)} onChange={(value) => updateFilter("technology", value)} />
          <FilterSelect id="category-filter" label="Category" value={category} disabled={!filtersReady} options={toOptions("All categories", categoryOptions)} onChange={(value) => updateFilter("category", value)} />
          <FilterSelect id="status-filter" label="Status" value={status} disabled={!filtersReady} options={toOptions("All statuses", statusOptions)} onChange={(value) => updateFilter("status", value)} />
        </div>
      </section>

      {filteredProjects.length > 0 ? (
        <motion.div
          layout
          className="divide-y divide-white/15"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredProjects.map((proj) => (
              <motion.div
                layout
                key={proj.href}
                className="relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <SharedCard item={proj} projectsReturnTo={projectsReturnTo} />
                {proj.title === "Username Generator" && (
                  <button type="button" data-egg="dice" aria-label="Roll a username for me" className="absolute right-0 top-5 min-h-11 min-w-11 text-4xl leading-none text-white/65 transition-colors hover:text-white sm:top-6">⚄</button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="border-b border-white/15 py-16">
          <h2 className="section-title">
            No matches
          </h2>
          <p className="copy mt-4">
            Those filters do not leave any projects. Clear one and try again.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="button button-quiet press mt-6"
          >
            Show every project
          </button>
        </div>
      )}
    </div>
  );
}
