const { humanDelay } = require("../utils/human-delay");
const { launchBrowser, newHumanBrowsingContext } = require("./browser");
const { dismissGoogleConsentIfShown } = require("./consent-google");
const {
  extractTopGoogleResults,
  googleSearchUrl,
  waitForOrganicResultsLoaded,
} = require("./google-serp");
const { nudgeViewportFocus, gradualScrollUntilLazyStable } = require("./page-humanize");

/** @typedef {{ title: string; link: string; description: string }} GoogleOrganicResult */

const RESULT_LIMIT = 10;

/**
 * Run a headless Google search for `keyword` and return structured, JSON-serializable data.
 *
 * @param {string} keyword Search query string.
 * @returns {Promise<{
 *   keyword: string;
 *   scrapedAt: string;
 *   searchUrl: string;
 *   resultLimit: number;
 *   count: number;
 *   results: GoogleOrganicResult[];
 * }>}
 */
async function scrapeGoogle(keyword) {
  const searchUrl = googleSearchUrl(keyword);
  let browser;

  try {
    browser = await launchBrowser();
    const context = await newHumanBrowsingContext(browser);
    const page = await context.newPage();

    await humanDelay(page, 400, 1100);

    await nudgeViewportFocus(page);

    await page.goto(searchUrl, { waitUntil: "domcontentloaded" });
    await humanDelay(page, 700, 1900);

    await dismissGoogleConsentIfShown(page);
    await humanDelay(page, 500, 1400);

    await waitForOrganicResultsLoaded(page);
    await humanDelay(page, 600, 1800);

    await gradualScrollUntilLazyStable(page);

    await nudgeViewportFocus(page);
    await humanDelay(page, 350, 1000);

    const results = await extractTopGoogleResults(page, RESULT_LIMIT);

    return {
      keyword,
      scrapedAt: new Date().toISOString(),
      searchUrl,
      resultLimit: RESULT_LIMIT,
      count: results.length,
      results,
    };
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = { scrapeGoogle, RESULT_LIMIT };
