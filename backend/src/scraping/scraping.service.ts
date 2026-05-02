import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ScrapeRequestDto } from './dto/scrape-request.dto';
import { PageScraperService } from './page-scraper.service';
import { ScrapeMemoryCacheService } from './scrape-memory-cache.service';
import type { ScrapeResult } from './types/scrape-result.interface';

/**
 * Coordinates caching, scraping, normalization, and predictable HTTP failures.
 */
@Injectable()
export class ScrapingService {
  private readonly logger = new Logger(ScrapingService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly pageScraper: PageScraperService,
    private readonly cache: ScrapeMemoryCacheService,
  ) {}

  async scrapeWebsite(dto: ScrapeRequestDto): Promise<ScrapeResult> {
    let canonical: string;

    try {
      const parsed = new URL(dto.url.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Only http(s) URLs are allowed');
      }
      canonical = parsed.href;
    } catch {
      throw new HttpException(
        'Malformed or unsupported URL. Use absolute http(s) links.',
        HttpStatus.BAD_REQUEST,
      );
    }

    /* Optional guard against obvious SSRF-style schemes already blocked by ValidationPipe */
    if (/\/\/(localhost|127\.)/i.test(canonical)) {
      this.logger.verbose(`Accepting localhost URL (dev convenience): ${canonical}`);
    }

    if (!dto.skipCache) {
      const cacheTtlMs = this.config.get<number>('CACHE_TTL_MS', 120_000);
      this.cache.purgeExpired();
      const hit = this.cache.get(canonical);
      if (hit) {
        this.logger.verbose(`Cache hit for ${canonical}`);
        return hit;
      }
      const cold = await this.runScraper(canonical);
      const maxEntries = this.config.get<number>('CACHE_MAX_ENTRIES', 500);
      this.cache.set(canonical, cold, cacheTtlMs, maxEntries);
      return cold;
    }

    return this.runScraper(canonical);
  }

  private async runScraper(url: string): Promise<ScrapeResult> {
    try {
      return await this.pageScraper.scrape(url);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unexpected scrape error';

      if (/timed out/i.test(message)) {
        throw new HttpException(message, HttpStatus.GATEWAY_TIMEOUT);
      }

      if (/HTTP \d{3}/.test(message) || /block/i.test(message)) {
        throw new HttpException(message, HttpStatus.BAD_GATEWAY);
      }

      throw new HttpException(message, HttpStatus.BAD_GATEWAY);
    }
  }
}
