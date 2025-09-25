import express from 'express';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';
import { optionalAuth } from '../middleware/auth';
import { mockProducts, mockCategories, mockBrands, mockPriceRange } from '../mockData';

const router = express.Router();

// Mock Prisma client
const prisma = {
  product: {
    findMany: () => Promise.resolve(mockProducts),
    findUnique: (args: any) => Promise.resolve(mockProducts.find(p => p.id === args.where.id) || null),
    count: () => Promise.resolve(mockProducts.length),
    groupBy: () => Promise.resolve(mockBrands),
    aggregate: () => Promise.resolve({ _min: { price: mockPriceRange.min }, _max: { price: mockPriceRange.max } }),
  },
  search: {
    create: () => Promise.resolve({ id: '1' }),
  },
  analytics: {
    create: () => Promise.resolve({ id: '1' }),
    groupBy: () => Promise.resolve([]),
    findMany: () => Promise.resolve([]),
  },
};

// Mock Redis client
const redis = {
  get: () => Promise.resolve(null),
  setEx: () => Promise.resolve('OK'),
  del: () => Promise.resolve(1),
  keys: () => Promise.resolve([]),
};

// Cache middleware
const cacheMiddleware = (duration: number = 300) => {
  return async (req: any, res: any, next: any) => {
    const key = `cache:${req.originalUrl}`;
    
    try {
      const cached = await redis.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
      
      // Store original res.json
      const originalJson = res.json;
      res.json = function(data: any) {
        // Cache the response
        redis.setEx(key, duration, JSON.stringify(data));
        return originalJson.call(this, data);
      };
      
      next();
    } catch (error) {
      logger.error('Cache middleware error:', error);
      next();
    }
  };
};

// Search products with advanced filtering
router.get('/search', optionalAuth, cacheMiddleware(300), async (req: any, res, next) => {
  try {
    const {
      q: query,
      category = 'monitor',
      minPrice,
      maxPrice,
      brand,
      rating,
      sortBy = 'relevance',
      page = 1,
      limit = 20,
      source
    } = req.query;

    // Filter mock products
    let filteredProducts = mockProducts.filter(product => {
      if (category && product.category !== category) return false;
      if (minPrice && product.price < parseFloat(minPrice)) return false;
      if (maxPrice && product.price > parseFloat(maxPrice)) return false;
      if (brand && !product.brand?.toLowerCase().includes(brand.toLowerCase())) return false;
      if (rating && (!product.rating || product.rating < parseFloat(rating))) return false;
      if (source && product.source !== source) return false;
      if (query && !product.name.toLowerCase().includes(query.toLowerCase()) && 
          !product.brand?.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });

    // Apply sorting
    switch (sortBy) {
      case 'price_low':
        filteredProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        filteredProducts.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        filteredProducts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        break;
      default:
        // For relevance, sort by rating and review count
        filteredProducts.sort((a, b) => {
          const aScore = (a.rating || 0) * Math.log((a.reviewCount || 0) + 1);
          const bScore = (b.rating || 0) * Math.log((b.reviewCount || 0) + 1);
          return bScore - aScore;
        });
    }

    // Apply pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    // Log search for analytics
    if (req.user) {
      await prisma.search.create({
        data: {
          userId: req.user.id,
          query: query || '',
          filters: { category, minPrice, maxPrice, brand, rating, source },
          results: filteredProducts.length
        }
      });
    }

    // Track analytics event
    await prisma.analytics.create({
      data: {
        event: 'search',
        userId: req.user?.id,
        data: {
          query,
          filters: { category, minPrice, maxPrice, brand, rating, source },
          resultCount: filteredProducts.length,
          page,
          limit
        },
        ip: req.ip,
        userAgent: req.get('User-Agent')
      }
    });

    res.json({
      products: paginatedProducts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredProducts.length,
        pages: Math.ceil(filteredProducts.length / parseInt(limit))
      },
      filters: {
        query,
        category,
        minPrice,
        maxPrice,
        brand,
        rating,
        source
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get product details
router.get('/:id', optionalAuth, cacheMiddleware(600), async (req: any, res, next) => {
  try {
    const product = mockProducts.find(p => p.id === req.params.id);

    if (!product) {
      throw createError('Product not found', 404);
    }

    // Track view event
    await prisma.analytics.create({
      data: {
        event: 'view_product',
        userId: req.user?.id,
        data: {
          productId: product.id,
          productName: product.name,
          price: product.price,
          source: product.source
        },
        ip: req.ip,
        userAgent: req.get('User-Agent')
      }
    });

    res.json(product);
  } catch (error) {
    next(error);
  }
});

// Get product categories and filters
router.get('/meta/categories', cacheMiddleware(3600), async (req, res, next) => {
  try {
    res.json({
      categories: mockCategories,
      brands: mockBrands,
      priceRange: mockPriceRange
    });
  } catch (error) {
    next(error);
  }
});

// Refresh product data (admin endpoint)
router.post('/refresh', async (req, res, next) => {
  try {
    const { category = 'monitor', source } = req.body;

    // Clear cache for this category
    const pattern = `cache:*search*category=${category}*`;
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(keys);
    }

    res.json({
      message: 'Product refresh initiated',
      category,
      source
    });
  } catch (error) {
    next(error);
  }
});

// Get trending products
router.get('/meta/trending', cacheMiddleware(1800), async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    // Return first N products as trending (in real app, this would be based on analytics)
    const trending = mockProducts.slice(0, parseInt(limit as string));

    res.json(trending);
  } catch (error) {
    next(error);
  }
});

export default router;
