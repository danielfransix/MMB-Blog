import type { Metadata } from "next";
import ContactForm from "../../components/ContactForm";
import { getAboutPage } from "@/lib/content";
import { extractH2Headings } from "@/lib/headings";
import { BlockRenderer } from "@/components/blog/block-renderer";
import { ArticleLayout } from "@/components/blog/article-layout";

export const metadata: Metadata = { title: "About" };

export default async function About() {
  const about = await getAboutPage().catch(() => null);

  if (!about) {
    return (
      <div className="page-main-container">
        <div className="content-container-wide py-20 text-center">
          <h2 className="type-title-2xl text-red-500 mb-4">Failed to pull content</h2>
          <p className="text-gray-600">We are unable to load the About page content at this moment. Please check your connection or try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ArticleLayout
        breadcrumb={null}
        title={about.title}
        summary={about.summary}
        headings={extractH2Headings(about.blocks as never)}
      >
        <BlockRenderer blocks={about.blocks} relatedPosts={[]} />
      </ArticleLayout>

      <section className="page-section-bg-gray">
        <div className="page-content-wrapper about-gutter">
          <div className="page-content-inner">
            <div className="content-container-wide">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
