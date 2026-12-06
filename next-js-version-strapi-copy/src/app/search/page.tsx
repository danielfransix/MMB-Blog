import type { Metadata } from "next";
import { getSearchIndex } from "@/lib/content";
import { BlogPostCard } from "@/components/blog/post-card";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? (await getSearchIndex()).filter((r) => terms.every((t) => r.haystack.includes(t)))
    : [];

  return (
    <div className="search-page-container">
      <div className="search-page-content">
        <div className="search-page-header">
          <h1 className="search-page-title">Search</h1>
          <form action="/search" method="get" role="search" className="search-page-input-container">
            <input type="search" name="q" defaultValue={q} placeholder="Search posts and projects" aria-label="Search" className="search-page-input" autoComplete="off" />
            <button type="submit" className="search-page-input-icon" aria-label="Search">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-gray-400">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
          </form>
        </div>

        {q ? (
          <div className="search-page-results-header">
            <h2 className="search-page-results-count">
              {results.length ? `${results.length} result${results.length === 1 ? "" : "s"} for “${q}”` : `No results for “${q}”`}
            </h2>
            {results.length === 0 ? <p className="search-page-no-results-text">Try different keywords or check your spelling.</p> : null}
          </div>
        ) : (
          <p className="search-page-no-results-text">Type a word or phrase to search every post and project.</p>
        )}

        {results.length ? (
          <div className="search-page-results-grid">
            {results.map((r) => (
              <BlogPostCard key={`${r.kind}-${r.entry.slug}`} post={r.entry} base={r.kind === "blog" ? "/blog" : "/projects"} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
