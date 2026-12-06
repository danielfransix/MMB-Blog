import type { StrapiMedia } from "@/lib/content-types";

/** Raw `fields.media-item` component as delivered by Strapi. */
export type MediaItem = {
  id?: number;
  media?: StrapiMedia | null;
  poster?: StrapiMedia | null;
  alt?: string | null;
  label?: string | null;
};

const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337";

/** Resolves a Strapi upload URL. Identical on server and client (NEXT_PUBLIC_ is inlined at build). */
export function mediaSrc(url: string): string {
  return /^(https?:|\/\/|data:)/.test(url) ? url : `${base}${url}`;
}

export function isVideo(media?: StrapiMedia | null): boolean {
  return !!media?.mime?.startsWith("video/");
}

export function ratioOf(media?: StrapiMedia | null): number {
  return media?.width && media?.height ? media.width / media.height : 0;
}
