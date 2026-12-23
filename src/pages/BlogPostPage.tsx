import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { usePrerenderedReturnTo } from "../lib/usePrerenderedReturnTo";
import {
  formatBlogDate,
  getBlogPostBySlug,
  getAllBlogPosts,
  type BlogPostFrontmatter,
} from "../lib/blog";
import RouteMeta from "../components/RouteMeta";
import { getBlogMetadata } from "../lib/routeMetadata";
import NewsletterSignup from "../components/NewsletterSignup";

const tagUse = new Map<string, number>();
for (const tag of getAllBlogPosts().flatMap((post) => post.meta.tags)) tagUse.set(tag, (tagUse.get(tag) ?? 0) + 1);

/* A shared rare tag says more than a shared "opinion". */
function getRelatedPosts(meta: BlogPostFrontmatter) {
  return getAllBlogPosts()
    .filter((post) => post.meta.slug !== meta.slug)
    .map((post) => ({
      post,
      score: post.meta.tags.filter((tag) => meta.tags.includes(tag)).reduce((sum, tag) => sum + 1 / (tagUse.get(tag) ?? 1), 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(({ post }) => post);
}

function PostNotFound() {
  return (
    <div className="page-shell">
      <RouteMeta
        title="Post Not Found"
        description="That blog post is not here anymore."
        path={window.location.pathname}
        noIndex
      />
      <h1 className="page-title">Post not found</h1>
      <p className="page-lead mt-5">That post is gone, or I changed its address and missed a link.</p>
      <Link to="/blog" className="button press mt-8">Back to Blog</Link>
    </div>
  );
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const blogReturnTo = usePrerenderedReturnTo("/blog");
  const post = slug ? getBlogPostBySlug(slug) : null;

  if (!post) {
    return <PostNotFound />;
  }

  const { meta, Content, wordCount } = post;

  const relatedPosts = getRelatedPosts(meta);
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="page-shell">
      <RouteMeta {...getBlogMetadata(meta)} />
      <article className="mx-auto max-w-[35rem]">
        <Link to={blogReturnTo} className="mb-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-white/70 transition-colors hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Blog
        </Link>

        <header className="mb-10 border-b border-white/15 pb-8">
          <h1 className="page-title article-title">{meta.title}</h1>
          <p className="page-lead mt-5">{meta.description}</p>
          <p className="meta mt-5">
            {formatBlogDate(meta.updated ?? meta.date)}, {readingTime} min read
            <span className="block">Filed under {meta.tags.join(", ")}</span>
          </p>
        </header>

        <div className="blog-prose">
          <Suspense fallback={<p role="status">Loading article…</p>}>
            <Content components={{
              a: ({ href, ...props }) => href?.startsWith("/blog/") || href?.startsWith("#")
                ? <Link to={href} state={{ blogReturnTo }} {...props} />
                : <a href={href} {...props} />,
            }} />
          </Suspense>
        </div>

        {relatedPosts.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title">Keep reading</h2>
            <ul className="mt-5 divide-y divide-white/15 border-y border-white/15">
              {relatedPosts.map((post) => (
                <li key={post.meta.slug}>
                  <Link to={`/blog/${post.meta.slug}`} state={{ blogReturnTo }} className="group block py-5">
                    <h3 className="item-title underline decoration-transparent underline-offset-[6px] transition-colors group-hover:decoration-white/50">{post.meta.title}</h3>
                    <p className="copy mt-1">{post.meta.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <NewsletterSignup source="article" className="mt-16" />
      </article>
    </div>
  );
}
