import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { chromium } from 'playwright';

import { formatScrapePlainText } from './format-scrape-plaintext';

import type { HeadingItem, LinkItem, ScrapeResult } from './types/scrape-result.interface';

/** Low-level scraping with Playwright (headless Chromium). Separated so services may swap implementations. */
@Injectable()
export class PageScraperService {
  private readonly logger = new Logger(PageScraperService.name);

  constructor(private readonly config: ConfigService) {}

  /** Navigates to `canonicalUrl`, extracts structured data, always closes browser. */
  async scrape(canonicalUrl: string): Promise<ScrapeResult> {
    const timeout = this.config.get<number>('SCRAPE_TIMEOUT_MS', 45_000);
    let browser;

    try {
      browser = await chromium.launch({
        headless: true,
      });

      const context = await browser.newContext({
        locale: 'en-US',
      });
      const page = await context.newPage();

      const response = await page.goto(canonicalUrl, {
        waitUntil: 'domcontentloaded',
        timeout,
      });

      if (response && response.status() >= 400) {
        throw new Error(
          `HTTP ${response.status()} when loading URL (may block automation)`,
        );
      }

      const title = await page.title().catch(() => '');

      let metaDescription: string | null = null;
      try {
        const raw = await page.$eval(
          'meta[name="description"]',
          (el: Element) => el.getAttribute('content') ?? '',
        );
        const trimmed = raw.trim();
        metaDescription = trimmed.length > 0 ? trimmed : null;
      } catch {
        metaDescription = null;
      }

      const headingRows = await page.$$eval('h1, h2, h3', (elements) =>
        elements
          .map((el) => {
            const lvl = Number.parseInt(el.tagName[1] ?? '0', 10);
            const text = el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
            return { lvl, text };
          })
          .filter(
            (h) =>
              h.text.length > 0 && (h.lvl === 1 || h.lvl === 2 || h.lvl === 3),
          ),
      );

      const headingItems: HeadingItem[] = headingRows.map((h) => ({
        level: h.lvl as 1 | 2 | 3,
        text: h.text,
      }));

      const rawLinks = await page.$$eval(
        'a[href]',
        (anchors: HTMLElement[], base: string) => {
          const collected: { href: string; text: string }[] = [];
          for (const anchor of anchors) {
            const a = anchor as HTMLAnchorElement;
            const attr = a.getAttribute('href')?.trim();
            if (!attr) continue;
            let href = '';
            try {
              href = new URL(attr, base).href;
            } catch {
              continue;
            }
            if (!/^https?:\/\//i.test(href)) continue;
            const text = a.innerText.replace(/\s+/g, ' ').trim().slice(0, 512);
            collected.push({ href, text });
          }
          return collected;
        },
        canonicalUrl,
      );

      const deduped: LinkItem[] = [];
      const seen = new Set<string>();
      for (const row of rawLinks) {
        if (seen.has(row.href)) continue;
        seen.add(row.href);
        deduped.push(row);
      }

      const base: Omit<ScrapeResult, 'plaintext'> = {
        url: canonicalUrl,
        title: title.trim(),
        metaDescription,
        headings: headingItems,
        links: deduped,
        scrapedAt: new Date().toISOString(),
        cached: false,
      };

      const plaintext = formatScrapePlainText(base);

      return {
        ...base,
        plaintext,
      };
    } catch (err) {
      if (
        err &&
        typeof err === 'object' &&
        'name' in err &&
        (err as { name: string }).name === 'TimeoutError'
      ) {
        this.logger.warn(`Timeout scraping ${canonicalUrl}`);
        throw new Error(
          `Navigation or DOM timed out after ${timeout} ms (blocked or heavy page?)`,
        );
      }
      this.logger.warn(
        err instanceof Error ? err.message : 'Unknown scrape failure',
      );
      throw err;
    } finally {
      await browser?.close().catch(() => undefined);
    }
  }
}
