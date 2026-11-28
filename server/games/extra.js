/* Games added after the original 17, grouped by season. */
const load = p => { try { return require(p); } catch (e) { if (e.code === 'MODULE_NOT_FOUND' && e.message.includes(p.replace('./', ''))) return []; throw e; } };
module.exports = [
  ...load('./s1/all'),
  ...load('./s2/all'),
  ...require('./s3/finalsAndPrison'),
  ...require('./s3/mainMatches'),
  ...require('./s3/puzzles'),
  ...require('./s3/social'),
  ...require('./genius/duels1'),
  ...require('./genius/duels2'),
  ...require('./genius/boards'),
  ...require('./genius/mains'),
];
