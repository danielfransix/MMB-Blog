// Editor-facing labels and help text for Content Manager fields. API names stay camelCase; only the label shown changes.
const help = {
  "api::blog-category.blog-category": {
    name: "The category name shown in the blog breadcrumb. Create one category entry per option you want editors to be able to select.",
  },
  "api::blog-post.blog-post": {
    category: "Select one category for the blog breadcrumb. Create or rename options in Blog Categories.",
    title: "Shown as the page title and in the media library folder name.",
    slug: "The page address. Generated from the title.",
    summary: "Used for search results and link previews only. It is not shown on the page.",
    cover: "Thumbnail for the cards on the homepage and the Blog and Projects pages. It is not shown inside the post; only the blocks you add are.",
    blocks: "Build the post by adding blocks. Blocks render in this order. Each h2 Heading block appears in the table of contents.",
  },
  "api::project.project": {
    title: "Shown as the page title and in the media library folder name.",
    slug: "The page address. Generated from the title.",
    summary: "Used for search results and link previews only. It is not shown on the page.",
    cover: "Thumbnail for the cards on the homepage and the Blog and Projects pages. It is not shown inside the post; only the blocks you add are.",
    blocks: "Build the project page by adding blocks. Blocks render in this order. Each h2 Heading block appears in the table of contents.",
  },
  "sections.rich-text": { body: "Paragraphs, lists, links and sub-headings. Always renders at the 14 px body size." },
  "sections.heading": {
    text: "The heading text.",
    level: "h2 is a top-level heading and appears in the table of contents. Use h3 or lower for sub-headings, which stay out of it.",
    size: "Visual size from our text styles. Independent of the level.",
  },
  "sections.image": {
    image: "Fills the column width. Height follows the image proportions.",
    caption: "Text under the image.",
    showCaption: "Turn off to keep the caption in the page for screen readers but hide it visually.",
  },
  "sections.video": {
    video: "Fills the column width. Height follows the video proportions.",
    poster: "Optional thumbnail. If empty, a scene from the video is used. Taller images are cropped at the bottom; shorter ones are scaled up to fill.",
    label: "Accessible name for the player. Not shown visually.",
    caption: "Text under the video.",
    showCaption: "Turn off to keep the caption in the page for screen readers but hide it visually.",
    autoplay: "Starts playing by itself, muted, when the page loads. Browsers do not allow autoplay with sound.",
    showControls: "Turn off to hide the play, skip, seek, speed and fullscreen controls. Clicking the video still plays and pauses it.",
  },
  "sections.quote": { texts: "One or more text containers. Give each its own size, for example a large quote and a small attribution." },
  "fields.text-block": {
    body: "Rich text.",
    size: "Text size from our text styles.",
    weight: "Auto makes the first text container bold and the others medium. Pick a weight to override.",
  },
  "sections.callout": { title: "Optional heading.", body: "The callout text." },
  "sections.image-callout": {
    title: "Optional heading.",
    showTitle: "Turn off to hide the title visually but keep it for screen readers.",
    body: "The text beside the image.",
    image: "Fills the callout width.",
  },
  "sections.summary": { items: "Short points with a bold label and a sentence. The block title is always \"Article summary\"." },
  "fields.table-column": { text: "Column heading. Plain text; its size and weight are fixed.", pinned: "Keep this column in view while the table scrolls sideways." },
  "fields.summary-item": { label: "Bold lead-in.", body: "The sentence after it." },
  "sections.table": {
    caption: "Table title.",
    showCaption: "Turn off to keep the caption for screen readers but hide it visually.",
    columns: "Column headings, left to right. Turn on Pinned on any column to keep it in view while the table scrolls sideways.",
    rows: "Each row needs one cell per column. Cell text is rich text for formatting only; the size is fixed.",
  },
  "sections.comparison": {
    before: "Left side of the slider.",
    after: "Right side of the slider. Cropped to match the Before image's proportions.",
    caption: "Text under the slider.",
    showCaption: "Turn off to keep the caption for screen readers but hide it visually.",
  },
  "sections.media-carousel": {
    items: "Images or videos. The carousel height follows the shortest item; taller items are cropped at the bottom.",
    caption: "Text under the carousel.",
    showCaption: "Turn off to keep the caption for screen readers but hide it visually.",
  },
  "fields.media-item": { media: "An image or video.", poster: "Optional thumbnail for videos.", alt: "Describes the media for screen readers.", label: "Accessible name for videos." },
  "sections.related-links": {
    title: "Optional heading. Defaults to Related Posts.",
    mode: "Choose manual to select up to two entries, or random to choose up to two published entries from this collection.",
    blogPosts: "In a blog post, pick up to two other blog posts when Selection Mode is manual.",
    projects: "In a project, pick up to two other projects when Selection Mode is manual.",
  },
  "fields.related-link": { label: "Link title.", href: "Where it goes.", description: "Optional short explanation." },
};

const labelOverrides = { cover: "Thumbnail", mode: "Selection Mode", blogPosts: "Blog Posts", projects: "Projects" };
const humanize = (name) => {
  if (labelOverrides[name]) return labelOverrides[name];
  const spaced = name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
};

module.exports = async function applyFieldHelp(strapi) {
  const targets = [
    ...["api::blog-category.blog-category", "api::blog-post.blog-post", "api::project.project"].map((uid) => ({ model: strapi.contentType(uid), key: `content_types::${uid}` })),
    ...Object.values(strapi.components).map((model) => ({ model, key: `components::${model.uid}` })),
  ];

  for (const { model, key } of targets) {
    // Written to the Content Manager's own configuration store, where labels and descriptions live.
    const store = strapi.store({ type: "plugin", name: "content_manager", key: `configuration_${key}` });
    const configuration = await store.get();
    if (!configuration?.metadatas) continue;
    const descriptions = help[model.uid] ?? {};
    const metadatas = { ...configuration.metadatas };
    let changed = false;

    for (const field of Object.keys(model.attributes)) {
      const current = metadatas[field];
      if (!current?.edit) continue;
      const label = humanize(field);
      const description = descriptions[field] ?? current.edit.description ?? "";
      if (current.edit.label !== label || current.edit.description !== description) {
        metadatas[field] = { ...current, edit: { ...current.edit, label, description } };
        changed = true;
      }
    }

    // Collapsed list entries show their text instead of a blank row.
    const mainField = ["text", "label", "title"].find((name) => model.attributes[name]);
    if (mainField && key.startsWith("components::") && configuration.settings?.mainField !== mainField) {
      configuration.settings = { ...configuration.settings, mainField };
      changed = true;
    }
    if (changed) await store.set({ value: { ...configuration, metadatas } });
  }
};
