/**
 * Resolve target URL from CLI or SCRAPER_URL. Returns trimmed string or null.
 */
function resolveTargetUrl(argv = process.argv, env = process.env) {
  const fromArgv = argv[2]?.trim();
  if (fromArgv) return fromArgv;
  const fromEnv = env.SCRAPER_URL?.trim();
  return fromEnv || null;
}

module.exports = { resolveTargetUrl };
