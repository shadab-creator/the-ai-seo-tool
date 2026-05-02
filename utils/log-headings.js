const { log } = require("./logger");

/**
 * Logs headings in a readable, numbered layout.
 * @param {string[]} headings
 */
function logHeadings(headings) {
  if (headings.length === 0) {
    log("Headings: (none found)");
    return;
  }
  log(`Headings (${headings.length}):`);
  headings.forEach((text, index) => {
    log(`  ${index + 1}. ${text}`);
  });
}

module.exports = { logHeadings };
