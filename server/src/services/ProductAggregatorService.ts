import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import * as cheerio from 'cheerio';
import puppeteer from 'puppeteer';
import { logger } from '../utils/logger';

export class ProductAggregatorService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  // Main method to refresh products from all sources
  async refreshProducts(category: string = 'monitor', source?: string) {
    logger.info(`Starting product refresh for category: ${category}, source: ${source || 'all'}`);

    try {
      const sources = source ? [source] : ['amazon', 'bestbuy', 'newegg'];
      
      for (const src of sources) {
        await this.refreshFromSource(src, category);
      }

      logger.info('Product refresh completed successfully');
    } catch (error) {
      logger.error('Product refresh failed:', error);
      throw error;
    }
  }

  // Refresh products from a specific source
  private async refreshFromSource(source: string, category: string) {
    switch (source) {
      case 'amazon':
        await this.refreshFromAmazon(category);
        break;
      case 'bestbuy':
        await this.refreshFromBestBuy(category);
        break;
      case 'newegg':
        await this.refreshFromNewegg(category);
        break;
      default:
        logger.warn(`Unknown source: ${source}`);
    }
  }

  // Amazon product scraping
  private async refreshFromAmazon(category: string) {
    logger.info('Refreshing products from Amazon...');

    try {
      const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });

      const page = await browser.newPage();
      
      // Set user agent to avoid detection
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');

      // Navigate to Amazon monitors page
      const searchUrl = `https://www.amazon.com/s?k=computer+monitors&ref=sr_pg_1`;
      await page.goto(searchUrl, { waitUntil: 'networkidle2' });

      // Wait for products to load
      await page.waitForSelector('[data-component-type="s-search-result"]', { timeout: 10000 });

      // Extract product data
      const products = await page.evaluate(() => {
        const productElements = document.querySelectorAll('[data-component-type="s-search-result"]');
        const results: any[] = [];

        productElements.forEach((element, index) => {
          if (index >= 20) return; // Limit to first 20 products

          try {
            const titleElement = element.querySelector('h2 a span');
            const priceElement = element.querySelector('.a-price-whole');
            const imageElement = element.querySelector('img');
            const ratingElement = element.querySelector('.a-icon-alt');
            const linkElement = element.querySelector('h2 a');

            if (titleElement && priceElement) {
              const title = titleElement.textContent?.trim() || '';
              const priceText = priceElement.textContent?.replace(/[^0-9.]/g, '') || '0';
              const price = parseFloat(priceText);
              const imageUrl = imageElement?.getAttribute('src') || '';
              const ratingText = ratingElement?.textContent || '0';
              const rating = parseFloat(ratingText.match(/[\d.]+/)?.[0] || '0');
              const productUrl = linkElement?.getAttribute('href') || '';

              if (price > 0) {
                results.push({
                  name: title,
                  price,
                  imageUrl,
                  rating,
                  productUrl: productUrl.startsWith('http') ? productUrl : `https://amazon.com${productUrl}`,
                  source: 'amazon',
                  sourceId: productUrl.split('/dp/')[1]?.split('/')[0] || `amazon_${index}`,
                  brand: title.split(' ')[0],
                  category: 'monitor'
                });
              }
            }
          } catch (error) {
            console.error('Error parsing product:', error);
          }
        });

        return results;
      });

      await browser.close();

      // Save products to database
      await this.saveProducts(products);
      logger.info(`Saved ${products.length} products from Amazon`);

    } catch (error) {
      logger.error('Amazon refresh failed:', error);
    }
  }

  // Best Buy product scraping
  private async refreshFromBestBuy(category: string) {
    logger.info('Refreshing products from Best Buy...');

    try {
      const response = await axios.get('https://www.bestbuy.com/site/computer-monitors/all-computer-monitors/pcmcat241800050000.c', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const $ = cheerio.load(response.data);

      const products: any[] = [];

      $('.sku-item').each((index, element) => {
        if (index >= 20) return; // Limit to first 20 products

        try {
          const title = $(element).find('.sku-title a').text().trim();
          const priceText = $(element).find('.price-current').text().replace(/[^0-9.]/g, '');
          const price = parseFloat(priceText) || 0;
          const imageUrl = $(element).find('.product-image img').attr('src') || '';
          const ratingText = $(element).find('.ratings-reviews .sr-only').text();
          const rating = parseFloat(ratingText.match(/[\d.]+/)?.[0] || '0');
          const productUrl = $(element).find('.sku-title a').attr('href') || '';
          const brand = title.split(' ')[0];

          if (title && price > 0) {
            products.push({
              name: title,
              price,
              imageUrl: imageUrl.startsWith('http') ? imageUrl : `https://www.bestbuy.com${imageUrl}`,
              rating,
              productUrl: productUrl.startsWith('http') ? productUrl : `https://www.bestbuy.com${productUrl}`,
              source: 'bestbuy',
              sourceId: productUrl.split('/skuId/')[1]?.split('/')[0] || `bestbuy_${index}`,
              brand,
              category: 'monitor'
            });
          }
        } catch (error) {
          logger.error('Error parsing Best Buy product:', error);
        }
      });

      await this.saveProducts(products);
      logger.info(`Saved ${products.length} products from Best Buy`);

    } catch (error) {
      logger.error('Best Buy refresh failed:', error);
    }
  }

  // Newegg product scraping
  private async refreshFromNewegg(category: string) {
    logger.info('Refreshing products from Newegg...');

    try {
      const response = await axios.get('https://www.newegg.com/Desktop-Monitors/SubCategory/ID-20', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const $ = cheerio.load(response.data);

      const products: any[] = [];

      $('.item-container').each((index, element) => {
        if (index >= 20) return; // Limit to first 20 products

        try {
          const title = $(element).find('.item-title').text().trim();
          const priceText = $(element).find('.price-current .price').text().replace(/[^0-9.]/g, '');
          const price = parseFloat(priceText) || 0;
          const imageUrl = $(element).find('.item-img img').attr('src') || '';
          const ratingText = $(element).find('.item-rating .rating').attr('title') || '0';
          const rating = parseFloat(ratingText.match(/[\d.]+/)?.[0] || '0');
          const productUrl = $(element).find('.item-title').attr('href') || '';
          const brand = title.split(' ')[0];

          if (title && price > 0) {
            products.push({
              name: title,
              price,
              imageUrl,
              rating,
              productUrl,
              source: 'newegg',
              sourceId: productUrl.split('/p/')[1]?.split('?')[0] || `newegg_${index}`,
              brand,
              category: 'monitor'
            });
          }
        } catch (error) {
          logger.error('Error parsing Newegg product:', error);
        }
      });

      await this.saveProducts(products);
      logger.info(`Saved ${products.length} products from Newegg`);

    } catch (error) {
      logger.error('Newegg refresh failed:', error);
    }
  }

  // Save products to database
  private async saveProducts(products: any[]) {
    for (const productData of products) {
      try {
        // Check if product already exists
        const existingProduct = await this.prisma.product.findUnique({
          where: { sourceId: productData.sourceId }
        });

        if (existingProduct) {
          // Update existing product
          await this.prisma.product.update({
            where: { id: existingProduct.id },
            data: {
              name: productData.name,
              price: productData.price,
              imageUrl: productData.imageUrl,
              rating: productData.rating,
              productUrl: productData.productUrl,
              brand: productData.brand,
              lastUpdated: new Date()
            }
          });

          // Add price to history if price changed
          if (existingProduct.price !== productData.price) {
            await this.prisma.priceHistory.create({
              data: {
                productId: existingProduct.id,
                price: productData.price
              }
            });
          }
        } else {
          // Create new product
          const newProduct = await this.prisma.product.create({
            data: {
              name: productData.name,
              price: productData.price,
              imageUrl: productData.imageUrl,
              rating: productData.rating,
              productUrl: productData.productUrl,
              source: productData.source,
              sourceId: productData.sourceId,
              brand: productData.brand,
              category: productData.category
            }
          });

          // Add initial price to history
          await this.prisma.priceHistory.create({
            data: {
              productId: newProduct.id,
              price: productData.price
            }
          });
        }
      } catch (error) {
        logger.error('Error saving product:', error);
      }
    }
  }

  // Get product price alerts (for future feature)
  async getPriceAlerts(userId: string) {
    // Implementation for price alerts
    return [];
  }

  // Clean up old products
  async cleanupOldProducts(daysOld: number = 30) {
    const cutoffDate = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
    
    const deleted = await this.prisma.product.deleteMany({
      where: {
        lastUpdated: {
          lt: cutoffDate
        }
      }
    });

    logger.info(`Cleaned up ${deleted.count} old products`);
    return deleted.count;
  }
}
