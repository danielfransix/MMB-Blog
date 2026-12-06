// Rejects a save or publish when a table row does not have exactly one cell per column, and says exactly where.
const { errors } = require("@strapi/utils");

const COLLECTIONS = new Set(["api::blog-post.blog-post", "api::project.project"]);

function tableProblems(sections = []) {
  const problems = [];
  sections.forEach((section, sectionIndex) => {
    if (section?.__component !== "sections.table") return;
    const columns = section.columns?.length ?? 0;
    (section.rows ?? []).forEach((row, rowIndex) => {
      const cells = row.cells?.length ?? 0;
      if (cells !== columns) {
        const diff = cells > columns ? `${cells - columns} too many` : `${columns - cells} missing`;
        problems.push(`Section ${sectionIndex + 1} (Table), row ${rowIndex + 1}: has ${cells} cells but the table has ${columns} columns (${diff}). Each row needs exactly one cell per column.`);
      }
    });
  });
  return problems;
}

module.exports = {
  register({ strapi }) {
    strapi.documents.use(async (context, next) => {
      if (!COLLECTIONS.has(context.uid)) return next();

      let sections = context.params?.data?.blocks;
      if (context.action === "publish" && context.params?.documentId) {
        const draft = await strapi.documents(context.uid).findOne({
          documentId: context.params.documentId,
          status: "draft",
          populate: { sections: { on: { "sections.table": { populate: { columns: true, rows: { populate: { cells: true } } } } } } },
        });
        sections = draft?.blocks;
      }

      const problems = tableProblems(sections);
      if (problems.length) throw new errors.ValidationError(problems.join("\n"));
      return next();
    });
  },
};
module.exports.tableProblems = tableProblems;
