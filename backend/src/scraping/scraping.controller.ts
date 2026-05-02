import { Body, Controller, Post } from '@nestjs/common';

import { ScrapeRequestDto } from './dto/scrape-request.dto';
import type { ScrapeResult } from './types/scrape-result.interface';
import { ScrapingService } from './scraping.service';

/** REST surface for the scraping orchestration pipeline. */
@Controller('scraping')
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  /**
   * Scrape remote page structure (title, meta description, headings, links).
   * Rate-limited globally via Nest Throttler.
   */
  @Post()
  async scrape(@Body() body: ScrapeRequestDto): Promise<ScrapeResult> {
    return this.scrapingService.scrapeWebsite(body);
  }
}
