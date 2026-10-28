/**
 * Universal Scraper Pipeline Configuration
 * Easily customize selectors, rate limits, and output formats.
 */

export default {
  // Crawler behavior
  crawler: {
    maxConcurrency: 3,
    delayBetweenRequestsMs: 1200,
    timeoutMs: 20000,
    maxRetries: 3,
    followRedirects: true,
    headers: {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9,fr;q=0.8',
      'Cache-Control': 'no-cache',
      'Sec-Ch-Ua': '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
      'Sec-Ch-Ua-Mobile': '?0',
      'Sec-Ch-Ua-Platform': '"Windows"',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    }
  },

  // Media download options
  images: {
    downloadLocally: true,
    outputDir: './downloads/images',
    concurrency: 4,
    timeoutMs: 15000,
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.avif']
  },

  // Data export options
  export: {
    outputDir: './output',
    formats: ['json', 'csv'],
    jsonFilename: 'scraped_products.json',
    csvFilename: 'scraped_products.csv'
  },

  // CSS Selectors for generic e-commerce stores (Shopify, WooCommerce, PrestaShop, Magento, Custom)
  selectors: {
    title: [
      'h1.product-title',
      'h1.entry-title',
      '.product_title',
      'h1[itemprop="name"]',
      'h1',
      '.product-name h1'
    ],
    price: [
      '.price .amount',
      '.price-current',
      '.product-price',
      '[itemprop="price"]',
      '.current-price',
      '.price ins .amount',
      '.product-price-current'
    ],
    originalPrice: [
      'del .amount',
      '.price-old',
      '.regular-price',
      '.was-price',
      '.old-price',
      '.price-strike'
    ],
    sku: [
      '.sku',
      '[itemprop="sku"]',
      '.product-reference',
      '.ref',
      '.product-sku',
      '.model-number'
    ],
    brand: [
      '.product-brand',
      '[itemprop="brand"]',
      '.brand-name',
      '.manufacturer',
      '.vendor',
      '.brand a'
    ],
    category: [
      '.breadcrumb',
      '.breadcrumbs',
      '.product-category',
      '[itemprop="category"]',
      '.cat-links'
    ],
    description: [
      '#tab-description',
      '.product-description',
      '.description',
      '[itemprop="description"]',
      '.product-details-content'
    ],
    images: [
      '.product-gallery img',
      '.product-images img',
      '.woocommerce-product-gallery img',
      'img.main-image',
      '[itemprop="image"]',
      '.photoswipe img'
    ],
    specsTable: [
      '.product-specs table',
      '.specifications-table',
      '#specs table',
      '.technical-specs',
      '.woocommerce-product-attributes',
      '.data-table'
    ]
  },

  // Category normalization rules (keyword matching -> canonical category slug)
  categoryMapping: {
    'laptop': 'laptops',
    'notebook': 'laptops',
    'desktop': 'computers',
    'workstation': 'computers',
    'display': 'monitors',
    'screen': 'monitors',
    'monitor': 'monitors',
    'keyboard': 'peripherals',
    'mouse': 'peripherals',
    'headset': 'audio',
    'headphone': 'audio',
    'speaker': 'audio',
    'soundbar': 'audio',
    'ssd': 'storage',
    'hard drive': 'storage',
    'ram': 'memory',
    'memory': 'memory',
    'cpu': 'processors',
    'gpu': 'graphics-cards',
    'chair': 'furniture',
    'desk': 'furniture',
    'cable': 'accessories',
    'adapter': 'accessories'
  }
};
