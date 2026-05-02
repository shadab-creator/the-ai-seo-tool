require("./utils/playwright-env");

const { resolveKeyword } = require("./utils/resolve-keyword");
const { saveScrapeJson } = require("./utils/save-scrape-json");
const { scrapeGoogle } = require("./scraper/scrape-google");

function usage() {
  return (
    "Usage: node index.js <keyword...>\n" +
    '       SCRAPER_KEYWORD="your phrase" npm start\n' +
    "Example: node index.js playwright testing\n" +
    "Example: npm start -- playwright automation"
  );
}

/**
 * Pretty-print scraping output for the CLI.
 * @param {Awaited<ReturnType<typeof scrapeGoogle>>} data
 */
function printFormattedResults(data) {
  const lines = [];

  lines.push(`Keyword     : ${data.keyword}`);
  lines.push(`Scraped at  : ${data.scrapedAt}`);
  lines.push(`Search URL  : ${data.searchUrl}`);
  lines.push(`Results     : ${data.count} (cap ${data.resultLimit})`);
  lines.push("");
  lines.push("-".repeat(60));

  if (data.results.length === 0) {
    lines.push("(No results extracted.)");
  }

  data.results.forEach((r, index) => {
    lines.push("");
    lines.push(`${index + 1}. ${r.title}`);
    lines.push(`   Link   : ${r.link}`);
    if (r.description) {
      lines.push(`   Detail : ${r.description}`);
    }
  });

  lines.push("");
  lines.push("-".repeat(60));

  console.log(lines.join("\n"));
}

async function main() {
  const keyword = resolveKeyword();
  if (!keyword) {
    console.error(usage());
    process.exitCode = 1;
    return;
  }

  const data = await scrapeGoogle(keyword);

  printFormattedResults(data);

  const savedPath = await saveScrapeJson(data);
  console.error(`Saved JSON : ${savedPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
