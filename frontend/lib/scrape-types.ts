/**
 * Mirrors backend `ScrapeResult` for type-safe fetch on the client.
 */
export type HeadingItem = {
  level: 1 | 2 | 3;
  text: string;
};

export type LinkItem = {
  href: string;
  text: string;
};

export type ScrapeResult = {
  url: string;
  title: string;
  metaDescription: string | null;
  headings: HeadingItem[];
  links: LinkItem[];
  scrapedAt: string;
  /** Human-readable report (same derivation as backend plaintext) */
  plaintext: string;
  cached?: boolean;
};
