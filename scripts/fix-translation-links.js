'use strict';

// One-off backfill: rewrites EN links in existing translations (e.g. DE entries
// created by bulk translate before the DE URL map existed).
//
// Usage (from project root, uses DATABASE_* from .env):
//   node scripts/fix-translation-links.js de --dry-run
//   node scripts/fix-translation-links.js de
//   node scripts/fix-translation-links.js de --type=api::blog.blog

const strapiFactory = require('@strapi/strapi');
const { fixEntryLinks, URL_MAPPINGS } = require('../src/utils/translation-links');

const main = async () => {
  const args = process.argv.slice(2);
  const locale = args.find(a => !a.startsWith('--')) || 'de';
  const dryRun = args.includes('--dry-run');
  const onlyType = args.find(a => a.startsWith('--type='))?.split('=')[1];

  if (locale === 'en' || !URL_MAPPINGS[locale]) {
    console.error(`No URL_MAPPINGS for locale "${locale}"`);
    process.exit(1);
  }

  const appContext = await strapiFactory.compile();
  const app = await strapiFactory(appContext).load();
  app.log.level = 'warn';

  const contentTypes = Object.keys(app.contentTypes).filter(uid =>
    app.contentTypes[uid].pluginOptions?.i18n?.localized === true
    && (!onlyType || uid === onlyType));

  console.log(`${dryRun ? '[DRY RUN] ' : ''}locale=${locale}, content types: ${contentTypes.length}`);

  let scanned = 0;
  let changedEntries = 0;
  let failed = 0;

  for (const uid of contentTypes) {
    // Reason: db.query (not entityService) so drafts are included too.
    const entries = await app.db.query(uid).findMany({ where: { locale }, select: ['id'] });
    for (const { id } of entries) {
      scanned++;
      try {
        const changed = await fixEntryLinks(app, uid, id, locale, { dryRun });
        if (changed.length > 0) {
          changedEntries++;
          console.log(`${uid} #${id}: ${changed.join(', ')}`);
        }
      } catch (error) {
        failed++;
        console.error(`FAILED ${uid} #${id}: ${error.message}`);
      }
    }
  }

  console.log(`\nScanned ${scanned}, ${dryRun ? 'would change' : 'changed'} ${changedEntries}, failed ${failed}`);
  await app.destroy();
  process.exit(failed > 0 ? 1 : 0);
};

main().catch(error => {
  console.error(error);
  process.exit(1);
});
