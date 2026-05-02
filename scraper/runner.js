const { log } = require("../utils/logger");
const { extractHeadings } = require("./extract-headings");
const { launchBrowser } = require("./browser");

/**
 * Opens `url` in headless Chromium, collects h1/h2/h3 text in order,
 * then closes the browser.
 * @param {string} url
 * @returns {Promise<string[]>}
 */
async function runScraper(url) {
  let browser;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const headings = await extractHeadings(page);
    log(`Fetched: ${url}`);
    return headings;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = { runScraper };
