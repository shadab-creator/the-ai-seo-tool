/**
 * Collects trimmed text from every h1, h2, h3 in document order.
 * @param {import("playwright").Page} page
 * @returns {Promise<string[]>}
 */
async function extractHeadings(page) {
  return page.$$eval(
    "h1, h2, h3",
    (elements) =>
      elements
        .map((el) => el.textContent.replace(/\s+/g, " ").trim())
        .filter((text) => text.length > 0)
  );
}

module.exports = { extractHeadings };
