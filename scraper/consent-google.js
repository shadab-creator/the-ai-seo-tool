const { humanDelay } = require("../utils/human-delay");

/**
 * Attempt to dismiss Google's cookie/consent interstitial when it appears (e.g. EU).
 * @param {import("playwright").Page} page
 */
async function dismissGoogleConsentIfShown(page) {
  const candidates = [
    page.getByRole("button", { name: /^accept all$/i }),
    page.locator("#L2AGLb"),
    page.locator('button[jsname][aria-label="Accept all"]'),
  ];

  for (const locator of candidates) {
    try {
      const first = locator.first();
      await first.waitFor({ state: "visible", timeout: 5000 });
      await humanDelay(page, 400, 900);
      await first.click({ delay: 40 + Math.floor(Math.random() * 80) });
      await humanDelay(page, 500, 1200);
      await locator.first().waitFor({ state: "hidden", timeout: 8000 }).catch(() => {});
      await humanDelay(page, 350, 800);
      return;
    } catch {
      // try next
    }
  }
}

module.exports = { dismissGoogleConsentIfShown };
