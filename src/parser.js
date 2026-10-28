/**
 * HTML Product Data Extractor
 * Uses resilient regex-based and DOM-compatible patterns to extract data from any web page.
 */

export class ProductParser {
  constructor(config = {}) {
    this.selectors = config.selectors || {};
    this.categoryMapping = config.categoryMapping || {};
  }

  /**
   * Strips HTML tags and decodes common HTML entities
   */
  cleanText(raw) {
    if (!raw) return '';
    return raw
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Resolves relative URLs to absolute URLs
   */
  resolveUrl(href, baseUrl) {
    try {
      return new URL(href, baseUrl).href;
    } catch {
      return href;
    }
  }

  /**
   * Extracts text matching an array of regex patterns or fallback selectors
   */
  extractFirstMatch(html, patterns) {
    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        const cleaned = this.cleanText(match[1]);
        if (cleaned) return cleaned;
      }
    }
    return '';
  }

  /**
   * Parses an HTML string and returns raw extracted product fields
   */
  parse(html, pageUrl) {
    // 1. Title Extraction
    const title = this.extractFirstMatch(html, [
      /<h1[^>]*class="[^"]*product-title[^"]*"[^>]*>(.*?)<\/h1>/is,
      /<h1[^>]*class="[^"]*entry-title[^"]*"[^>]*>(.*?)<\/h1>/is,
      /<h1[^>]*class="[^"]*product_title[^"]*"[^>]*>(.*?)<\/h1>/is,
      /<h1[^>]*itemprop="name"[^>]*>(.*?)<\/h1>/is,
      /<h1[^>]*>(.*?)<\/h1>/is,
      /<meta property="og:title" content="([^"]+)"/i
    ]);

    // 2. Price Extraction
    const currentPriceRaw = this.extractFirstMatch(html, [
      /<span[^>]*class="[^"]*price-current[^"]*"[^>]*>(.*?)<\/span>/is,
      /<ins[^>]*>.*?<span[^>]*class="[^"]*amount[^"]*"[^>]*>(.*?)<\/span>.*?<\/ins>/is,
      /<span[^>]*class="[^"]*amount[^"]*"[^>]*>(.*?)<\/span>/is,
      /<meta property="product:price:amount" content="([^"]+)"/i,
      /<span[^>]*itemprop="price"[^>]*content="([^"]+)"/i,
      /<span[^>]*itemprop="price"[^>]*>(.*?)<\/span>/is
    ]);

    const oldPriceRaw = this.extractFirstMatch(html, [
      /<del[^>]*>.*?<span[^>]*class="[^"]*amount[^"]*"[^>]*>(.*?)<\/span>.*?<\/del>/is,
      /<span[^>]*class="[^"]*price-old[^"]*"[^>]*>(.*?)<\/span>/is,
      /<span[^>]*class="[^"]*regular-price[^"]*"[^>]*>(.*?)<\/span>/is,
      /<del[^>]*>(.*?)<\/del>/is
    ]);

    // 3. Brand Extraction
    const brand = this.extractFirstMatch(html, [
      /<span[^>]*itemprop="brand"[^>]*>(.*?)<\/span>/is,
      /<meta property="product:brand" content="([^"]+)"/i,
      /<div[^>]*class="[^"]*product-brand[^"]*"[^>]*>(.*?)<\/div>/is,
      /<span[^>]*class="[^"]*brand[^"]*"[^>]*>(.*?)<\/span>/is,
      /<th>Marque<\/th>\s*<td>(.*?)<\/td>/is,
      /<th>Brand<\/th>\s*<td>(.*?)<\/td>/is
    ]);

    // 4. SKU / Reference
    const sku = this.extractFirstMatch(html, [
      /<span[^>]*itemprop="sku"[^>]*>(.*?)<\/span>/is,
      /<span[^>]*class="[^"]*sku[^"]*"[^>]*>(.*?)<\/span>/is,
      /<meta property="product:retailer_item_id" content="([^"]+)"/i,
      /<th>R&eacute;f&eacute;rence<\/th>\s*<td>(.*?)<\/td>/is,
      /<th>SKU<\/th>\s*<td>(.*?)<\/td>/is
    ]);

    // 5. Category Breadcrumbs
    const categoryRaw = this.extractFirstMatch(html, [
      /<nav[^>]*class="[^"]*breadcrumb[^"]*"[^>]*>(.*?)<\/nav>/is,
      /<div[^>]*class="[^"]*breadcrumb[^"]*"[^>]*>(.*?)<\/div>/is,
      /<ul[^>]*class="[^"]*breadcrumb[^"]*"[^>]*>(.*?)<\/ul>/is
    ]);

    // 6. Description
    let description = this.extractFirstMatch(html, [
      /<div[^>]*id="tab-description"[^>]*>(.*?)<\/div>/is,
      /<div[^>]*class="[^"]*product-description[^"]*"[^>]*>(.*?)<\/div>/is,
      /<div[^>]*itemprop="description"[^>]*>(.*?)<\/div>/is,
      /<meta property="og:description" content="([^"]+)"/i
    ]);
    if (!description) {
      description = this.extractFirstMatch(html, [/<meta name="description" content="([^"]+)"/i]);
    }

    // 7. Gallery Images
    const images = [];
    const imgMatches = html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi);
    for (const match of imgMatches) {
      const src = match[1];
      if (
        src &&
        !src.includes('avatar') &&
        !src.includes('logo') &&
        !src.includes('icon') &&
        !src.includes('.gif') &&
        (src.includes('/product') || src.includes('/upload') || src.includes('/media') || src.includes('/wp-content'))
      ) {
        const fullUrl = this.resolveUrl(src, pageUrl);
        if (!images.includes(fullUrl)) {
          images.push(fullUrl);
        }
      }
    }

    // Also check OpenGraph image tag
    const ogImageMatch = html.match(/<meta property="og:image" content="([^"]+)"/i);
    if (ogImageMatch && ogImageMatch[1]) {
      const ogImg = this.resolveUrl(ogImageMatch[1], pageUrl);
      if (!images.includes(ogImg)) {
        images.unshift(ogImg);
      }
    }

    // 8. Technical Specifications Table
    const specs = [];
    const tableMatch = html.match(/<table[^>]*class="[^"]*(?:specs|attributes|technical)[^"]*"[^>]*>(.*?)<\/table>/is) ||
                       html.match(/<table[^>]*>(.*?)<\/table>/is);
    if (tableMatch && tableMatch[1]) {
      const rowMatches = tableMatch[1].matchAll(/<tr[^>]*>\s*<t[hd][^>]*>(.*?)<\/t[hd]>\s*<td[^>]*>(.*?)<\/td>\s*<\/tr>/gis);
      for (const row of rowMatches) {
        const key = this.cleanText(row[1]);
        const val = this.cleanText(row[2]);
        if (key && val && key.length < 50 && val.length < 300) {
          specs.push({ key, value: val });
        }
      }
    }

    // 9. Stock status
    const inStock = !html.includes('out-of-stock') &&
                    !html.includes('rupture de stock') &&
                    !html.includes('en rupture');

    return {
      title,
      priceRaw: currentPriceRaw,
      oldPriceRaw,
      brand,
      sku,
      categoryRaw,
      description,
      images,
      specs,
      inStock,
      url: pageUrl
    };
  }
}
