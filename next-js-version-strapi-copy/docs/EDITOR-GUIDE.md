# Editor Guide

For people writing in the Strapi admin. A live example of every block is at `/post-block-components` on the site.

## Saving is not publishing
Every entry has two states. Draft is what you are working on; Published is what readers see. Saving only updates the draft. Publishing is a separate button (Publish), and unpublishing is separate again. Edit a published entry and the live version stays unchanged until you publish again.

## Categories
Create categories first. Each has a name and a slug (the URL part). Give every post one category; it appears on cards and in breadcrumbs. Rename carefully: the slug is part of links.

## Posts
Open Blog posts, then Create new entry. Fill in title, slug, summary, thumbnail and category, then build the body from blocks. Thumbnails show in a 3:2 frame, so choose images that survive a crop. Save often. Publish when ready.

## Projects
Projects work the same way as posts: title, slug, summary, thumbnail and blocks. They can be linked from a post's Related Content block.

## Blocks
Add a block with the plus button in the body, drag to reorder. Blocks: Rich text, Heading, Image, Video player, Before and after, Media carousel, Quote, Callout, Image callout, Article summary, Table, Related content.
- Use Heading level h2 for main sections; these feed the table of contents. Use h3 to h6 under them.
- Write alt text in the media library, or in the block's Alt field.
- Caption plus Show Caption: turning Show Caption off hides it visually but screen readers still get it.
- Video and carousel items need a label or alt so they are accessible.
- Quote: each entry is a paragraph; size and weight are per entry.

## Tables
Add columns first, then rows. Every row needs exactly one cell per column. A mismatch fails the build with a message naming the table and row, so fix it rather than ignore it.
Tick Pinned on a column to keep it visible while the table scrolls sideways. Pin the first column (the row label); pinning many columns leaves no room to scroll on a phone.

## Related posts
Add a Related content block, usually near the end.
- Random: the site picks other posts. Good default.
- Manual: choose Blog posts and Projects yourself. These fields only appear in Manual mode.
- Items adds custom links (label, href, description).
- The block shows up to two cards. A post is never listed as related to itself.

## Preview
Use the Preview button in the editor. It opens the site with a secret key and shows the draft or the published version. Preview needs `CLIENT_URL` and `PREVIEW_SECRET` set (see `cms/README.md`). Always preview a draft before publishing, on a phone-width window too.

## Before you publish
1. Preview the draft.
2. Every image has alt text; every video has a label.
3. Tables have matching cell counts.
4. Press Publish.
