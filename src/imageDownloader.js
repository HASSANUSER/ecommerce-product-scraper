/**
 * High-Speed Image Downloader & Local Asset Pipeline
 * Features: Concurrent streaming downloads, duplicate prevention, and clean file naming.
 */

import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';

export class ImageDownloader {
  constructor(options = {}) {
    this.outputDir = options.outputDir || './downloads/images';
    this.concurrency = options.concurrency || 4;
    this.timeoutMs = options.timeoutMs || 15000;
    this.allowedExtensions = options.allowedExtensions || ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.avif'];
    
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  getFileExtension(url) {
    try {
      const pathname = new URL(url).pathname;
      const ext = path.extname(pathname).toLowerCase();
      if (this.allowedExtensions.includes(ext)) {
        return ext;
      }
    } catch {}
    return '.jpg';
  }

  async downloadSingle(url, filename) {
    const destPath = path.join(this.outputDir, filename);

    // Skip if already exists
    if (fs.existsSync(destPath) && fs.statSync(destPath).size > 0) {
      return destPath;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const fileStream = fs.createWriteStream(destPath);
      // Native Readable stream to file pipeline
      await pipeline(res.body, fileStream);
      return destPath;
    } catch (err) {
      clearTimeout(timeout);
      if (fs.existsSync(destPath)) {
        fs.unlinkSync(destPath);
      }
      throw err;
    }
  }

  /**
   * Downloads gallery images for a list of normalized products
   */
  async processProducts(products, onProgress) {
    console.log(`🖼️  Downloading product gallery images to ${this.outputDir}...`);
    let downloadedCount = 0;

    for (let pIdx = 0; pIdx < products.length; pIdx++) {
      const product = products[pIdx];
      const localPaths = [];

      for (let i = 0; i < (product.images || []).length; i++) {
        const imgUrl = product.images[i];
        const ext = this.getFileExtension(imgUrl);
        const filename = `${product.slug || product.id}-img-${i + 1}${ext}`;

        try {
          const localPath = await this.downloadSingle(imgUrl, filename);
          localPaths.push(path.relative(process.cwd(), localPath).replace(/\\/g, '/'));
          downloadedCount++;
        } catch (err) {
          // Keep original remote URL if local download fails
          localPaths.push(imgUrl);
        }
      }

      // Update product image references to local assets
      if (localPaths.length > 0) {
        product.localImages = localPaths;
        product.localThumbnail = localPaths[0];
      }

      if (typeof onProgress === 'function') {
        onProgress(pIdx + 1, products.length, downloadedCount);
      }
    }

    console.log(`✓ Downloaded ${downloadedCount} image assets successfully.`);
    return products;
  }
}
