export type BlockField = { name: string; description: string };
export type BlockReference = { title: string; description: string; fields: BlockField[] };

const caption: BlockField = { name: "Caption", description: "Optional text shown below the block." };
const showCaption: BlockField = {
  name: "Show Caption",
  description: "Turn this off to hide the caption visually while keeping it available to screen readers.",
};
const mediaItem: BlockField[] = [
  { name: "Media", description: "Choose an image or video." },
  { name: "Poster", description: "Optional preview image for a video." },
  { name: "Alt", description: "Describes an image for screen readers. Leave blank to use the media library alternative text." },
  { name: "Label", description: "Gives a video an accessible name." },
];

/** Keys are Strapi `__component` uids. Field names match cms/src/components/sections/*.json. */
export const blockFields = {
  "sections.rich-text": {
    title: "Rich Text",
    description: "The main text of a post.",
    fields: [{ name: "Body (body)", description: "Paragraphs, lists, links, and formatting such as bold or italics." }],
  },
  "sections.heading": {
    title: "Heading",
    description: "Divides a post into sections.",
    fields: [
      { name: "Text (text)", description: "The heading shown in the post." },
      { name: "Level (level)", description: "h2 starts a main section and appears in the table of contents. h3 to h6 nest beneath it." },
      { name: "Size (size)", description: "Compact or small. Changes the look without changing the heading level." },
    ],
  },
  "sections.image": {
    title: "Image",
    description: "A standalone image at the width of the content column.",
    fields: [
      { name: "Image (image)", description: "Required. Set alternative text in the media library. Readers can open it to zoom." },
      { ...caption, name: "Caption (caption)" },
      { ...showCaption, name: "Show Caption (showCaption)" },
    ],
  },
  "sections.video": {
    title: "Video Player",
    description: "A video with playback controls.",
    fields: [
      { name: "Video (video)", description: "Required. The video to play." },
      { name: "Poster (poster)", description: "Optional preview image shown before playback." },
      { name: "Autoplay (autoplay)", description: "Start muted when the page loads. Off by default." },
      { name: "Show Controls (showControls)", description: "Show or hide the playback buttons." },
      { name: "Label (label)", description: "Required. An accessible name for screen readers." },
      { ...caption, name: "Caption (caption)" },
      { ...showCaption, name: "Show Caption (showCaption)" },
    ],
  },
  "sections.comparison": {
    title: "Before and After",
    description: "Two images or videos with a draggable divider.",
    fields: [
      { name: "Before (before)", description: "Required. The first item. Each item has the fields below." },
      { name: "After (after)", description: "Required. The second item." },
      ...mediaItem.map((f) => ({ ...f, name: `Item: ${f.name}` })),
      { ...caption, name: "Caption (caption)" },
      { ...showCaption, name: "Show Caption (showCaption)" },
    ],
  },
  "sections.media-carousel": {
    title: "Media Carousel",
    description: "A swipeable set of images and videos.",
    fields: [
      { name: "Items (items)", description: "Required, at least one. Reorder by dragging." },
      ...mediaItem.map((f) => ({ ...f, name: `Item: ${f.name}` })),
      { ...caption, name: "Caption (caption)" },
      { ...showCaption, name: "Show Caption (showCaption)" },
    ],
  },
  "sections.quote": {
    title: "Quote",
    description: "A pull quote with a rule on the left.",
    fields: [
      { name: "Texts (texts)", description: "Required, at least one. Each entry is its own paragraph." },
      { name: "Body (body)", description: "The text of one entry." },
      { name: "Size (size)", description: "xs to 4xl. Default xl." },
      { name: "Weight (weight)", description: "Auto, medium, semibold or bold." },
    ],
  },
  "sections.callout": {
    title: "Callout",
    description: "A highlighted note with a green edge.",
    fields: [
      { name: "Title (title)", description: "Required. A short label." },
      { name: "Body (body)", description: "Required. Plain text." },
    ],
  },
  "sections.image-callout": {
    title: "Image Callout",
    description: "A dark panel with text and a faded image.",
    fields: [
      { name: "Image (image)", description: "Required. Fades into the panel." },
      { name: "Title (title)", description: "Optional heading." },
      { name: "Show Title (showTitle)", description: "Turn off to hide the title visually but keep it for screen readers." },
      { name: "Body (body)", description: "Required. Plain text." },
    ],
  },
  "sections.summary": {
    title: "Article Summary",
    description: "A short list of key points near the top of a post.",
    fields: [
      { name: "Items (items)", description: "Required, at least one." },
      { name: "Label (label)", description: "The bold lead-in of each point." },
      { name: "Body (body)", description: "The rest of the point." },
    ],
  },
  "sections.table": {
    title: "Table",
    description: "A table that scrolls sideways on small screens.",
    fields: [
      { name: "Columns (columns)", description: "Required. Each has Text (text) and Pinned (pinned)." },
      { name: "Pinned (pinned)", description: "Keeps this column visible while the rest scrolls." },
      { name: "Rows (rows)", description: "Required. Each row needs exactly one cell per column, or the page fails to build." },
      { name: "Cells (cells)", description: "Rich text, one per column." },
      { ...caption, name: "Caption (caption)" },
      { ...showCaption, name: "Show Caption (showCaption)" },
    ],
  },
  "sections.related-links": {
    title: "Related Content",
    description: "Cards linking to other posts or projects.",
    fields: [
      { name: "Title (title)", description: "Heading above the cards. Defaults to Related Posts." },
      { name: "Mode (mode)", description: "Random picks posts for you. Manual shows the ones you choose." },
      { name: "Blog Posts (blogPosts)", description: "Manual mode only." },
      { name: "Projects (projects)", description: "Manual mode only." },
      { name: "Items (items)", description: "Custom links, each with label, href and description." },
    ],
  },
} satisfies Record<string, BlockReference>;

export type BlockKey = keyof typeof blockFields;
