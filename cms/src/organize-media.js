// Keeps the media library organized by where media is used: Blog/<post title>, Projects/<project title>.
const COLLECTIONS = {
  "api::blog-post.blog-post": "Blog",
  "api::project.project": "Projects",
};

const mediaItem = { populate: { media: true, poster: true } };
const populate = {
  cover: true,
  blocks: {
    on: {
      "sections.image": { populate: { image: true } },
      "sections.image-callout": { populate: { image: true } },
      "sections.video": { populate: { video: true, poster: true } },
      "sections.comparison": { populate: { before: mediaItem, after: mediaItem } },
      "sections.media-carousel": { populate: { items: mediaItem } },
    },
  },
};

function collectFileIds(value, ids = new Set()) {
  if (!value || typeof value !== "object") return ids;
  if (Array.isArray(value)) { value.forEach((item) => collectFileIds(item, ids)); return ids; }
  // An uploaded file carries a mime type and a url.
  if (typeof value.mime === "string" && typeof value.url === "string" && value.id) ids.add(value.id);
  else Object.values(value).forEach((item) => collectFileIds(item, ids));
  return ids;
}

async function ensureFolder(strapi, name, parent) {
  const query = strapi.db.query("plugin::upload.folder");
  const found = await query.findOne({ where: { name, parent: parent ? parent.id : null } });
  if (found) return found;
  return strapi.plugin("upload").service("folder").create({ name, parent: parent ? parent.id : null });
}

async function organizeEntry(strapi, uid, documentId) {
  const entry = await strapi.documents(uid).findOne({ documentId, status: "draft", populate: populate });
  if (!entry) return;
  const ids = [...collectFileIds(entry)];
  if (!ids.length) return;
  const root = await ensureFolder(strapi, COLLECTIONS[uid], null);
  const folder = await ensureFolder(strapi, entry.title, root);
  // Relations are only written by single-row updates, not updateMany.
  const files = strapi.db.query("plugin::upload.file");
  for (const id of ids) {
    await files.update({ where: { id }, data: { folder: folder.id, folderPath: folder.path } });
  }
}

module.exports = {
  register({ strapi }) {
    strapi.documents.use(async (context, next) => {
      const result = await next();
      if (COLLECTIONS[context.uid] && ["create", "update", "publish"].includes(context.action)) {
        const documentId = result?.documentId ?? context.params?.documentId;
        if (documentId) {
          organizeEntry(strapi, context.uid, documentId).catch((error) => strapi.log.warn(`Media organizing failed: ${error.message}`));
        }
      }
      return result;
    });
  },

  async organizeAll(strapi) {
    for (const uid of Object.keys(COLLECTIONS)) {
      const entries = await strapi.documents(uid).findMany({ status: "draft", fields: ["documentId"] });
      for (const entry of entries) await organizeEntry(strapi, uid, entry.documentId);
    }
  },
};
