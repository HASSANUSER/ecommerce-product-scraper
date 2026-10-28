/**
 * Data Exporters
 * Exports normalized products into standard production-ready JSON and CSV formats.
 */

import fs from 'fs';
import path from 'path';

export class Exporters {
  constructor(outputDir = './output') {
    this.outputDir = outputDir;
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * Exports product array to formatted JSON
   */
  toJson(products, filename = 'products.json') {
    const fullPath = path.join(this.outputDir, filename);
    fs.writeFileSync(fullPath, JSON.stringify(products, null, 2), 'utf-8');
    console.log(`💾 [JSON Export] Saved ${products.length} products to ${fullPath}`);
    return fullPath;
  }

  /**
   * Exports product array to clean CSV with quotes and delimiter escaping
   */
  toCsv(products, filename = 'products.csv') {
    const fullPath = path.join(this.outputDir, filename);

    if (products.length === 0) {
      fs.writeFileSync(fullPath, '', 'utf-8');
      return fullPath;
    }

    const headers = [
      'id',
      'name',
      'slug',
      'price',
      'originalPrice',
      'discountPercent',
      'brand',
      'category',
      'sku',
      'inStock',
      'thumbnail',
      'images',
      'specs',
      'sourceUrl',
      'scrapedAt'
    ];

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      if (typeof val === 'object') {
        return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
      }
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = [headers.join(',')];

    for (const p of products) {
      const row = [
        escapeCsv(p.id),
        escapeCsv(p.name),
        escapeCsv(p.slug),
        escapeCsv(p.price),
        escapeCsv(p.originalPrice),
        escapeCsv(p.discountPercent),
        escapeCsv(p.brand),
        escapeCsv(p.category),
        escapeCsv(p.sku),
        escapeCsv(p.inStock),
        escapeCsv(p.localThumbnail || p.thumbnail),
        escapeCsv((p.localImages || p.images).join('; ')),
        escapeCsv(p.specs.map(s => `${s.key}: ${s.value}`).join(' | ')),
        escapeCsv(p.sourceUrl),
        escapeCsv(p.scrapedAt)
      ];
      rows.push(row.join(','));
    }

    fs.writeFileSync(fullPath, rows.join('\n'), 'utf-8');
    console.log(`💾 [CSV Export] Saved ${products.length} products to ${fullPath}`);
    return fullPath;
  }
}
