import { timingSafeEqual } from "node:crypto";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

const basePaths = { blog: "/blog", project: "/projects", work: "/projects" } as const;

function secretMatches(provided: string | null, expected: string | undefined) {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (!secretMatches(params.get("secret"), process.env.PREVIEW_SECRET)) {
    return new Response("Invalid preview secret", { status: 401 });
  }

  const kind = params.get("type") ?? params.get("kind") ?? "blog";
  const slug = params.get("slug");
  if (!(kind in basePaths) || !slug || !/^[a-z0-9-]+$/.test(slug)) {
    return new Response("Invalid preview request", { status: 400 });
  }

  (await draftMode()).enable();
  redirect(`${basePaths[kind as keyof typeof basePaths]}/${slug}`);
}
