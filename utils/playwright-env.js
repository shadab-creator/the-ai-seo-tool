const fs = require("fs");
const path = require("path");

/**
 * Prefer project-local Playwright binaries when `.playwright-browsers` exists.
 */
function ensureLocalBrowsersPath() {
  const localPlaywrightBrowsers = path.join(
    __dirname,
    "..",
    ".playwright-browsers"
  );
  if (fs.existsSync(localPlaywrightBrowsers)) {
    process.env.PLAYWRIGHT_BROWSERS_PATH = localPlaywrightBrowsers;
  }
}

ensureLocalBrowsersPath();

module.exports = { ensureLocalBrowsersPath };
