export default ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1338),
  // Public admin/API URL (e.g. https://cms.makemebeautiful.ink). Empty locally.
  ...(env('PUBLIC_URL') ? { url: env('PUBLIC_URL') } : {}),
  // Behind Caddy (HTTPS terminates there): trust X-Forwarded-* so secure admin cookies work.
  proxy: { koa: env.bool('IS_PROXIED', false) },
  app: {
    keys: env.array('APP_KEYS'),
  },
});
