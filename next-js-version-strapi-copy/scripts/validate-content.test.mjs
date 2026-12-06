import test from "node:test";
import assert from "node:assert/strict";
import { tableProblems } from "./validate-content.mjs";

const table = (columns, rows, caption = "Fees") => ({
  __component: "sections.table", caption,
  columns: Array.from({ length: columns }, () => ({ text: "c" })),
  rows: rows.map((n) => ({ cells: Array.from({ length: n }, () => ({ text: "x" })) })),
});

test("accepts rows with one cell per column", () => {
  assert.deepEqual(tableProblems([table(3, [3, 3])]), []);
});
test("reports short and long rows with counts", () => {
  const p = tableProblems([table(3, [3, 2, 4])]);
  assert.equal(p.length, 2);
  assert.match(p[0], /"Fees", row 2: expected 3 cells but found 2/);
  assert.match(p[1], /row 3: expected 3 cells but found 4/);
});
test("ignores other sections and missing input", () => {
  assert.deepEqual(tableProblems([{ __component: "sections.quote" }]), []);
  assert.deepEqual(tableProblems(undefined), []);
});
