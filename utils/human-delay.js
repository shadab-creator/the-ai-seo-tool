/**
 * Delay with Playwright's `page.waitForTimeout` plus a jittered interval.
 *
 * @param {import("playwright").Page} page
 * @param {number} minMs inclusive
 * @param {number} maxMs inclusive
 */
async function humanDelay(page, minMs, maxMs) {
  const lo = Math.min(minMs, maxMs);
  const hi = Math.max(minMs, maxMs);
  const ms = Math.floor(lo + Math.random() * (hi - lo + 1));
  await page.waitForTimeout(ms);
}

/**
 * Uniform random milliseconds (no Page needed).
 * @param {number} minMs
 * @param {number} maxMs
 */
function randomBetweenMs(minMs, maxMs) {
  const lo = Math.min(minMs, maxMs);
  const hi = Math.max(minMs, maxMs);
  return Math.floor(lo + Math.random() * (hi - lo + 1));
}

module.exports = { humanDelay, randomBetweenMs };
