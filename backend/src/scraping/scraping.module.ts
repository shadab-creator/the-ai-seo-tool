import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PageScraperService } from './page-scraper.service';
import { ScrapeMemoryCacheService } from './scrape-memory-cache.service';
import { ScrapingController } from './scraping.controller';
import { ScrapingService } from './scraping.service';

@Module({
  imports: [ConfigModule],
  controllers: [ScrapingController],
  providers: [ScrapingService, PageScraperService, ScrapeMemoryCacheService],
})
export class ScrapingModule {}
