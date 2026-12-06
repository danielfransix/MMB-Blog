import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { EntryGrid } from "@/components/blog/article-layout";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const projects = await getProjects().catch(() => []);
  return <EntryGrid title="Projects" entries={projects} base="/projects" empty="No Projects Yet. Check Back Soon." />;
}
