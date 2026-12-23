import { useRef } from "react";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { formatBlogDate, getAllBlogPosts, parseBlogDate } from "../lib/blog";
import { usePrerenderedSearchParams } from "../lib/usePrerenderedSearchParams";
import FilterSelect from "../components/FilterSelect";
import NewsletterSignup from "../components/NewsletterSignup";
import RouteMeta from "../components/RouteMeta";

const posts = getAllBlogPosts();
const tagCounts = new Map<string, number>();
for (const tag of posts.flatMap((post) => post.meta.tags)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
// Common tags first; search already covers the ones used once.
const tagOptions = [
  { value: "All", label: "All tags" },
  ...[...tagCounts]
    .sort(([a, aCount], [b, bCount]) => bCount - aCount || a.localeCompare(b))
    .map(([tag, count]) => ({ value: tag, label: `${tag} (${count})` })),
];
const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

export default function BlogPage() {
  const featuredPost = posts.find((post) => post.meta.slug === "why-i-used-rust-to-calculate-pi");
  const [searchParams, setSearchParams, filtersReady] = usePrerenderedSearchParams();
  const searchQuery = searchParams.get("q") ?? "";

  const tag = searchParams.get("tag") ?? "All";
  const selectedTag = tagCounts.has(tag) ? tag : "All";
  const sortOrder = searchParams.get("sort") === "oldest" ? "oldest" : "newest";
  const searchRef = useRef<HTMLInputElement>(null);
  const hasFilters = Boolean(searchQuery || selectedTag !== "All" || sortOrder !== "newest");
  const returnSearch = searchParams.toString();
  const articleState = { blogReturnTo: `/blog${returnSearch ? `?${returnSearch}` : ""}` };

  function clearFilters() {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const name of ["q", "tag", "sort"]) next.delete(name);
      return next;
    }, { replace: true, preventScrollReset: true });
    searchRef.current?.focus({ preventScroll: true });
  }

  function updateFilter(name: "q" | "tag" | "sort", value: string) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (!value || (name === "tag" && value === "All") || (name === "sort" && value === "newest")) next.delete(name);
      else next.set(name, value);
      return next;
    }, { replace: true, preventScrollReset: true });
  }

  let visiblePosts = posts.filter((post) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        post.meta.title.toLowerCase().includes(q) ||
        post.meta.description.toLowerCase().includes(q) ||
        post.meta.tags.some((t) => t.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (selectedTag !== "All") {
      if (!post.meta.tags.includes(selectedTag)) return false;
    }

    return true;
  });

  visiblePosts = visiblePosts.slice().sort((a, b) => {
    const aTime = parseBlogDate(a.meta.date).getTime();
    const bTime = parseBlogDate(b.meta.date).getTime();
    return sortOrder === "newest" ? bTime - aTime : aTime - bTime;
  });

  return (
    <div className="page-shell">
      <RouteMeta path="/blog" />
      <header className="page-intro grid gap-6 md:grid-cols-2 md:items-end md:gap-10">
        <h1 className="page-title">Blog</h1>
        {featuredPost && (
          <Link to={`/blog/${featuredPost.meta.slug}`} state={articleState} className="group block">
            <p className="meta">One from the archive</p>
            <h2 className="item-title mt-1 underline decoration-white/35 underline-offset-[6px] transition-colors group-hover:decoration-white">{featuredPost.meta.title}</h2>
            <p className="copy mt-2 hidden sm:block">{featuredPost.meta.description}</p>
          </Link>
        )}
      </header>

      <div className="grid gap-3 border-y border-white/15 py-3 sm:grid-cols-[minmax(0,1fr)_11rem_13rem]">
        <div className="relative">
          <label htmlFor="blog-search" className="sr-only">Search blog posts</label>
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/65" />
          <input
            ref={searchRef}
            id="blog-search"
            type="text"
            disabled={!filtersReady}
            placeholder="Search posts"
            value={searchQuery}
            onChange={(event) => updateFilter("q", event.target.value)}
            className="min-h-11 w-full rounded-lg border border-white/20 bg-[#070707] pl-10 pr-3 text-base text-white transition-colors placeholder:text-white/60 hover:border-white/40"
          />
        </div>
        <FilterSelect id="blog-sort" label="Sort order" value={sortOrder} disabled={!filtersReady} options={sortOptions} onChange={(value) => updateFilter("sort", value)} />
        <FilterSelect id="blog-tag" label="Tag" value={selectedTag} disabled={!filtersReady} options={tagOptions} onChange={(value) => updateFilter("tag", value)} />
      </div>

      <div className="flex min-h-11 items-center justify-between gap-4 pt-2">
        <p role="status" aria-atomic="true" className="meta">
          {visiblePosts.length} {visiblePosts.length === 1 ? "post" : "posts"}{hasFilters ? (visiblePosts.length === 1 ? " matches your filters" : " match your filters") : " in the archive"}
        </p>
        {hasFilters && <button type="button" onClick={clearFilters} className="text-link min-h-11 shrink-0 text-[0.9375rem]">Clear filters</button>}
      </div>

      {visiblePosts.length === 0 ? (
        <div className="py-14">
          <p className="section-title">I could not find a post matching that.</p>
          <p className="copy mt-3">Try a different search or clear the filters above.</p>
        </div>
      ) : (
        <ul className="divide-y divide-white/15 border-b border-white/15">
          {visiblePosts.map(({ meta }) => (
            <li key={meta.slug}>
              <Link to={`/blog/${meta.slug}`} state={articleState} className="group grid gap-x-10 gap-y-2 py-6 sm:py-7 md:grid-cols-[13rem_minmax(0,1fr)]">
                <div className="meta md:pt-1.5">
                  <p>{formatBlogDate(meta.date)}</p>
                  <p className="hidden md:block">{meta.tags.slice(0, 2).join(", ")}</p>
                </div>
                <div>
                  <h2 className="item-title underline decoration-transparent underline-offset-[6px] transition-colors group-hover:decoration-white/50">{meta.title}</h2>
                  <p className="copy mt-2 !max-w-[42rem]">{meta.description}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <NewsletterSignup source="blog" className="mt-16 md:mt-24" />
    </div>
  );
}
