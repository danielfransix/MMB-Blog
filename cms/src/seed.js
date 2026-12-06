// Seeds DRAFT demo content (categories, blog posts, projects) with a placeholder thumbnail. Never publishes.
// Enabled with SEED_CONTENT=true. Safe to run repeatedly: entries are matched by slug / name.
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

// 8x8 light-grey PNG.
const PLACEHOLDER_PNG = "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAEklEQVR4nGP4//8/AzY8SgIAIvz/Af0ZPaYAAAAASUVORK5CYII=";

const categories = ["Design", "Engineering", "Process"];

const posts = [
  { title: "Welcome to the blog", slug: "welcome-to-the-blog", category: "Design", summary: "A placeholder post to check the layout." },
  { title: "Notes on building in public", slug: "notes-on-building-in-public", category: "Process", summary: "Another placeholder post for related-post checks." },
  { title: "Shipping a Strapi and Next.js stack", slug: "shipping-strapi-nextjs", category: "Engineering", summary: "Placeholder post about the stack." },
];

const projects = [
  { title: "Sample project one", slug: "sample-project-one", summary: "A placeholder project." },
  { title: "Sample project two", slug: "sample-project-two", summary: "Another placeholder project." },
];

const body = (title) => [
  { __component: "sections.heading", text: "Overview", level: "h2", size: "compact" },
  { __component: "sections.rich-text", body: `Placeholder content for "${title}". Replace it in the Content Manager.` },
];

async function uploadPlaceholder(strapi) {
  const filepath = path.join(os.tmpdir(), "placeholder-thumbnail.png");
  const buffer = Buffer.from(PLACEHOLDER_PNG, "base64");
  await fs.writeFile(filepath, buffer);
  const [file] = await strapi.plugin("upload").service("upload").upload({
    data: { fileInfo: { name: "Placeholder thumbnail", alternativeText: "Placeholder thumbnail" } },
    files: { filepath, originalFilename: "placeholder-thumbnail.png", mimetype: "image/png", size: buffer.length },
  });
  return file;
}

module.exports = async ({ strapi }) => {
  const categoryDocs = strapi.documents("api::blog-category.blog-category");
  const categoryIds = {};
  for (const name of categories) {
    const found = await categoryDocs.findFirst({ filters: { name } });
    const doc = found ?? (await categoryDocs.create({ data: { name } }));
    categoryIds[name] = doc.documentId;
  }

  let thumbnail = null;
  const getThumbnail = async () => (thumbnail ??= await uploadPlaceholder(strapi));

  const blogDocs = strapi.documents("api::blog-post.blog-post");
  for (const { category, ...post } of posts) {
    if (await blogDocs.findFirst({ filters: { slug: post.slug }, status: "draft" })) continue;
    const cover = await getThumbnail();
    await blogDocs.create({ data: { ...post, category: categoryIds[category], cover: cover.id, blocks: body(post.title) }, status: "draft" });
  }

  const projectDocs = strapi.documents("api::project.project");
  for (const project of projects) {
    if (await projectDocs.findFirst({ filters: { slug: project.slug }, status: "draft" })) continue;
    const cover = await getThumbnail();
    await projectDocs.create({ data: { ...project, cover: cover.id, blocks: body(project.title) }, status: "draft" });
  }
  strapi.log.info("Seeded draft demo content (nothing published).");
};
