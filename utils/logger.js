function log(...args) {
  console.log("[scraper]", new Date().toISOString(), ...args);
}

module.exports = { log };
