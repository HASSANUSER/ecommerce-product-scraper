#!/usr/bin/env node
/**
 * Universal E-Commerce Product Scraper & Pipeline CLI
 */

import fs from 'fs';
import path from 'path';
import defaultConfig from '../config/default.config.js';
import { Crawler } from './crawler.js';
import { ProductParser } from './parser.js';
import { ProductNormalizer } from './normalizer.js';
import { ImageDownloader } from './imageDownloader.js';
import { Exporters } from './exporters.js';

function printBanner() {
  console.log(`
===================================================================
     UNIVERSAL E-COMMERCE PRODUCT SCRAPER & DATA PIPELINE
===================================================================
`);
}

function printHelp() {
  printBanner();
  console.log(`
Usage:
  node src/index.js [options]

Options:
  --url <url>                Single product or catalog URL to scrape
  --file <path>              Path to a text file containing URLs (one per line)
  --output <dir>             Custom output directory (default: ./output)
  --images <boolean>         Download gallery images locally (default: true)
  --format <json|csv|all>    Export format (default: all)
  --concurrency <number>     Max concurrent requests (default: 3)
  --delay <ms>               Delay between requests in ms (default: 1200)
  --help                     Display this help message

Examples:
  node src/index.js --url "https://demo-store.org/products/sample-item"
  node src/index.js --file "examples/catalog-urls.example.txt" --format json
  node src/index.js --file "urls.txt" --images false --output "./my-export"
`);
}

function parseCliArgs(args) {
  const options = {
    url: null,
    file: null,
    output: defaultConfig.export.outputDir,
    images: defaultConfig.images.downloadLocally,
    format: 'all',
    concurrency: defaultConfig.crawler.maxConcurrency,
    delay: defaultConfig.crawler.delayBetweenRequestsMs
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }
    if (arg === '--url' && args[i + 1]) options.url = args[++i];
    if (arg === '--file' && args[i + 1]) options.file = args[++i];
    if (arg === '--output' && args[i + 1]) options.output = args[++i];
    if (arg === '--images' && args[i + 1]) options.images = args[++i] === 'true';
    if (arg === '--format' && args[i + 1]) options.format = args[++i].toLowerCase();
    if (arg === '--concurrency' && args[i + 1]) options.concurrency = parseInt(args[++i], 10);
    if (arg === '--delay' && args[i + 1]) options.delay = parseInt(args[++i], 10);
  }

  return options;
}

async function main() {
  const options = parseCliArgs(process.argv.slice(2));

  // Collect target URLs
  const targetUrls = [];

  if (options.url) {
    targetUrls.push(options.url);
  } else if (options.file) {
    const filePath = path.resolve(process.cwd(), options.file);
    if (!fs.existsSync(filePath)) {
      console.error(`❌ File not found: ${filePath}`);
      process.exit(1);
    }
    const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
    for (const line of lines) {
      const clean = line.trim();
      if (clean && !clean.startsWith('#') && clean.startsWith('http')) {
        targetUrls.push(clean);
      }
    }
  } else {
    printHelp();
    console.log('ℹ️  No URL or file specified. Running demonstration with sample mock data...\n');
    targetUrls.push('https://demo-ecommerce.org/sample-product');
  }

  printBanner();
  console.log(`🎯 Targets queued: ${targetUrls.length} URL(s)`);
  console.log(`⚡ Concurrency: ${options.concurrency}`);
  console.log(`⏳ Request delay: ${options.delay}ms`);
  console.log(`📁 Output folder: ${options.output}\n`);

  // Initialize pipeline components
  const crawler = new Crawler({
    ...defaultConfig.crawler,
    maxConcurrency: options.concurrency,
    delayBetweenRequestsMs: options.delay
  });

  const parser = new ProductParser(defaultConfig);
  const normalizer = new ProductNormalizer(defaultConfig.categoryMapping);
  const exporters = new Exporters(options.output);

  const normalizedProducts = [];

  // Crawl & Parse Batch
  console.log('🚀 Step 1/3: Crawling and parsing product pages...');
  await crawler.crawlBatch(targetUrls, async (pageData, current, total) => {
    console.log(`  [${current}/${total}] Fetched: ${pageData.url}`);
    const rawData = parser.parse(pageData.html, pageData.url);
    const product = normalizer.normalize(rawData);
    normalizedProducts.push(product);
  });

  console.log(`\n✓ Successfully parsed ${normalizedProducts.length} product(s).\n`);

  // Step 2: Image Pipeline (if enabled)
  if (options.images && normalizedProducts.length > 0) {
    console.log('🖼️  Step 2/3: Processing image assets...');
    const downloader = new ImageDownloader({
      ...defaultConfig.images,
      outputDir: path.join(options.output, 'images')
    });
    await downloader.processProducts(normalizedProducts);
    console.log('✓ Image asset pipeline completed.\n');
  } else {
    console.log('⏭️  Step 2/3: Image downloading skipped.\n');
  }

  // Step 3: Export Data
  console.log('💾 Step 3/3: Exporting data...');
  if (options.format === 'json' || options.format === 'all') {
    exporters.toJson(normalizedProducts, defaultConfig.export.jsonFilename);
  }
  if (options.format === 'csv' || options.format === 'all') {
    exporters.toCsv(normalizedProducts, defaultConfig.export.csvFilename);
  }

  console.log(`\n🎉 Pipeline complete! Results saved in: ${options.output}\n`);
}

main().catch((err) => {
  console.error('❌ Pipeline error:', err);
  process.exit(1);
});
