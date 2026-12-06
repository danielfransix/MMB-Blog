// Checks that every table row has exactly one cell per column. Mirrors cms/src/validate-tables.js.
export function tableProblems(sections = []) {
  const problems = [];
  sections.forEach((section, sectionIndex) => {
    if (section?.__component !== "sections.table") return;
    const name = section.caption || `Table ${sectionIndex + 1}`;
    const columns = section.columns?.length ?? 0;
    (section.rows ?? []).forEach((row, rowIndex) => {
      const cells = row.cells?.length ?? 0;
      if (cells !== columns) {
        problems.push(`Table "${name}", row ${rowIndex + 1}: expected ${columns} cells but found ${cells}.`);
      }
    });
  });
  return problems;
}

import { pathToFileURL } from "node:url";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { readFileSync } = await import("node:fs");
  const file = process.argv[2];
  if (!file) { console.error("Usage: node scripts/validate-content.mjs <content.json>"); process.exit(2); }
  const data = JSON.parse(readFileSync(file, "utf8"));
  const posts = Array.isArray(data) ? data : data.data ?? [data];
  const problems = posts.flatMap((post) => tableProblems(post.sections ?? post.attributes?.sections));
  problems.forEach((p) => console.error(p));
  process.exit(problems.length ? 1 : 0);
}
