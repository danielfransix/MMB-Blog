import type { Metadata } from "next";
import { BlockRenderer } from "@/components/blog/block-renderer";
import { blockExamples, sampleRelatedPosts } from "./block-examples";
import { blockFields } from "./block-fields";

export const metadata: Metadata = {
  title: "Post Block Components",
  description: "Examples of every post block and what you can edit in Strapi.",
  robots: { index: false },
};

export default function PostBlockComponentsPage() {
  return (
    <main className="page-content-wrapper py-12">
      <header className="max-w-2xl">
        <h1 className="page-title-large">Post Block Components</h1>
        <p className="mt-2 type-text-base-medium text-gray-600">See how each block looks in a post and what you can edit in Strapi.</p>
      </header>
      <nav aria-label="Post blocks" className="mt-8">
        <ul className="flex flex-wrap gap-2">
          {blockExamples.map(({ __component }) => (
            <li key={__component}>
              <a className="block rounded-[2px] bg-black px-3 py-2 type-text-sm-medium text-white transition-colors hover:bg-green-500 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2" href={`#${__component.slice(9)}`}>
                {blockFields[__component].title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-12 grid gap-16">
        {blockExamples.map((example) => {
          const { title, description, fields } = blockFields[example.__component];
          const id = example.__component.slice(9);
          return (
            <section aria-labelledby={`${id}-title`} className="grid scroll-mt-8 gap-6 border-t border-border pt-8" id={id} key={id}>
              <div>
                <h2 className="type-title-2xl" id={`${id}-title`}>{title}</h2>
                <p className="mt-1 type-text-base-medium text-gray-600">{description}</p>
              </div>
              <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
                <div className="min-w-0">
                  <BlockRenderer blocks={[example]} relatedPosts={sampleRelatedPosts} />
                </div>
                <div>
                  <h3 className="type-title-lg">Editable Fields</h3>
                  <dl className="mt-3 grid gap-3">
                    {fields.map((f) => (
                      <div key={f.name}>
                        <dt className="type-text-sm-semibold">{f.name}</dt>
                        <dd className="type-text-sm-medium text-gray-600">{f.description}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
