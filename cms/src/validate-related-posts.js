const { errors } = require("@strapi/utils");

const relatedSection = "sections.related-links";
const fieldsByCollection = {
  "api::blog-post.blog-post": { allowed: "blogPosts", other: "projects", label: "blog posts" },
  "api::project.project": { allowed: "projects", other: "blogPosts", label: "projects" },
};

async function validateRelatedPosts(strapi, uid, documentId) {
  const { allowed, other, label } = fieldsByCollection[uid];
  const draft = await strapi.documents(uid).findOne({
    documentId,
    status: "draft",
    populate: {
      blocks: {
        on: {
          [relatedSection]: { populate: { [allowed]: true, [other]: true } },
        },
      },
    },
  });
  for (const [index, section] of (draft?.blocks ?? []).entries()) {
    if (section.__component !== relatedSection || section.mode !== "manual") continue;
    const prefix = `Section ${index + 1} (Related Posts)`;
    const related = section[allowed] ?? [];
    if (section[other]?.length) {
      throw new errors.ValidationError(`${prefix}: select only ${label} from this collection.`);
    }
    if (related.length > 2) {
      throw new errors.ValidationError(`${prefix}: select no more than two ${label}.`);
    }
    if (related.some((entry) => entry.documentId === documentId)) {
      throw new errors.ValidationError(`${prefix}: select other ${label}. This entry cannot link to itself.`);
    }
  }
}

module.exports = {
  register({ strapi }) {
    strapi.documents.use(async (context, next) => {
      const { uid, action, params } = context;
      if (!Object.hasOwn(fieldsByCollection, uid)) return next();

      if (action === "publish" && params.documentId) {
        return strapi.db.transaction(async () => {
          await validateRelatedPosts(strapi, uid, params.documentId);
          return next();
        });
      }

      const isWrite = action === "create" || action === "update";
      const sections = params?.data?.blocks;
      if (!isWrite || !Array.isArray(sections) || !sections.some((section) => section?.__component === relatedSection)) {
        return next();
      }

      // Relation edits use connect/disconnect patches, so validate the resulting selection before committing it.
      return strapi.db.transaction(async () => {
        const entry = await next();
        const documentId = entry?.documentId ?? params.documentId;
        if (documentId) await validateRelatedPosts(strapi, uid, documentId);
        return entry;
      });
    });
  },
};

