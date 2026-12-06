# Visual Style Guide

Living guide. "Approved" entries are what the code does today (`src/app/globals.css`, `src/components/blog/*.module.css`). Change code and this file together. "Open experiments" are not decided; do not treat them as rules.

## Approved defaults

### Typography
- Headings use `--font-title` (Cal Sans) at 150% line height globally; blog headings override to 1.25-1.3 so wrapped titles stay tight.
- Body uses `--font-sans`; code uses `--font-mono`.
- Post body (`.prose`): 1.0625rem / 1.75. Reason: long-form reading wants slightly above 16px and generous leading.
- In-post headings: compact `clamp(1.5rem, 1.2rem + 1vw, 1.875rem)`, small `clamp(1.125rem, 1rem + 0.5vw, 1.375rem)`. Fluid so no breakpoint is needed.
- Quote sizes run xs to 4xl; 3xl and 4xl are fluid. Editors choose size and weight per entry.
- Card category label: 0.75rem, 600, uppercase, 0.04em tracking.

### Color roles
- Neutral tokens from shadcn-style variables: `--background`, `--foreground`, `--muted` (panels), `--muted-foreground` (secondary text), `--border`, `--primary` (dark panels), `--ring` (focus).
- One accent, `--hover-green` (#22c55e): link hover, focus, callout edge, active pagination. Reason: a single accent keeps the page calm and makes interactive things obvious.
- Black buttons turn green on hover with black text (not white) for contrast.
- Dark mode tokens exist (`.dark`) but the site ships light only.

### Gutters and widths
- Page wrapper `max-w-[1296px]`, `px-12`; section vertical padding `py-20`.
- Article column `max-w-4xl`, `px-6`, `py-12`.
- Mobile nav and article contents use `--page-gutter` (default 1rem) plus `env(safe-area-inset-bottom)`.

### Spacing
- Prose rhythm: `1em` between siblings, `1.5em` above h2-h4.
- Block gaps: 0.5-0.75rem inside blocks, 1.25-1.5rem between cards.
- Panel padding is fluid: `clamp(1rem, 3vw, 1.5rem)` for summary, `clamp(1.125rem, 3vw, 1.75rem)` callout, `clamp(1.25rem, 4vw, 2.25rem)` image callout.

### Radius
- Panels, cards and card images: 1rem. Reason: soft containers around content.
- Buttons and pagination: 2px. Reason: the existing sharp-edged control look.
- Code and pills: `--radius-sm`, 999px for playback controls.
- Quote and callout have no radius; they are defined by a 3px left rule.

### Imagery
- Cards use a 3:2 frame, `object-fit: cover`, `object-position: top`.
- Post hero images are 3:2 with a 2px radius.
- Image callout fades its image into the dark panel with a mask (to right on desktop, to bottom under 640px).
- Alt text comes from the block field, falling back to the media library.

### Hover and focus
- Hover effects only under `(hover: hover) and (pointer: fine)`. Reason: avoids sticky hover on touch.
- Link and card-title hover: color to `--hover-green`. Card media gets an 18% black overlay and a 1.03 scale.
- Focus: 2px outline, `--ring` on cards (4px offset) or `--hover-green` on nav and playback controls. Focus-visible mirrors hover color so keyboard users get the same cue.
- Touch targets: 44px minimum for playback and slider handle, 3rem for mobile nav links.

### Motion
- Color 160-200ms ease; card image 400ms ease; handle and button transforms 150ms.
- Nav indicator uses `cubic-bezier(0.23, 1, 0.32, 1)` at 200ms.
- Every transition is disabled or reduced under `prefers-reduced-motion`.

### Responsive
- Breakpoints in use: 640px (related grid, image callout stack), 960px landscape (article contents rail), Tailwind `md`/`lg`/`xl` for post grids (1, 2, 3, 4 columns).
- Prefer fluid `clamp()` over extra breakpoints.
- Tables scroll horizontally in a viewport; pinned columns stay put.

## Open experiments
- Dark mode: tokens defined, no toggle and no review of blocks in dark.
- Card image `object-position: top` suits screenshots; may crop photos badly.
- Radius split (1rem panels vs 2px buttons) may be unified.
- Related posts show exactly two cards; a third is untested.
- Autoplay video: supported by the field, not recommended; no decision on a default for posts.
