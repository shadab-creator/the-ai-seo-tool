/**
 * Resolve search keyword from command-line arguments (everything after script name).
 * Fallback: SCRAPER_KEYWORD env.
 */
function resolveKeyword(argv = process.argv, env = process.env) {
  const fromArgv = argv
    .slice(2)
    .map((s) => String(s).trim())
    .filter(Boolean)
    .join(" ")
    .trim();
  if (fromArgv) return fromArgv;
  const fromEnv = env.SCRAPER_KEYWORD?.trim();
  return fromEnv || null;
}

module.exports = { resolveKeyword };
