/**
 * Data Normalizer
 * Standardizes extracted data into a clean, uniform schema suitable for any modern e-commerce platform.
 */

export class ProductNormalizer {
  constructor(categoryMap = {}) {
    this.categoryMap = categoryMap;
  }

  /**
   * Cleans numeric price strings (handles multiple currencies and formats)
   * e.g., "7 499,00 DH", "$1,299.99", "1299 €" -> 1299.99
   */
  parsePrice(rawStr) {
    if (typeof rawStr === 'number') return rawStr;
    if (!rawStr) return 0;
    const cleanStr = rawStr
      .replace(/[^0-9.,]/g, '')
      .replace(/\s+/g, '')
      .replace(',', '.');

    // Handle formats with multiple decimals like "1.299.00"
    const parts = cleanStr.split('.');
    if (parts.length > 2) {
      const decimals = parts.pop();
      const integers = parts.join('');
      const val = parseFloat(`${integers}.${decimals}`);
      return isNaN(val) ? 0 : val;
    }

    const val = parseFloat(cleanStr);
    return isNaN(val) ? 0 : Math.round(val * 100) / 100;
  }

  /**
   * Generates a URL-friendly slug from string
   */
  slugify(text) {
    if (!text) return '';
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /**
   * Resolves category to standard canonical taxonomy
   */
  resolveCategory(rawCategory, title = '') {
    const combined = `${rawCategory || ''} ${title || ''}`.toLowerCase();
    for (const [needle, canonical] of Object.entries(this.categoryMap)) {
      if (combined.includes(needle.toLowerCase())) {
        return canonical;
      }
    }
    return 'general';
  }

  /**
   * Transforms raw parser output into canonical product schema
   */
  normalize(raw) {
    const id = raw.sku || `prod-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const price = this.parsePrice(raw.priceRaw);
    const originalPrice = raw.oldPriceRaw ? this.parsePrice(raw.oldPriceRaw) : null;
    const category = this.resolveCategory(raw.categoryRaw, raw.title);

    let discountPercent = null;
    if (originalPrice && originalPrice > price && price > 0) {
      discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);
    }

    return {
      id,
      name: raw.title || 'Untitled Product',
      slug: this.slugify(raw.title || id),
      price,
      originalPrice: (originalPrice && originalPrice > price) ? originalPrice : null,
      discountPercent,
      brand: raw.brand || 'Generic',
      category,
      sku: raw.sku || id,
      inStock: Boolean(raw.inStock),
      thumbnail: (raw.images && raw.images[0]) || '',
      images: Array.isArray(raw.images) ? raw.images : [],
      description: raw.description || '',
      specs: Array.isArray(raw.specs) ? raw.specs : [],
      sourceUrl: raw.url,
      scrapedAt: new Date().toISOString()
    };
  }
}
