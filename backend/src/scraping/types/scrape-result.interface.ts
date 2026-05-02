/**
 * Structured payload returned to the client after a successful scrape.
 */
export interface HeadingItem {
  level: 1 | 2 | 3;
  text: string;
}

export interface LinkItem {
  href: string;
  text: string;
}

export interface ScrapeResult {
  url: string;
  title: string;
  metaDescription: string | null;
  headings: HeadingItem[];
  links: LinkItem[];
  scrapedAt: string;
  /** Human-readable report (derived from structured fields above) */
  plaintext: string;
  /** True when this response was served from in-memory cache */
  cached?: boolean;
}
