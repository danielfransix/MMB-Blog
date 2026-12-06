// Gives the Public role read-only access (find, findOne) to the content the Next.js site renders.
const READ_ONLY = [
  "api::blog-post.blog-post",
  "api::blog-category.blog-category",
  "api::project.project",
];

module.exports = async function setPublicPermissions(strapi) {
  const role = await strapi.db.query("plugin::users-permissions.role").findOne({ where: { type: "public" } });
  if (!role) return;
  const query = strapi.db.query("plugin::users-permissions.permission");
  for (const uid of READ_ONLY) {
    const model = strapi.contentType(uid);
    if (!model) continue;
    const actions = model.kind === "singleType" ? ["find"] : ["find", "findOne"];
    for (const action of actions) {
      const name = `${uid}.${action}`;
      const existing = await query.findOne({ where: { action: name, role: role.id } });
      if (!existing) await query.create({ data: { action: name, role: role.id } });
    }
  }
};
