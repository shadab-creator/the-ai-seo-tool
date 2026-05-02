import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Incoming body for POST /api/scraping
 * Validates http(s) URLs and rejects absurdly long strings early.
 */
export class ScrapeRequestDto {
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
    require_host: true,
    require_tld: false,
    allow_underscores: true,
  })
  @MinLength(8)
  @MaxLength(8192)
  url!: string;

  /** When true (or `"true"` in JSON bodies), skips in-memory caching */
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  skipCache?: boolean;
}
