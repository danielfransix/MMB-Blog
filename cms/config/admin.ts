const previewKinds: Record<string, 'blog' | 'project'> = {
  'api::blog-post.blog-post': 'blog',
  'api::project.project': 'project',
};

export default ({ env }) => {
  const clientUrl = env('CLIENT_URL', 'http://localhost:3000').replace(/\/$/, '');
  const previewSecret = env('PREVIEW_SECRET');

  return {
    auth: {
      secret: env('ADMIN_JWT_SECRET'),
    },
    apiToken: {
      salt: env('API_TOKEN_SALT'),
    },
    transfer: {
      token: {
        salt: env('TRANSFER_TOKEN_SALT'),
      },
    },
    secrets: {
      encryptionKey: env('ENCRYPTION_KEY'),
    },
    flags: {
      nps: env.bool('FLAG_NPS', true),
      promoteEE: env.bool('FLAG_PROMOTE_EE', true),
    },
    preview: {
      enabled: true,
      config: {
        allowedOrigins: [clientUrl],
        async handler(uid: string, { documentId, status }: { documentId?: string; status?: string }) {
          const type = previewKinds[uid];
          if (!type || !documentId) return null;

          const entry = await strapi.documents(uid as any).findOne({
            documentId,
            fields: ['slug'],
            status: status === 'published' ? 'published' : 'draft',
          });
          const slug = (entry as any)?.slug;
          if (!slug) return null;

          const params = new URLSearchParams({
            secret: previewSecret ?? '',
            type,
            slug,
            status: status === 'published' ? 'published' : 'draft',
          });
          return `${clientUrl}/api/preview?${params.toString()}`;
        },
      },
    },
  };
};
