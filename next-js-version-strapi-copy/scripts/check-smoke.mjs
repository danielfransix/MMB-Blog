// Smoke check: fetches key pages from a running server (SMOKE_URL, default http://localhost:3000).
const base = (process.env.SMOKE_URL || "http://localhost:3000").replace(/\/$/, "");
const paths = ["/", "/blog", "/projects"];
const failures = [];

for (const p of paths) {
  try {
    const res = await fetch(base + p, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
    if (res.status !== 200) failures.push(`${p} returned ${res.status}`);
    else if (!(await res.text()).includes("<html")) failures.push(`${p} did not return HTML`);
    else console.log(`ok ${p}`);
  } catch (e) {
    failures.push(`${p} unreachable at ${base} (${e.message}). Is the server running?`);
  }
}
if (failures.length) {
  console.error("Smoke check failed:\n- " + failures.join("\n- "));
  process.exit(1);
}
