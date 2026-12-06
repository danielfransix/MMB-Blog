import { HomeSection } from "../components/home-section";
import HeroCarousel from "../components/HeroCarousel";
import { BlogPostCard } from "../components/blog/post-card";
import { EntryCard } from "../components/blog/article-layout";
import { getBlogPosts, getProjects } from "../lib/content";
import { getStrapiMedia } from "../lib/strapi";

export default async function Home() {
  const [posts, projects] = await Promise.all([
    getBlogPosts().catch(() => []),
    getProjects().catch(() => []),
  ]);

  const heroPosts = posts.slice(0, 3).map((post, i) => ({
    id: post.id ?? i,
    title: post.title,
    href: `/blog/${post.slug}`,
    imageSrc: getStrapiMedia(post.thumbnail?.url) || "/img/logo.jpg",
    backdrop: post.thumbnail?.backdrop ?? null,
  }));

  return (
    <div className="page-main-container">
      <section className="page-section-container">
        {heroPosts.length > 0 && <HeroCarousel posts={heroPosts} />}
      </section>

      <HomeSection title="Latest Posts" href="/blog" actionLabel="View All Posts">
        {posts.length > 0 ? (
          posts.slice(0, 6).map((post) => <BlogPostCard key={post.slug} post={post} />)
        ) : (
          <div className="col-span-full text-center py-10 text-gray-500">No Posts Available Yet.</div>
        )}
      </HomeSection>

      <HomeSection title="Projects" href="/projects" actionLabel="View All Projects">
        {projects.length > 0 ? (
          projects.slice(0, 6).map((project, i) => (
            <EntryCard key={project.slug} entry={project} base="/projects" index={i} />
          ))
        ) : (
          <div className="col-span-full text-center py-10 text-gray-500">No Projects Available Yet.</div>
        )}
      </HomeSection>
    </div>
  );
}
