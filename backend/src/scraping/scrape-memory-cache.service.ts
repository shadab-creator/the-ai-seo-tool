import { Injectable } from '@nestjs/common';

import { formatScrapePlainText } from './format-scrape-plaintext';

import type { ScrapeResult } from './types/scrape-result.interface';

interface Entry {
  value: ScrapeResult;
  /** epoch ms until invalid */
  expiresAt: number;
}

/**
 * Lightweight in-memory cache with TTL per entry & max size cap.
 * For production, swap for Redis-backed storage.
 */
@Injectable()
export class ScrapeMemoryCacheService {
  private readonly store = new Map<string, Entry>();
  private insertionOrder: string[] = [];

  get(key: string): ScrapeResult | undefined {
    const row = this.store.get(key);
    if (!row) return undefined;
    if (Date.now() > row.expiresAt) {
      this.invalidate(key);
      return undefined;
    }
    const stored = row.value;
    const plaintext = formatScrapePlainText({
      url: stored.url,
      title: stored.title,
      metaDescription: stored.metaDescription,
      headings: stored.headings,
      links: stored.links,
      scrapedAt: stored.scrapedAt,
      cached: true,
    });
    const copy: ScrapeResult = {
      ...stored,
      cached: true,
      plaintext,
    };
    return copy;
  }

  set(key: string, payload: ScrapeResult, ttlMs: number, maxEntries: number) {
    const expiresAt = Date.now() + ttlMs;

    /* Evict LRU-ish when oversized */
    if (!this.store.has(key) && this.store.size >= maxEntries) {
      const oldestKey = this.insertionOrder.shift();
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    if (!this.store.has(key)) {
      this.insertionOrder.push(key);
    }

    /* Strip cached flag from stored body */
    const { cached: _omit, ...rest } = payload;
    this.store.set(key, {
      value: {
        ...rest,
        scrapedAt: payload.scrapedAt,
      },
      expiresAt,
    });
  }

  invalidate(key: string) {
    this.store.delete(key);
    this.insertionOrder = this.insertionOrder.filter((k) => k !== key);
  }

  purgeExpired() {
    const now = Date.now();
    const keys = [...this.store.keys()];
    for (const k of keys) {
      const row = this.store.get(k);
      if (row !== undefined && now > row.expiresAt) {
        this.invalidate(k);
      }
    }
  }
}
