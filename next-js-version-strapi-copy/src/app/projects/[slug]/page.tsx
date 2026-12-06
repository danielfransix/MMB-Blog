import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject } from "@/lib/content";
import { extractH2Headings } from "@/lib/headings";
import { BlockRenderer } from "@/components/blog/block-renderer";
import { ArticleLayout, SectionBreadcrumb } from "@/components/blog/article-layout";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug).catch(() => null);
  return project ? { title: project.title, description: project.summary ?? undefined } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug).catch(() => null);
  if (!project) notFound();
  return (
    <ArticleLayout
      breadcrumb={<SectionBreadcrumb section="Projects" href="/projects" category={project.category} />}
      title={project.title}
      summary={project.summary}
      cover={project.thumbnail}
      headings={extractH2Headings(project.blocks as never)}
    >
      <BlockRenderer blocks={project.blocks} relatedPosts={[]} />
    </ArticleLayout>
  );
}
