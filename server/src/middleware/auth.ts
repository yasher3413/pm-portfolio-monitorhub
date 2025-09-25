import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Mock Prisma client
const prisma = {
  user: {
    findUnique: () => Promise.resolve({
      id: '1',
      email: 'test@example.com',
      name: 'Test User'
    }),
  },
};

interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name?: string;
  };
}

export const authenticateToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as any;
    
    // Mock user for development
    const user = {
      id: decoded.userId,
      email: 'test@example.com',
      name: 'Test User'
    };

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as any;
    
    // Mock user for development
    const user = {
      id: decoded.userId,
      email: 'test@example.com',
      name: 'Test User'
    };

    req.user = user;
    next();
  } catch (error) {
    // If token is invalid, continue without authentication
    next();
  }
};
