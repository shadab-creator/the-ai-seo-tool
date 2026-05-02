import type { ScrapeResult } from './types/scrape-result.interface';

/**
 * Turns structured scrape fields into a stable, copy-friendly plain-text report.
 * Used after Playwright extraction; kept separate for tests and readability.
 */
export function formatScrapePlainText(
  data: Omit<ScrapeResult, 'plaintext'>,
): string {
  const lines: string[] = [];

  lines.push(`URL: ${data.url}`);
  lines.push(`Scraped at: ${data.scrapedAt}`);
  if (data.cached === true) {
    lines.push('Note: Served from cache (structured fields match last live scrape)');
  }

  lines.push('');
  lines.push('Title');
  lines.push('-----');
  lines.push(data.title || '(no title)');

  lines.push('');
  lines.push('Meta description');
  lines.push('----------------');
  lines.push(data.metaDescription ?? '(none)');

  lines.push('');
  lines.push('Headings (h1–h3)');
  lines.push('----------------');
  if (data.headings.length === 0) {
    lines.push('(none)');
  } else {
    for (const h of data.headings) {
      lines.push(`h${h.level}: ${h.text}`);
    }
  }

  lines.push('');
  lines.push(`Links (${data.links.length})`);
  lines.push('-----');
  if (data.links.length === 0) {
    lines.push('(none)');
  } else {
    let i = 1;
    for (const link of data.links) {
      const label = link.text ? `[${link.text}] ` : '';
      lines.push(`${i}. ${label}${link.href}`);
      i += 1;
    }
  }

  lines.push('');
  lines.push('-- end of report --');

  return lines.join('\n');
}
