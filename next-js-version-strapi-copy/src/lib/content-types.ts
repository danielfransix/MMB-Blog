// Shared contract between the Strapi blocks (cms/src/components/**) and the React block components.
// Owned by the orchestrator. Agents may NOT edit this file; request changes in your final report.

export type StrapiMedia = {
  id?: number;
  url: string;
  alternativeText?: string | null;
  caption?: string | null;
  name?: string;
  width?: number | null;
  height?: number | null;
  mime?: string | null;
  formats?: Record<string, { url: string; width: number; height: number }> | null;
  /** Opaque light backdrop for transparent images (set server-side, see lib/backdrop.ts). */
  backdrop?: string | null;
};

/** Every dynamic-zone entry arrives as { __component: "sections.quote", id, ...fields } with media populated. */
export type BlockBase = { id?: number; __component: string };

export type CategoryRef = { id?: number; name: string; slug: string };

export type PostSummary = {
  id?: number;
  documentId?: string;
  title: string;
  slug: string;
  summary?: string | null;
  thumbnail?: StrapiMedia | null;
  category?: CategoryRef | null;
};
