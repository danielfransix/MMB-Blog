import qs from "qs";

export function getStrapiURL(path = "") {
  return `${
    process.env.STRAPI_URL || process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337"
  }${path}`;
}

export interface ArticleMedia {
  url?: string | null;
  alternativeText?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface RichTextNode {
  type?: string;
  text?: string;
  children?: RichTextNode[];
}

export interface StrapiBlock {
  __component: string;
  body?: RichTextNode[];
  [key: string]: unknown;
}

export interface StrapiArticle {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  category?: string | null;
  featured?: boolean | null;
  publishedAt: string;
  content?: unknown;
  coverImage?: ArticleMedia | null;
  author?: { name?: string | null } | null;
  blocks?: StrapiBlock[] | null;
}

export interface StrapiListResponse<T> {
  data?: T[];
}

export async function fetchAPI<T = unknown>(
  path: string,
  urlParamsObject: Record<string, unknown> = {},
  options: RequestInit = {}
): Promise<T | null> {
  try {
    // Merge default options with user options
    const defaultHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
    };

    const mergedOptions: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...((options.headers as Record<string, string> | undefined) || {}),
      },
    };
    
    // Explicitly copy body if present in options, because spreading ...options usually works but let's be safe
    if (options.body) {
      mergedOptions.body = options.body;
    }
    
    const queryString = qs.stringify(urlParamsObject);
    const requestUrl = `${getStrapiURL(
      `/api${path}${queryString ? `?${queryString}` : ""}`
    )}`;

    const isDraft = urlParamsObject.status === "draft";
    const response = await fetch(requestUrl, {
      ...mergedOptions,
      ...(isDraft ? { cache: "no-store" as const } : { next: { revalidate: 60 } }),
    });

    if (!response.ok) {
      // A missing single type (404) is normal until an editor creates it; callers fall back.
      if (response.status === 404) return null;
      console.error(`[Strapi] Error ${response.status}: ${response.statusText}`);
      return null;
    }

    const data = (await response.json()) as T;
    return data;
  } catch (error) {
    console.error(error);
    // Return null to allow fallback UI to handle the error gracefully
    return null;
  }
}

export function getStrapiMedia(url: string | null | undefined) {
  if (url == null) {
    return null;
  }
  if (url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("http") || url.startsWith("//")) {
    return url;
  }
  // Media must use the PUBLIC CMS URL (browsers and the image optimizer fetch it); STRAPI_URL may be an internal address.
  const publicBase = process.env.NEXT_PUBLIC_STRAPI_API_URL || getStrapiURL();
  return `${publicBase}${url}`;
}
