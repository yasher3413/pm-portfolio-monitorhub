import express from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

const router = express.Router();

// Mock Prisma client
const prisma = {
  user: {
    findUnique: () => Promise.resolve(null),
    create: () => Promise.resolve({ id: '1', email: 'test@example.com', name: 'Test User', avatar: null }),
  },
};

// Mock Passport strategies for development

// Generate JWT token
const generateToken = (userId: string) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Google OAuth (mock for development)
router.get('/google', (req, res) => {
  // In development, redirect to callback with mock token
  const token = generateToken('mock-user-id');
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?token=${token}`);
});

router.get('/google/callback', (req, res) => {
  // Mock callback
  const token = generateToken('mock-user-id');
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?token=${token}`);
});

// GitHub OAuth (mock for development)
router.get('/github', (req, res) => {
  // In development, redirect to callback with mock token
  const token = generateToken('mock-user-id');
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?token=${token}`);
});

router.get('/github/callback', (req, res) => {
  // Mock callback
  const token = generateToken('mock-user-id');
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?token=${token}`);
});

// Register with email/password
router.post('/register', async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      throw createError('Email and password are required', 400);
    }

    // Mock user creation
    const user = await prisma.user.create();

    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error) {
    next(error);
  }
});

// Login with email/password
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw createError('Email and password are required', 400);
    }

    // Mock user login
    const user = await prisma.user.findUnique();

    const token = generateToken(user?.id || 'mock-user-id');

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user?.id || 'mock-user-id',
        email: user?.email || email,
        name: user?.name || 'Test User'
      }
    });
  } catch (error) {
    next(error);
  }
});

// Verify token
router.get('/verify', async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw createError('Token required', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as any;
    
    // Mock user for development
    const user = {
      id: decoded.userId,
      email: 'test@example.com',
      name: 'Test User',
      avatar: null
    };

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// Logout (client-side token removal)
router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

export default router;
