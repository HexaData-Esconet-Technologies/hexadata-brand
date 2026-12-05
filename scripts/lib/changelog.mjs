// The changelog rule: a change to what ships or how it is built needs a line in CHANGELOG.md.
const NEEDS_ENTRY = /^(src|brand|scripts|site|platforms|\.github\/workflows)\//;

/** @returns {string[]} the files that require an entry when CHANGELOG.md was not changed (empty = fine). */
export function missingEntry(files, author = '') {
  if (author === 'dependabot[bot]' || files.includes('CHANGELOG.md')) return [];
  return files.filter((f) => NEEDS_ENTRY.test(f));
}
