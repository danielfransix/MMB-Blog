import type { BlockKey } from "./block-fields";

/** Placeholder media from public/img. mediaSrc() only passes absolute URLs through, so build one. */
const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const img = (file: string, name: string) => ({ url: `${origin}/img/${file}`, name, width: 1200, height: 800, mime: "image/jpeg", alternativeText: name });
const a = img("02ccd2a0b0f833a4225a9509b2a9761a083adf88.jpg", "Sample photo A");
const b = img("dain.webp", "Sample photo B");
const c = img("OIP.webp", "Sample photo C");

export type ExampleBlock = { __component: BlockKey } & Record<string, unknown>;

export const blockExamples: ExampleBlock[] = [
  { __component: "sections.summary", items: [
    { label: "Plan first.", body: "Write the outline before the draft." },
    { label: "Edit twice.", body: "Once for sense, once for style." },
  ] },
  { __component: "sections.heading", text: "A main section heading", level: "h2", size: "compact" },
  { __component: "sections.rich-text", body: "Body text supports **bold**, *italics*, [links](https://example.com) and lists.\n\n- First point\n- Second point" },
  { __component: "sections.image", image: a, caption: "A standalone image with a caption.", showCaption: true },
  { __component: "sections.video", video: { url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", mime: "video/mp4", name: "Sample video" }, poster: b, label: "Sample video", autoplay: false, showControls: true, caption: "A video with controls.", showCaption: true },
  { __component: "sections.comparison", before: { media: a, alt: "Before" }, after: { media: b, alt: "After" }, caption: "Drag the divider to compare.", showCaption: true },
  { __component: "sections.media-carousel", items: [{ media: a, alt: "First slide" }, { media: b, alt: "Second slide" }, { media: c, alt: "Third slide" }], caption: "Swipe or use the buttons.", showCaption: true },
  { __component: "sections.quote", texts: [{ body: "Good writing is rewriting.", size: "xl", weight: "auto" }, { body: "A second paragraph, smaller.", size: "base", weight: "auto" }] },
  { __component: "sections.callout", title: "Worth knowing", body: "Callouts highlight a note without breaking the flow of the post." },
  { __component: "sections.image-callout", image: b, title: "Image callout", showTitle: true, body: "Text on a dark panel beside a faded image." },
  { __component: "sections.table", caption: "Pinned first column", showCaption: true,
    columns: [{ text: "Plan", pinned: true }, { text: "Price" }, { text: "Seats" }, { text: "Support" }, { text: "Storage" }],
    rows: [
      { cells: [{ text: "Free" }, { text: "$0" }, { text: "1" }, { text: "Community" }, { text: "1 GB" }] },
      { cells: [{ text: "Team" }, { text: "$12" }, { text: "10" }, { text: "Email" }, { text: "100 GB" }] },
    ] },
  { __component: "sections.related-links", title: "Related Posts", mode: "random" },
];

export const sampleRelatedPosts = [
  { title: "A sample related post", slug: "sample-one", summary: "Placeholder.", thumbnail: a, category: { name: "Guides", slug: "guides" } },
  { title: "Another sample post", slug: "sample-two", summary: "Placeholder.", thumbnail: b, category: { name: "Notes", slug: "notes" } },
];
