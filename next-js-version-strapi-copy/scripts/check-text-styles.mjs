// Fails when text is styled outside the named type scale (src/app/typography.css).
// Allowed: typography.css, the final "Buttons" block of globals.css, and CSS lines tagged
// /* fluid */ (clamp-based sizes) or /* mono, em-relative */.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "src");
const problems = [];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) yield* walk(file);
    else if (/\.(tsx?|css)$/.test(name)) yield file;
  }
}

const rawTextUtility = /(?:^|[\s"'`:])(text-(?:xs|sm|base|lg|xl|[2-9]xl|\[[\d.]+(?:px|rem)\])|font-(?:thin|light|normal|medium|semibold|bold|extrabold|black)|leading-[\w[\]./-]+|tracking-[\w[\]./-]+)(?=[\s"'`]|$)/g;
const inlineStyle = /\b(fontSize|fontWeight|lineHeight|letterSpacing)\s*:/g;
const cssTextProp = /(?:^|[;{\s])(font-size|font-weight|line-height|letter-spacing)\s*:/;
const allowed = /\/\*\s*(fluid|mono, em-relative)\s*\*\//;

for (const file of walk(root)) {
  const rel = path.relative(root, file).replaceAll("\\", "/");
  if (rel === "app/typography.css") continue;
  let source = readFileSync(file, "utf8");
  if (rel === "app/globals.css") {
    const at = source.search(/\/\* -+ Buttons:/);
    if (at >= 0) source = source.slice(0, at);
  }
  const lineOf = (index) => source.slice(0, index).split("\n").length;

  if (file.endsWith(".css")) {
    source.split("\n").forEach((line, i) => {
      if (cssTextProp.test(line) && !allowed.test(line)) problems.push(`${rel}:${i + 1} sets raw ${line.trim().slice(0, 80)}; use @apply type-*`);
    });
    continue;
  }
  for (const m of source.matchAll(rawTextUtility)) problems.push(`${rel}:${lineOf(m.index)} raw "${m[1]}"; use a type-* utility`);
  for (const m of source.matchAll(inlineStyle)) problems.push(`${rel}:${lineOf(m.index)} inline ${m[1]}; use a type-* utility`);
}

if (problems.length) {
  console.error(`Text style check failed (${problems.length}):\n${problems.map((p) => `- ${p}`).join("\n")}`);
  process.exit(1);
}
console.log("Text style check passed: all text uses the named type scale.");
