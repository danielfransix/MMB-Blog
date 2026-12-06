import type { Core } from '@strapi/strapi';

const configureFullWidthEntryForms = require('./content-manager-layouts');
const organizeMedia = require('./organize-media');
const validateTables = require('./validate-tables');
const validateRelatedPosts = require('./validate-related-posts');
const applyFieldHelp = require('./field-help');
const setPublicPermissions = require('./permissions');
const seed = require('./seed');

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    validateTables.register({ strapi });
    organizeMedia.register({ strapi });
    validateRelatedPosts.register({ strapi });
  },

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await setPublicPermissions(strapi);
    await configureFullWidthEntryForms(strapi);
    await applyFieldHelp(strapi);
    await organizeMedia.organizeAll(strapi);

    if (process.env.SEED_CONTENT === 'true') {
      await seed({ strapi });
    }
  },
};
