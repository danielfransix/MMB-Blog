import type { MetadataRoute } from "next";
import { getBlogPosts, getProjects } from "@/lib/content";

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.makemebeautiful.ink";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects] = await Promise.all([getBlogPosts(), getProjects()]);
  const page = (path: string) => ({ url: `${site}${path}` });
  return [
    ...["", "/blog", "/projects", "/about", "/contact"].map(page),
    ...posts.map((p) => ({ url: `${site}/blog/${p.slug}`, lastModified: p.publishedAt ?? undefined })),
    ...projects.map((p) => ({ url: `${site}/projects/${p.slug}`, lastModified: p.publishedAt ?? undefined })),
  ];
}
