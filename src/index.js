'use strict';

const { fixEntryLinks } = require('./utils/translation-links');

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {
    // Register function runs before initialization
    // Lifecycle hooks should be registered in bootstrap
  },

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  bootstrap({ strapi }) {
    // Shared handler for afterCreate and afterUpdate
    const processTranslationLinks = async (contentType, event) => {
      const { result } = event;

      // Only process non-default locales (assuming 'en' is the default)
      if (!result.locale || result.locale === 'en') return;

      // Reason: When an English entry is saved, Strapi's i18n plugin syncs
      // non-localized fields to the Spanish entry, triggering afterUpdate.
      // That sync doesn't change any localized text fields, so there are
      // no URLs to rewrite. Detect this by checking event.params.data.
      const schema = strapi.contentTypes[contentType];
      const changedKeys = Object.keys(event.params?.data || {});
      const hasLocalizedTextChange = changedKeys.some(key => {
        const attr = schema.attributes[key];
        if (!attr) return false;
        const isLocalized = attr.pluginOptions?.i18n?.localized !== false;
        const isText = ['string', 'text', 'richtext'].includes(attr.type);
        return isLocalized && isText;
      });

      if (!hasLocalizedTextChange && changedKeys.length > 0) {
        return;
      }

      try {
        const changed = await fixEntryLinks(strapi, contentType, result.id, result.locale);
        if (changed.length > 0) {
          strapi.log.info(`Processed translation links for ${contentType} ID: ${result.id}, locale: ${result.locale}`);
        }
      } catch (error) {
        strapi.log.error(`Error processing translation links for ${contentType}:`, error);
      }
    };

    // Get all content types that have i18n enabled
    const allContentTypes = Object.keys(strapi.contentTypes);
    const i18nContentTypes = allContentTypes.filter(uid => {
      const contentType = strapi.contentTypes[uid];
      // Check if the content type has i18n plugin enabled
      return contentType.pluginOptions?.i18n?.localized === true;
    });

    if (i18nContentTypes.length === 0) {
      return;
    }

    // Register lifecycle hooks for all i18n enabled content types
    i18nContentTypes.forEach(contentType => {
      strapi.db.lifecycles.subscribe({
        models: [contentType],

        afterCreate(event) {
          processTranslationLinks(contentType, event);
        },

        afterUpdate(event) {
          processTranslationLinks(contentType, event);
        }
      });
    });
  },
};
