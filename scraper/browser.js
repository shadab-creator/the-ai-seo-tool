const { chromium } = require("playwright");

const VIEWPORT_PRESETS = [
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
];

function randomViewportPreset() {
  return VIEWPORT_PRESETS[Math.floor(Math.random() * VIEWPORT_PRESETS.length)];
}

async function launchBrowser(options = {}) {
  return chromium.launch({ headless: true, ...options });
}

/**
 * Desktop-ish context so sessions look less templated than the default viewport.
 * @param {import("playwright").Browser} browser
 * @returns {Promise<import("playwright").BrowserContext>}
 */
async function newHumanBrowsingContext(browser) {
  const viewport = randomViewportPreset();
  return browser.newContext({
    viewport,
    locale: "en-US",
    timezoneId: "America/New_York",
    hasTouch: false,
    reducedMotion: "reduce",
    colorScheme: Math.random() < 0.35 ? "dark" : "light",
    deviceScaleFactor: 1,
  });
}

module.exports = {
  launchBrowser,
  newHumanBrowsingContext,
  randomViewportPreset,
};
