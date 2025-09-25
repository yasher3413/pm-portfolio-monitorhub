import express from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

const router = express.Router();
const prisma = new PrismaClient();

// Get user profile
router.get('/profile', async (req: any, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        createdAt: true,
        _count: {
          select: {
            favorites: true,
            searches: true
          }
        }
      }
    });

    if (!user) {
      throw createError('User not found', 404);
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.put('/profile', async (req: any, res, next) => {
  try {
    const { name, avatar } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name && { name }),
        ...(avatar && { avatar })
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true
      }
    });

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Get user favorites
router.get('/favorites', async (req: any, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: {
        product: true
      },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    const totalCount = await prisma.favorite.count({
      where: { userId: req.user.id }
    });

    res.json({
      favorites: favorites.map(fav => fav.product),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

// Add product to favorites
router.post('/favorites', async (req: any, res, next) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      throw createError('Product ID is required', 400);
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      throw createError('Product not found', 404);
    }

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId
        }
      }
    });

    if (existingFavorite) {
      throw createError('Product already in favorites', 409);
    }

    // Add to favorites
    const favorite = await prisma.favorite.create({
      data: {
        userId: req.user.id,
        productId
      },
      include: {
        product: true
      }
    });

    // Track analytics event
    await prisma.analytics.create({
      data: {
        event: 'add_favorite',
        userId: req.user.id,
        data: {
          productId,
          productName: product.name,
          price: product.price
        }
      }
    });

    res.status(201).json(favorite.product);
  } catch (error) {
    next(error);
  }
});

// Remove product from favorites
router.delete('/favorites/:productId', async (req: any, res, next) => {
  try {
    const { productId } = req.params;

    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId
        }
      }
    });

    if (!favorite) {
      throw createError('Favorite not found', 404);
    }

    await prisma.favorite.delete({
      where: { id: favorite.id }
    });

    // Track analytics event
    await prisma.analytics.create({
      data: {
        event: 'remove_favorite',
        userId: req.user.id,
        data: {
          productId
        }
      }
    });

    res.json({ message: 'Product removed from favorites' });
  } catch (error) {
    next(error);
  }
});

// Get user search history
router.get('/search-history', async (req: any, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const searches = await prisma.search.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    const totalCount = await prisma.search.count({
      where: { userId: req.user.id }
    });

    res.json({
      searches,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get user analytics summary
router.get('/analytics', async (req: any, res, next) => {
  try {
    const [
      totalSearches,
      totalFavorites,
      totalViews,
      recentActivity
    ] = await Promise.all([
      prisma.search.count({
        where: { userId: req.user.id }
      }),
      prisma.favorite.count({
        where: { userId: req.user.id }
      }),
      prisma.analytics.count({
        where: {
          userId: req.user.id,
          event: 'view_product'
        }
      }),
      prisma.analytics.findMany({
        where: { userId: req.user.id },
        orderBy: { timestamp: 'desc' },
        take: 10,
        select: {
          event: true,
          data: true,
          timestamp: true
        }
      })
    ]);

    res.json({
      summary: {
        totalSearches,
        totalFavorites,
        totalViews
      },
      recentActivity
    });
  } catch (error) {
    next(error);
  }
});

export default router;
