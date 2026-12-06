import { redirect } from "next/navigation";

export default async function PostRedirect({ params }: { params: Promise<{ slug: string }> }) {
  redirect(`/blog/${(await params).slug}`);
}
