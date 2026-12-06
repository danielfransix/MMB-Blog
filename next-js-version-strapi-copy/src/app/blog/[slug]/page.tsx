import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPost, getRelatedPosts } from "@/lib/content";
import { extractH2Headings } from "@/lib/headings";
import { BlockRenderer } from "@/components/blog/block-renderer";
import { ArticleLayout, SectionBreadcrumb } from "@/components/blog/article-layout";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlogPost((await params).slug).catch(() => null);
  return post ? { title: post.title, description: post.summary ?? undefined } : {};
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogPost(slug).catch(() => null);
  if (!post) notFound();
  const related = await getRelatedPosts(post).catch(() => []);
  return (
    <ArticleLayout
      breadcrumb={<SectionBreadcrumb section="Blog" href="/blog" category={post.category} />}
      title={post.title}
      summary={post.summary}
      cover={post.thumbnail}
      headings={extractH2Headings(post.blocks as never)}
    >
      <BlockRenderer blocks={post.blocks} relatedPosts={related} />
    </ArticleLayout>
  );
}
