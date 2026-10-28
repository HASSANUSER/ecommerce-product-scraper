/**
 * HTTP Crawler & Network Fetcher
 * Features: Rate limiting, exponential backoff retries, customizable headers, and timeouts.
 */

export class Crawler {
  constructor(config = {}) {
    this.config = config;
    this.concurrency = config.maxConcurrency || 3;
    this.delayMs = config.delayBetweenRequestsMs || 1000;
    this.timeoutMs = config.timeoutMs || 20000;
    this.maxRetries = config.maxRetries || 3;
    this.headers = config.headers || {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    };
  }

  async sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Fetches an HTML page with automatic retry and timeout
   */
  async fetchPage(url, attempt = 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: this.headers,
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      return { url, html, status: response.status };
    } catch (err) {
      clearTimeout(timeout);
      if (attempt <= this.maxRetries) {
        const backoff = this.delayMs * Math.pow(2, attempt);
        console.warn(`⚠️  [Fetch Retry ${attempt}/${this.maxRetries}] ${url} - ${err.message}. Retrying in ${backoff}ms...`);
        await this.sleep(backoff);
        return this.fetchPage(url, attempt + 1);
      }
      throw new Error(`Failed to fetch ${url} after ${this.maxRetries} attempts: ${err.message}`);
    }
  }

  /**
   * Crawls a list of URLs with concurrency control and delays
   */
  async crawlBatch(urls, onPageFetched) {
    const results = [];
    const queue = [...urls];
    const total = urls.length;
    let completed = 0;

    const worker = async () => {
      while (queue.length > 0) {
        const url = queue.shift();
        if (!url) break;

        try {
          const res = await this.fetchPage(url);
          completed++;
          if (typeof onPageFetched === 'function') {
            await onPageFetched(res, completed, total);
          }
          results.push(res);
        } catch (err) {
          completed++;
          console.error(`❌ [${completed}/${total}] Failed: ${url} -> ${err.message}`);
        }

        if (this.delayMs > 0 && queue.length > 0) {
          await this.sleep(this.delayMs);
        }
      }
    };

    const workers = Array.from({ length: Math.min(this.concurrency, urls.length) }, () => worker());
    await Promise.all(workers);
    return results;
  }
}
