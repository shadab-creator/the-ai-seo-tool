import { formatScrapePlainText } from './format-scrape-plaintext';

describe('formatScrapePlainText', () => {
  it('includes headings and links sections', () => {
    const out = formatScrapePlainText({
      url: 'https://example.com',
      title: 'Example',
      metaDescription: 'A demo',
      headings: [{ level: 1, text: 'Welcome' }],
      links: [{ href: 'https://example.com/other', text: 'Other' }],
      scrapedAt: '2026-05-01T12:00:00.000Z',
      cached: false,
    });
    expect(out).toContain('URL: https://example.com');
    expect(out).toContain('h1: Welcome');
    expect(out).toContain('[Other] https://example.com/other');
    expect(out).toContain('-- end of report --');
  });
});
