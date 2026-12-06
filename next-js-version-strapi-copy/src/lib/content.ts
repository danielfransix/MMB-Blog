import { draftMode } from "next/headers";
import { cache } from "react";
import { fetchAPI, getStrapiMedia } from "./strapi";
import { backdropFor } from "./backdrop";
import type { BlockBase, PostSummary } from "./content-types";

export type BlogPost = PostSummary & {
  publishedAt?: string | null;
  blocks?: BlockBase[];
};
export type Project = PostSummary & {
  publishedAt?: string | null;
  blocks?: BlockBase[];
};

// Deep populate: every dynamic-zone block with its media/relations, plus nested repeatables.
const all = { populate: "*" } as const;
const blockPopulate = {
  on: {
    "sections.rich-text": all,
    "sections.image": all,
    "sections.quote": all,
    "sections.callout": all,
    "sections.heading": all,
    "sections.summary": all,
    "sections.image-callout": all,
    "sections.video": all,
    "sections.table": { populate: { columns: true, rows: { populate: { cells: true } } } },
    "sections.comparison": { populate: { before: { populate: "*" }, after: { populate: "*" } } },
    "sections.media-carousel": { populate: { items: { populate: "*" } } },
    "sections.related-links": { populate: { blogPosts: { populate: ["cover", "category"] }, projects: { populate: ["cover"] }, items: { populate: "*" } } },
  },
};

// Projects have no category relation, so asking Strapi to populate one returns a 400.
const entryPopulate = (withCategory: boolean, extra: Record<string, unknown> = {}) => ({
  cover: true,
  ...(withCategory ? { category: true } : {}),
  blocks: blockPopulate,
  ...extra,
});

const summaryPopulate = (withCategory: boolean) => ({ cover: true, ...(withCategory ? { category: true } : {}) });

async function isDraft(draft?: boolean) {
  if (draft !== undefined) return draft;
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

function fixMedia<T>(value: T): T {
  if (Array.isArray(value)) return value.map(fixMedia) as T;
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) out[k] = fixMedia(v);
    if (typeof out.url === "string" && typeof out.mime === "string") {
      out.url = getStrapiMedia(out.url);
    }
    return out as T;
  }
  return value;
}

function mapCover<T>(value: T): T {
  if (Array.isArray(value)) return value.map(mapCover) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = mapCover(v);
    if ("cover" in out && !("thumbnail" in out)) out.thumbnail = out.cover;
    return out as T;
  }
  return value;
}

async function list<T>(path: string, params: Record<string, unknown> = {}, draft = false): Promise<T[]> {
  const json = await fetchAPI<{ data?: unknown[] }>(path, {
    ...(draft ? { status: "draft" } : {}),
    pagination: { pageSize: 100 },
    sort: ["publishedAt:desc", "slug:asc"],
    ...params,
  });
  const entries = mapCover(fixMedia((json?.data ?? []) as T[]));
  await Promise.all(
    entries.map(async (e) => {
      const t = (e as { thumbnail?: { url?: string; backdrop?: string | null } | null }).thumbnail;
      if (t?.url) t.backdrop = await backdropFor(t.url);
    }),
  );
  return entries;
}

export type AboutPage = { title: string; summary?: string | null; blocks: BlockBase[] };

export async function getAboutPage(): Promise<AboutPage | null> {
  const draft = await isDraft();
  const json = await fetchAPI<{ data?: AboutPage | null }>("/about-page", {
    ...(draft ? { status: "draft" } : {}),
    populate: { blocks: blockPopulate },
  });
  return json?.data ?? null;
}

export const getBlogPosts = async (): Promise<BlogPost[]> =>
  list<BlogPost>("/blog-posts", { populate: summaryPopulate(true), fields: ["title", "slug", "summary", "publishedAt"] });

export const getProjects = async (): Promise<Project[]> =>
  list<Project>("/projects", { populate: summaryPopulate(false), fields: ["title", "slug", "summary", "publishedAt"] });

async function one<T>(path: string, slug: string, populate: unknown, draft?: boolean): Promise<T | null> {
  const useDraft = await isDraft(draft);
  const [entry] = await list<T>(path, { filters: { slug: { $eq: slug } }, populate, pagination: { pageSize: 1 } }, useDraft);
  return entry ?? null;
}

export const getBlogPost = (slug: string, opts: { draft?: boolean } = {}) =>
  one<BlogPost>("/blog-posts", slug, entryPopulate(true), opts.draft);

export const getProject = (slug: string, opts: { draft?: boolean } = {}) =>
  one<Project>("/projects", slug, entryPopulate(false), opts.draft);

/** Exactly two related posts: related-links block manual picks first, then same-category, then any, in stable order. */
export const getRelatedPosts = cache(async (post: Pick<BlogPost, "slug" | "documentId" | "category" | "blocks">): Promise<PostSummary[]> => {
  const isSelf = (p: PostSummary) => p.slug === post.slug || (!!post.documentId && p.documentId === post.documentId);
  const result: PostSummary[] = [];
  const add = (items: PostSummary[]) => {
    for (const p of items) {
      if (result.length >= 2) return;
      if (p?.slug && !isSelf(p) && !result.some((r) => r.slug === p.slug)) result.push(p);
    }
  };
  for (const block of post.blocks ?? []) {
    const b = block as BlockBase & { mode?: string; blogPosts?: PostSummary[] };
    if (b.__component === "sections.related-links" && b.mode === "manual") add(b.blogPosts ?? []);
  }
  if (result.length < 2) {
    const all = await getBlogPosts();
    const key = post.category?.name;
    add(key ? all.filter((p) => p.category?.name === key) : []);
    add(all);
  }
  return result;
});
