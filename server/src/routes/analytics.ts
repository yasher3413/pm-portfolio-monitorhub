import express from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';
import { optionalAuth } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Track custom events
router.post('/track', optionalAuth, async (req: any, res, next) => {
  try {
    const { event, data } = req.body;

    if (!event) {
      throw createError('Event name is required', 400);
    }

    // Create analytics record
    const analytics = await prisma.analytics.create({
      data: {
        event,
        userId: req.user?.id,
        data,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      }
    });

    res.status(201).json({
      message: 'Event tracked successfully',
      id: analytics.id
    });
  } catch (error) {
    next(error);
  }
});

// Get analytics dashboard data
router.get('/dashboard', optionalAuth, async (req: any, res, next) => {
  try {
    const { period = '7d' } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case '1d':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // Get analytics data
    const [
      totalEvents,
      eventTypes,
      userActivity,
      popularProducts,
      searchTrends,
      deviceBreakdown
    ] = await Promise.all([
      // Total events in period
      prisma.analytics.count({
        where: {
          timestamp: { gte: startDate }
        }
      }),

      // Event types breakdown
      prisma.analytics.groupBy({
        by: ['event'],
        where: {
          timestamp: { gte: startDate }
        },
        _count: { event: true },
        orderBy: { _count: { event: 'desc' } }
      }),

      // Daily user activity
      prisma.analytics.groupBy({
        by: ['timestamp'],
        where: {
          timestamp: { gte: startDate },
          userId: { not: null }
        },
        _count: { userId: true },
        orderBy: { timestamp: 'asc' }
      }),

      // Most viewed products
      prisma.analytics.groupBy({
        by: ['data'],
        where: {
          event: 'view_product',
          timestamp: { gte: startDate }
        },
        _count: { data: true },
        orderBy: { _count: { data: 'desc' } },
        take: 10
      }),

      // Search trends
      prisma.search.groupBy({
        by: ['query'],
        where: {
          createdAt: { gte: startDate },
          query: { not: '' }
        },
        _count: { query: true },
        orderBy: { _count: { query: 'desc' } },
        take: 10
      }),

      // Device/user agent breakdown
      prisma.analytics.findMany({
        where: {
          timestamp: { gte: startDate },
          userAgent: { not: null }
        },
        select: {
          userAgent: true
        }
      })
    ]);

    // Process device breakdown
    const deviceStats = deviceBreakdown.reduce((acc: any, record) => {
      const userAgent = record.userAgent || '';
      let device = 'unknown';
      
      if (userAgent.includes('Mobile')) {
        device = 'mobile';
      } else if (userAgent.includes('Tablet')) {
        device = 'tablet';
      } else {
        device = 'desktop';
      }
      
      acc[device] = (acc[device] || 0) + 1;
      return acc;
    }, {});

    // Process popular products
    const topProducts = popularProducts.map(item => {
      const productData = item.data as any;
      return {
        productId: productData?.productId,
        productName: productData?.productName,
        views: item._count.data
      };
    });

    res.json({
      period,
      summary: {
        totalEvents,
        startDate,
        endDate: now
      },
      eventTypes,
      userActivity: userActivity.map(item => ({
        date: item.timestamp,
        count: item._count.userId
      })),
      popularProducts: topProducts,
      searchTrends: searchTrends.map(item => ({
        query: item.query,
        count: item._count.query
      })),
      deviceBreakdown: deviceStats
    });
  } catch (error) {
    next(error);
  }
});

// Get user-specific analytics
router.get('/user', optionalAuth, async (req: any, res, next) => {
  try {
    if (!req.user) {
      throw createError('Authentication required', 401);
    }

    const { period = '30d' } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const [
      userActivity,
      favoriteProducts,
      searchHistory,
      productViews
    ] = await Promise.all([
      // User activity timeline
      prisma.analytics.findMany({
        where: {
          userId: req.user.id,
          timestamp: { gte: startDate }
        },
        orderBy: { timestamp: 'desc' },
        take: 50
      }),

      // Favorite products
      prisma.favorite.findMany({
        where: { userId: req.user.id },
        include: { product: true },
        orderBy: { createdAt: 'desc' },
        take: 10
      }),

      // Search history
      prisma.search.findMany({
        where: {
          userId: req.user.id,
          createdAt: { gte: startDate }
        },
        orderBy: { createdAt: 'desc' },
        take: 20
      }),

      // Product views
      prisma.analytics.findMany({
        where: {
          userId: req.user.id,
          event: 'view_product',
          timestamp: { gte: startDate }
        },
        orderBy: { timestamp: 'desc' },
        take: 20
      })
    ]);

    res.json({
      period,
      activity: userActivity,
      favorites: favoriteProducts.map(fav => fav.product),
      searches: searchHistory,
      productViews: productViews.map(view => view.data)
    });
  } catch (error) {
    next(error);
  }
});

// Google Analytics integration endpoint
router.post('/ga', optionalAuth, async (req: any, res, next) => {
  try {
    const { event, parameters } = req.body;

    // Log the GA event
    logger.info('Google Analytics event:', {
      event,
      parameters,
      userId: req.user?.id,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    // Store in our analytics as well for correlation
    if (req.user) {
      await prisma.analytics.create({
        data: {
          event: `ga_${event}`,
          userId: req.user.id,
          data: parameters,
          ip: req.ip,
          userAgent: req.get('User-Agent')
        }
      });
    }

    res.json({ message: 'GA event logged successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;