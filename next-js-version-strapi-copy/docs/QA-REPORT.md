# QA report: whole-repo pressure test

Scope: `next-js-version-strapi-copy` (web) and `cms` (Strapi). The legacy `next-js-version` and `vanilla-js-version`
folders are untouched archives and were not tested.

Method: lint, typecheck, text-style check, production build, `npm audit`, dead-code and unused-CSS scan, live smoke
test of every route against the online Strapi, plus review against the Vercel React best-practices rules,
performance-aware-coding (cost of repeated work, data movement) and the Emil Kowalski motion checklist.
(`review-animations` can only be run by the user, so its checklist was applied by hand.)

## Findings and fixes

| # | Severity | Finding | Fix |
|---|----------|---------|-----|
| 1 | High | **Search returned nothing.** It queried a legacy `/articles` content type that does not exist, and linked to `/posts/...`. | Rewritten as a server page over blog posts and projects. It searches title, summary and the text of every block. Zero client JS (was a 246-line client component). |
| 2 | High | **Footer and contact page linked all four social icons to google.com** unless Strapi had values. The contact page also read the Strapi 4 shape (`data.attributes`) so CMS values were never used. | One `getSocialLinks()` (Strapi 5 shape, http(s) only). Icons render only for filled profiles; no footer if none are set. **Action: fill Social Link in Strapi.** |
| 3 | High | **Next.js 15.4.5 had a critical advisory** plus high advisories in `nanoid`, `qs`, `source-map-js`. | Next/eslint-config-next 15.5.29, `npm audit fix`. |
| 4 | Medium | `sharp` (used for thumbnail backdrops) had libvips advisories. | Upgraded to 0.35.6; build, backdrops and image optimizer verified. |
| 5 | Medium | ~3,000 lines of dead code: legacy home, cards, comments, newsletter, author, pagination, a static post list, a 2-file search test, 149 unused CSS rules. | Deleted. `globals.css` 1,088 -> ~540 lines. |
| 6 | Medium | Security headers missing; `X-Powered-By` exposed. | `nosniff`, frame, referrer, permissions, HSTS headers; powered-by removed. |
| 7 | Medium | No `robots.txt`, `sitemap.xml`, `metadataBase`, per-page titles; Contact had no title. | Added robots, sitemap (blog + projects), title template, Contact metadata. |
| 8 | Medium | No error boundary. A render failure showed the framework default. | `app/error.tsx` with a retry button. |
| 9 | Low | Contact rate-limit map grew without bound. | Expired addresses are pruned. |
| 10 | Low | Motion: `transition-all` on the shared Button; card image zoom 400ms ease; search overlay appeared and vanished instantly; no baseline easing on links, buttons, inputs. | Named transition properties, 250ms ease-out zoom, search overlay fades/slides in and out, baseline 200ms ease-out for hover/focus/disabled changes (reduced-motion respected). |
| 11 | Low | Placeholder `hello@example.com`, Google links and unused keys in `config/links.ts`. | Removed; only navigation remains. |

## Verified after the fixes

Typecheck, ESLint and text-style check clean; production build clean. Local smoke test: `/`, `/blog`, `/projects`,
`/about`, `/contact`, `/search` (hit, miss, empty), `/robots.txt`, `/sitemap.xml` return 200; unknown slug 404;
legacy `/posts/*` redirects; contact validation, honeypot and bad preview secret behave; security headers present.

## Second pass (everything that was left)

- Removed six unused packages (`@babel/runtime`, `@iconify/react`, `@radix-ui/react-navigation-menu`,
  `@tailwindcss/typography`, `@locator/*`) and forced the PostCSS copy bundled inside Next to a patched version.
  `npm audit --omit=dev` for the web app is now **0 vulnerabilities**; typecheck, lint and production build pass.

## Known and deliberately not changed

- **Strapi (`cms`)**: advisories in transitive dependencies of Strapi 5.33.4. They are only reachable through the
  admin or build tooling, not the public site. Bumping them means moving Strapi itself, which can change the content
  schema and admin; do that as a planned upgrade with a database backup (the nightly backup already exists), not as a
  drive-by fix. Re-run `npm audit` in `cms` after each Strapi release.
- The contact rate limit is in-memory (per process, reset on deploy). Fine for one server; move to Redis if the site
  is ever scaled out.
- Production Strapi has no Social Link entry, so the footer is hidden until one is saved.
