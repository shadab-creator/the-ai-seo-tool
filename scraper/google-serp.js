const { humanDelay } = require("../utils/human-delay");

/**
 * Build a Google SERP URL for `keyword`.
 * @param {string} keyword
 * @returns {string}
 */
function googleSearchUrl(keyword) {
  const params = new URLSearchParams({
    q: keyword,
    hl: "en",
    gl: "us",
    num: "10",
  });
  return `https://www.google.com/search?${params.toString()}`;
}

/**
 * Wait until SERP markup for organic snippets is visible.
 * @param {import("playwright").Page} page
 */
async function waitForOrganicResultsLoaded(page) {
  await page.waitForSelector("div#search", {
    state: "attached",
    timeout: 30000,
  });
  await humanDelay(page, 180, 520);
  await page.waitForSelector("#rso", {
    state: "visible",
    timeout: 30000,
  });
  await humanDelay(page, 220, 600);
  await page.waitForSelector("#rso h3", {
    state: "visible",
    timeout: 30000,
  });
}

/**
 * Extract up to `limit` organic results (title, link, description).
 * @param {import("playwright").Page} page
 * @param {number} limit
 * @returns {Promise<{ title: string; link: string; description: string }[]>}
 */
async function extractTopGoogleResults(page, limit = 10) {
  return page.$$eval("#rso .g", (nodes, lim) => {
    /**
     * @param {string | null} raw
     * @returns {string | null}
     */
    function hrefToUrl(raw) {
      if (!raw) return null;
      const trimmed = raw.trim();

      if (trimmed.startsWith("/url")) {
        const qi = trimmed.indexOf("?");
        if (qi === -1) return null;
        try {
          const params = new URLSearchParams(trimmed.slice(qi + 1));
          const target =
            params.get("q") || params.get("url") || params.get("u");
          if (!target) return null;
          return decodeURIComponent(target.replace(/\+/g, "%20"));
        } catch {
          return null;
        }
      }

      if (/^https?:\/\//i.test(trimmed)) {
        try {
          const u = new URL(trimmed);
          const host = u.hostname.toLowerCase();
          if (
            host === "accounts.google.com" ||
            host.endsWith(".google.com") ||
            host.endsWith(".gstatic.com")
          ) {
            return null;
          }
          return trimmed;
        } catch {
          return null;
        }
      }
      return null;
    }

    /**
     * @param {Element} container
     * @returns {string | null}
     */
    function findLinkHref(container) {
      const anchors = [...container.querySelectorAll("a[href]")];
      for (const a of anchors) {
        const h = hrefToUrl(a.getAttribute("href") || "");
        if (!h) continue;
        if (a.querySelector("h3") || (a.textContent || "").trim().length >= 8) {
          return h;
        }
      }
      for (const a of anchors) {
        const h = hrefToUrl(a.getAttribute("href") || "");
        if (h) return h;
      }
      return null;
    }

    /**
     * @param {Element} container
     * @param {string} titleText
     * @returns {string}
     */
    function findDescription(container, titleText) {
      const selectors = [
        ".VwiC3b",
        ".s .st",
        ".IsZvec",
        ".lyLwlc",
        ".UzHFIf",
        ".s",
      ];
      let description = "";

      for (const sel of selectors) {
        const el = container.querySelector(sel);
        const text =
          el?.textContent?.replace(/\s+/g, " ").trim().replace(/^·\s*/, "") ??
          "";
        if (text) {
          description = text;
          break;
        }
      }

      if (titleText && description.startsWith(titleText)) {
        description = description.slice(titleText.length).trim();
      }
      description = description.replace(/^[-–—:·]\s*/, "").trim();
      return description;
    }

    /** @type {{ title: string; link: string; description: string }[]} */
    const out = [];
    const seenLinks = new Set();

    for (let i = 0; i < nodes.length && out.length < lim; i++) {
      const node = nodes[i];
      const heading = node.querySelector("h3");
      if (!heading) continue;

      const title =
        heading.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const link = findLinkHref(node);

      if (!title || !link || seenLinks.has(link)) continue;
      seenLinks.add(link);

      const description = findDescription(node, title);
      out.push({ title, link, description });
    }

    return out;
  }, limit);
}

module.exports = {
  googleSearchUrl,
  waitForOrganicResultsLoaded,
  extractTopGoogleResults,
};
