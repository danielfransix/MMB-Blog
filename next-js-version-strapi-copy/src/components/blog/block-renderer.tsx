import type { BlockBase, PostSummary, StrapiMedia } from "@/lib/content-types";
import { CalloutBlock } from "./callout-block";
import { ComparisonBlock } from "./comparison-block";
import { HeadingBlock } from "./heading-block";
import { ImageBlock } from "./image-block";
import { ImageCalloutBlock } from "./image-callout-block";
import { MediaCarouselBlock } from "./media-carousel-block";
import type { MediaItem } from "./media";
import { QuoteBlock } from "./quote-block";
import { RelatedPostsBlock } from "./related-posts-block";
import { RichTextBlock } from "./rich-text-block";
import { SummaryBlock } from "./summary-block";
import { TableBlock, type TableBlockData } from "./table-block";
import { VideoBlock } from "./video-block";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = BlockBase & Record<string, any>;

function renderBlock(b: Raw, relatedPosts: PostSummary[]) {
  const media = (v: unknown) => (v as StrapiMedia | null | undefined) ?? null;
  switch (b.__component) {
    case "sections.rich-text":
      return <RichTextBlock body={b.body} />;
    case "sections.heading":
      return b.text ? <HeadingBlock text={b.text} level={b.level ?? "h2"} size={b.size ?? "compact"} /> : null;
    case "sections.image":
      return <ImageBlock image={media(b.image)} caption={b.caption} showCaption={b.showCaption ?? true} />;
    case "sections.quote":
      return <QuoteBlock texts={b.texts ?? []} />;
    case "sections.callout":
      return <CalloutBlock title={b.title ?? ""} body={b.body ?? ""} />;
    case "sections.summary":
      return <SummaryBlock items={b.items ?? []} />;
    case "sections.table":
      return <TableBlock table={b as TableBlockData} />;
    case "sections.comparison":
      return <ComparisonBlock before={b.before as MediaItem} after={b.after as MediaItem} caption={b.caption} showCaption={b.showCaption ?? true} />;
    case "sections.media-carousel":
      return <MediaCarouselBlock items={b.items} caption={b.caption} showCaption={b.showCaption ?? true} />;
    case "sections.video":
      return (
        <VideoBlock
          video={media(b.video)}
          poster={media(b.poster)}
          autoplay={b.autoplay ?? false}
          showControls={b.showControls ?? true}
          label={b.label}
          caption={b.caption}
          showCaption={b.showCaption ?? true}
        />
      );
    case "sections.image-callout":
      return <ImageCalloutBlock image={media(b.image)} title={b.title} showTitle={b.showTitle ?? true} body={b.body ?? ""} />;
    case "sections.related-links":
      return <RelatedPostsBlock posts={relatedPosts.slice(0, 2)} title={b.title} />;
    default:
      return null;
  }
}

export function BlockRenderer({ blocks, relatedPosts = [] }: { blocks?: BlockBase[] | null; relatedPosts?: PostSummary[] }) {
  return (
    <>
      {(blocks ?? []).map((block, i) => {
        const node = renderBlock(block as Raw, relatedPosts);
        return node ? (
          <div key={`${block.__component}-${block.id ?? i}`} data-block={block.__component.replace("sections.", "")}>
            {node}
          </div>
        ) : null;
      })}
    </>
  );
}

export default BlockRenderer;
