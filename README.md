# 🛒 Universal E-Commerce Product Scraper & Pipeline

[![Node.js CI](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-green.svg?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge)](https://makeapullrequest.com)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-orange.svg?style=for-the-badge)](https://nodejs.org/)

A modular, high-speed product crawler, data normalizer, and media pipeline designed to scrape any e-commerce catalog into structured **JSON** and **CSV** datasets. Built with zero required native compilation dependencies and native Node.js 18+ streams for seamless cross-platform execution.

---

## 🌟 Key Features

- **Multi-Platform Support**: Built-in CSS and regex presets for **Shopify**, **WooCommerce**, **PrestaShop**, **Magento**, and generic HTML stores.
- **Smart Data Extraction**:
  - Title, SKU, and Reference codes
  - Current price, original price, and automatic discount calculation
  - Brand and manufacturer detection
  - Breadcrumb and category classification
  - Technical specifications table (Key / Value pairs)
  - Full product description and meta information
- **Asset Pipeline**: Streams and downloads full-resolution product gallery images locally with deduplication and concurrency limits.
- **Data Normalization**: Cleans whitespace, handles multi-currency pricing formats, generates URL-safe slugs, and standardizes categories.
- **Dual Export Formats**: Exports simultaneously to structured **JSON** (ready for database insertion) and clean **CSV** (for Excel/Google Sheets).
- **Zero-Lock-in & Standalone**: Operates out of the box in **any workspace or environment** without vendor lock-in.

---

## 📁 What Does a Professional GitHub Repository Look Like?

A high-quality, open-source GitHub repository adheres to standardized folder structures and community conventions. Here is the architecture of this repository and an explanation of each component:

```
ecommerce-product-scraper/
│
├── .github/                      # GitHub specific configurations
│   └── workflows/                # GitHub Actions Continuous Integration (CI/CD)
│       └── ci.yml                # Automated test runner across Node.js versions
│
├── src/                          # Source code directory (modular architecture)
│   ├── index.js                  # CLI entry point and argument parsing
│   ├── crawler.js                # HTTP fetcher, rate-limiter, and retry backoff
│   ├── parser.js                 # HTML parser & element extraction engine
│   ├── normalizer.js             # Data sanitizer, price cleaner & schema builder
│   ├── imageDownloader.js        # Media streaming & local asset downloader
│   └── exporters.js              # Output generators (JSON, CSV, SQL)
│
├── config/                       # User configuration
│   └── default.config.js         # Selectors, headers, timeouts, and category mapping
│
├── examples/                     # Ready-to-run examples and fixtures
│   ├── catalog-urls.example.txt  # Sample batch URL list for crawler
│   └── sample-products.json      # Sample normalized product schema
│
├── downloads/                    # [Generated] Local storage for downloaded media
│   └── images/                   # Product gallery images saved locally
│
├── output/                       # [Generated] Extracted dataset outputs
│   ├── products.json             # Structured JSON data
│   └── products.csv              # Standard CSV dataset
│
├── .env.example                  # Template for environment variables (safe for Git)
├── .gitignore                    # Prevents node_modules, secrets, and temp data from being committed
├── LICENSE                       # Open-source license (MIT)
├── package.json                  # Project metadata, dependencies, and npm scripts
└── README.md                     # Comprehensive project documentation (You are here!)
```

### 💡 Why this structure matters on GitHub:
1. **Separation of Concerns**: Source code (`src/`) is completely separate from configuration (`config/`) and test samples (`examples/`).
2. **Security**: Secrets and downloaded media are kept out of Git via `.gitignore`.
3. **Reproducibility**: `.env.example` provides developers with clear configuration requirements without exposing sensitive keys.
4. **Automation**: `.github/workflows/ci.yml` ensures that every Pull Request or commit is tested automatically.

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- **Node.js**: Version `18.0.0` or higher.
  ```bash
  node -v
  ```

### 2. Clone the Repository
```bash
git clone https://github.com/HASSANUSER/ecommerce-product-scraper.git
cd ecommerce-product-scraper
```

### 3. Install (Zero External Dependencies Required!)
The scraper is built using native Node.js 18+ APIs (`fetch`, streams, `AbortController`), meaning it runs immediately without compiling native binaries:
```bash
npm install
```

---

## 📖 How to Run the Scraper

### Option A: Scrape a Single Product URL
```bash
node src/index.js --url "https://store.example.com/products/gaming-keyboard"
```

### Option B: Scrape a Batch of URLs from a File
Create a text file (`urls.txt`) containing one URL per line:
```bash
node src/index.js --file "examples/catalog-urls.example.txt"
```

### Option C: Custom Options & Formats
```bash
# Export only to CSV, skip image downloading, and run 5 parallel workers:
node src/index.js --file "urls.txt" --format csv --images false --concurrency 5
```

---

## ⚙️ Command-Line Arguments Reference

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--url <url>` | `null` | Direct URL of a product page to scrape |
| `--file <path>` | `null` | Path to a text file containing URLs to scrape (one per line) |
| `--output <dir>` | `./output` | Destination folder for JSON/CSV outputs |
| `--images <boolean>` | `true` | Whether to download high-resolution images locally |
| `--format <type>` | `all` | Export format: `json`, `csv`, or `all` |
| `--concurrency <num>` | `3` | Number of parallel HTTP requests |
| `--delay <ms>` | `1200` | Polite rate-limiting delay between requests (ms) |
| `--help` | - | Show help dialog and command reference |

---

## 📊 Output Schema Specifications

### Sample JSON Output (`output/scraped_products.json`):
```json
[
  {
    "id": "SKU-98241",
    "name": "Ultra-Fast Wireless Gaming Mouse 26000 DPI",
    "slug": "ultra-fast-wireless-gaming-mouse-26000-dpi",
    "price": 89.99,
    "originalPrice": 119.99,
    "discountPercent": 25,
    "brand": "ProGamer",
    "category": "peripherals",
    "sku": "SKU-98241",
    "inStock": true,
    "thumbnail": "https://store.example.com/images/mouse-front.jpg",
    "localThumbnail": "downloads/images/ultra-fast-wireless-gaming-mouse-img-1.jpg",
    "images": [
      "https://store.example.com/images/mouse-front.jpg",
      "https://store.example.com/images/mouse-side.jpg"
    ],
    "localImages": [
      "downloads/images/ultra-fast-wireless-gaming-mouse-img-1.jpg",
      "downloads/images/ultra-fast-wireless-gaming-mouse-img-2.jpg"
    ],
    "description": "Ergonomic lightweight esports mouse featuring optical switches and 100-hour battery life.",
    "specs": [
      { "key": "Sensor", "value": "Optical 26K DPI" },
      { "key": "Connectivity", "value": "2.4GHz Wireless & Bluetooth" },
      { "key": "Weight", "value": "58g" }
    ],
    "sourceUrl": "https://store.example.com/products/wireless-gaming-mouse",
    "scrapedAt": "2026-10-28T21:00:00.000Z"
  }
]
```

---

## 🛠️ Customizing for Target Websites

To tailor the scraper to a specific website structure, open [`config/default.config.js`](config/default.config.js) and add the target site's CSS selectors:

```javascript
export default {
  selectors: {
    title: ['.my-custom-title-class', 'h1'],
    price: ['.custom-price-span', '.amount'],
    brand: ['.brand-link', '[itemprop="brand"]'],
    specsTable: ['.my-specs-table', 'table.attributes']
  }
};
```

---

## 🛡️ Responsible & Ethical Scraping Guidelines

When scraping public websites, always adhere to ethical crawling practices:
1. **Respect `robots.txt`**: Review the target domain's `robots.txt` file before initiating large scrapes.
2. **Honor Rate Limits**: Maintain a polite delay (`--delay 1200` or higher) to avoid overwhelming web servers.
3. **Identify User Agent**: Configure an accurate contact header or User-Agent string in `config/default.config.js`.
4. **Caching**: Utilize the local image caching feature to prevent re-downloading existing media files.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
1. Fork the Project (`https://github.com/HASSANUSER/ecommerce-product-scraper/fork`)
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more details.
