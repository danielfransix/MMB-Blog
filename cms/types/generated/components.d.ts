import type { Schema, Struct } from '@strapi/strapi';

export interface FieldsMediaItem extends Struct.ComponentSchema {
  collectionName: 'components_fields_media_item';
  info: {
    displayName: 'Media item';
  };
  attributes: {
    alt: Schema.Attribute.String;
    label: Schema.Attribute.String;
    media: Schema.Attribute.Media<'images' | 'videos'> &
      Schema.Attribute.Required;
    poster: Schema.Attribute.Media<'images'>;
  };
}

export interface FieldsRelatedLink extends Struct.ComponentSchema {
  collectionName: 'components_fields_related_link';
  info: {
    displayName: 'Related link';
  };
  attributes: {
    description: Schema.Attribute.Text;
    href: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface FieldsSummaryItem extends Struct.ComponentSchema {
  collectionName: 'components_fields_summary_item';
  info: {
    displayName: 'Summary item';
  };
  attributes: {
    body: Schema.Attribute.Text & Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface FieldsTableCell extends Struct.ComponentSchema {
  collectionName: 'components_fields_table_cell';
  info: {
    displayName: 'Table cell';
  };
  attributes: {
    text: Schema.Attribute.RichText & Schema.Attribute.Required;
  };
}

export interface FieldsTableColumn extends Struct.ComponentSchema {
  collectionName: 'components_fields_table_column';
  info: {
    displayName: 'Table column';
  };
  attributes: {
    pinned: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface FieldsTableRow extends Struct.ComponentSchema {
  collectionName: 'components_fields_table_row';
  info: {
    displayName: 'Table row';
  };
  attributes: {
    cells: Schema.Attribute.Component<'fields.table-cell', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
  };
}

export interface FieldsTextBlock extends Struct.ComponentSchema {
  collectionName: 'components_fields_text_block';
  info: {
    displayName: 'Text block';
    icon: 'bold';
  };
  attributes: {
    body: Schema.Attribute.RichText & Schema.Attribute.Required;
    size: Schema.Attribute.Enumeration<
      ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'xl'>;
    weight: Schema.Attribute.Enumeration<
      ['auto', 'medium', 'semibold', 'bold']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'auto'>;
  };
}

export interface SectionsCallout extends Struct.ComponentSchema {
  collectionName: 'components_sections_callout';
  info: {
    displayName: 'Callout';
    icon: 'information';
  };
  attributes: {
    body: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsComparison extends Struct.ComponentSchema {
  collectionName: 'components_sections_comparison';
  info: {
    displayName: 'Before and after';
    icon: 'layout';
  };
  attributes: {
    after: Schema.Attribute.Component<'fields.media-item', false> &
      Schema.Attribute.Required;
    before: Schema.Attribute.Component<'fields.media-item', false> &
      Schema.Attribute.Required;
    caption: Schema.Attribute.String;
    showCaption: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface SectionsHeading extends Struct.ComponentSchema {
  collectionName: 'components_sections_heading';
  info: {
    displayName: 'Heading';
    icon: 'hashtag';
  };
  attributes: {
    level: Schema.Attribute.Enumeration<['h2', 'h3', 'h4', 'h5', 'h6']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'h2'>;
    size: Schema.Attribute.Enumeration<['compact', 'small']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'compact'>;
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsImage extends Struct.ComponentSchema {
  collectionName: 'components_sections_image';
  info: {
    displayName: 'Image';
    icon: 'picture';
  };
  attributes: {
    caption: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
    showCaption: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface SectionsImageCallout extends Struct.ComponentSchema {
  collectionName: 'components_sections_image_callout';
  info: {
    displayName: 'Image callout';
    icon: 'landscape';
  };
  attributes: {
    body: Schema.Attribute.Text & Schema.Attribute.Required;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
    showTitle: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    title: Schema.Attribute.String;
  };
}

export interface SectionsMediaCarousel extends Struct.ComponentSchema {
  collectionName: 'components_sections_media_carousel';
  info: {
    displayName: 'Media carousel';
    icon: 'slideshow';
  };
  attributes: {
    caption: Schema.Attribute.String;
    items: Schema.Attribute.Component<'fields.media-item', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    showCaption: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface SectionsQuote extends Struct.ComponentSchema {
  collectionName: 'components_sections_quote';
  info: {
    displayName: 'Quote';
    icon: 'quote';
  };
  attributes: {
    texts: Schema.Attribute.Component<'fields.text-block', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
  };
}

export interface SectionsRelatedLinks extends Struct.ComponentSchema {
  collectionName: 'components_sections_related_links';
  info: {
    displayName: 'Related content';
    icon: 'link';
  };
  attributes: {
    blogPosts: Schema.Attribute.Relation<
      'manyToMany',
      'api::blog-post.blog-post'
    >;
    items: Schema.Attribute.Component<'fields.related-link', true>;
    mode: Schema.Attribute.Enumeration<['manual', 'random']> &
      Schema.Attribute.DefaultTo<'random'>;
    projects: Schema.Attribute.Relation<'manyToMany', 'api::project.project'>;
    title: Schema.Attribute.String;
  };
}

export interface SectionsRichText extends Struct.ComponentSchema {
  collectionName: 'components_sections_rich_text';
  info: {
    displayName: 'Rich text';
    icon: 'write';
  };
  attributes: {
    body: Schema.Attribute.RichText & Schema.Attribute.Required;
  };
}

export interface SectionsSummary extends Struct.ComponentSchema {
  collectionName: 'components_sections_summary';
  info: {
    displayName: 'Article summary';
    icon: 'bulletList';
  };
  attributes: {
    items: Schema.Attribute.Component<'fields.summary-item', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
  };
}

export interface SectionsTable extends Struct.ComponentSchema {
  collectionName: 'components_sections_table';
  info: {
    displayName: 'Table';
    icon: 'grid';
  };
  attributes: {
    caption: Schema.Attribute.String;
    columns: Schema.Attribute.Component<'fields.table-column', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    rows: Schema.Attribute.Component<'fields.table-row', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    showCaption: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface SectionsVideo extends Struct.ComponentSchema {
  collectionName: 'components_sections_video';
  info: {
    displayName: 'Video player';
    icon: 'play';
  };
  attributes: {
    autoplay: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    caption: Schema.Attribute.String;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    poster: Schema.Attribute.Media<'images'>;
    showCaption: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    showControls: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    video: Schema.Attribute.Media<'videos'> & Schema.Attribute.Required;
  };
}

export interface SharedMedia extends Struct.ComponentSchema {
  collectionName: 'components_shared_media';
  info: {
    displayName: 'Media';
  };
  attributes: {
    caption: Schema.Attribute.String;
    file: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
  };
}

export interface SharedRichText extends Struct.ComponentSchema {
  collectionName: 'components_shared_rich_texts';
  info: {
    displayName: 'RichText';
  };
  attributes: {
    body: Schema.Attribute.Blocks;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'fields.media-item': FieldsMediaItem;
      'fields.related-link': FieldsRelatedLink;
      'fields.summary-item': FieldsSummaryItem;
      'fields.table-cell': FieldsTableCell;
      'fields.table-column': FieldsTableColumn;
      'fields.table-row': FieldsTableRow;
      'fields.text-block': FieldsTextBlock;
      'sections.callout': SectionsCallout;
      'sections.comparison': SectionsComparison;
      'sections.heading': SectionsHeading;
      'sections.image': SectionsImage;
      'sections.image-callout': SectionsImageCallout;
      'sections.media-carousel': SectionsMediaCarousel;
      'sections.quote': SectionsQuote;
      'sections.related-links': SectionsRelatedLinks;
      'sections.rich-text': SectionsRichText;
      'sections.summary': SectionsSummary;
      'sections.table': SectionsTable;
      'sections.video': SectionsVideo;
      'shared.media': SharedMedia;
      'shared.rich-text': SharedRichText;
    }
  }
}
