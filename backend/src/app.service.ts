import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  /** Lightweight health payload for probing deployment readiness */
  getHealthPayload() {
    return {
      status: 'ok',
      service: 'scraper-api',
      uptimeSec: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
