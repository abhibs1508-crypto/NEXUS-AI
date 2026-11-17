import { env } from '../../../config/env';
import { logger } from '../../../core/logger/logger';

export interface QdrantConnectionStatus {
  isConnected: boolean;
  url: string;
  version?: string;
  isCloud: boolean;
}

export class QdrantService {
  private readonly url: string;
  private readonly apiKey: string;

  constructor(url?: string, apiKey?: string) {
    this.url = (url ?? env.QDRANT_URL).replace(/\/+$/, '');
    this.apiKey = apiKey ?? env.QDRANT_API_KEY ?? '';
  }

  public getUrl(): string {
    return this.url;
  }

  public getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (this.apiKey) {
      headers['api-key'] = this.apiKey;
    }
    return headers;
  }

  public async checkConnection(): Promise<QdrantConnectionStatus> {
    const isCloud = this.url.includes('cloud.qdrant.io') || Boolean(this.apiKey);
    try {
      const response = await fetch(`${this.url}/collections`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        return {
          isConnected: false,
          url: this.url,
          isCloud,
        };
      }

      return {
        isConnected: true,
        url: this.url,
        isCloud,
      };
    } catch (error) {
      logger.warn(`Qdrant connection check failed at ${this.url}: ${(error as Error).message}`);
      return {
        isConnected: false,
        url: this.url,
        isCloud,
      };
    }
  }
}
