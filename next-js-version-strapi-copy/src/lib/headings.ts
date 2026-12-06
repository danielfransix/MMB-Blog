import { slugify } from "@/components/blog/heading-block";

export type ArticleHeading = { id: string; text: string };

type MaybeHeading = { __component?: string; text?: string | null; level?: string | null };

/** Table of contents entries: every sections.heading block whose level is h2 (the default). */
export function extractH2Headings(blocks: readonly MaybeHeading[] | null | undefined): ArticleHeading[] {
  const out: ArticleHeading[] = [];
  for (const block of blocks ?? []) {
    if (block?.__component !== "sections.heading") continue;
    if ((block.level ?? "h2") !== "h2") continue;
    const text = block.text?.trim();
    const id = text ? slugify(text) : "";
    if (id) out.push({ id, text: text as string });
  }
  return out;
}
