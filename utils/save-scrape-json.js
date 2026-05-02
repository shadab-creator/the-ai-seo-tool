const fs = require("fs/promises");
const path = require("path");

/**
 * @param {string} dir
 * @param {string} filePrefix
 * @returns {string} Absolute path to a new JSON file (not yet written).
 */
function buildTimestampedJsonPath(dir, filePrefix) {
  const stamp = new Date().toISOString().replace(/[:.T]/g, "-");
  const filename = `${filePrefix}-${stamp}.json`;
  return path.resolve(dir, filename);
}

/**
 * Persist scrape output (`scrapeGoogle` shape) using the fs promises API.
 *
 * @param {{
 *   keyword: string;
 *   scrapedAt: string;
 *   searchUrl?: string;
 *   resultLimit?: number;
 *   count?: number;
 *   results: unknown[];
 * }} data
 * @param {object} [options]
 * @param {string} [options.outDir] Directory relative to cwd (created if missing)
 * @param {string} [options.filePrefix]
 * @returns {Promise<string>} Written file path
 */
async function saveScrapeJson(data, options = {}) {
  if (!data || typeof data.keyword !== "string" || !Array.isArray(data.results)) {
    throw new TypeError("saveScrapeJson: expected { keyword, results, scrapedAt?, ... }");
  }

  const outDir = options.outDir ?? "output";
  const filePrefix = options.filePrefix ?? "scrape";
  const absoluteDir = path.resolve(outDir);

  await fs.mkdir(absoluteDir, { recursive: true });

  const filePath = buildTimestampedJsonPath(absoluteDir, filePrefix);
  const payload = {
    scrapedAt: data.scrapedAt ?? new Date().toISOString(),
    keyword: data.keyword,
    ...(data.searchUrl != null ? { searchUrl: data.searchUrl } : {}),
    ...(data.resultLimit != null ? { resultLimit: data.resultLimit } : {}),
    count: data.count ?? data.results.length,
    results: data.results,
  };

  await fs.writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return filePath;
}

module.exports = { saveScrapeJson, buildTimestampedJsonPath };
