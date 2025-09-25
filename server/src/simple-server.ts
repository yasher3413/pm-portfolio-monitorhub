import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { mockProducts } from './mockData';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      database: 'connected',
      redis: 'connected'
    }
  });
});

// Mock auth endpoints
app.get('/api/auth/google', (req, res) => {
  const token = 'mock-jwt-token';
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?token=${token}`);
});

app.get('/api/auth/github', (req, res) => {
  const token = 'mock-jwt-token';
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/callback?token=${token}`);
});

app.get('/api/auth/verify', (req, res) => {
  res.json({
    user: {
      id: 'mock-user-id',
      email: 'test@example.com',
      name: 'Test User',
      avatar: null
    }
  });
});

// Product endpoints
app.get('/api/products/search', (req, res) => {
  const { q, page = 1, limit = 20 } = req.query;
  
  let filteredProducts = mockProducts;
  
  if (q) {
    filteredProducts = mockProducts.filter(product => 
      product.name.toLowerCase().includes((q as string).toLowerCase()) ||
      product.brand?.toLowerCase().includes((q as string).toLowerCase())
    );
  }
  
  const startIndex = (parseInt(page as string) - 1) * parseInt(limit as string);
  const endIndex = startIndex + parseInt(limit as string);
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
  
  res.json({
    products: paginatedProducts,
    pagination: {
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      total: filteredProducts.length,
      pages: Math.ceil(filteredProducts.length / parseInt(limit as string))
    },
    filters: { q }
  });
});

app.get('/api/products/:id', (req, res) => {
  const product = mockProducts.find(p => p.id === req.params.id);
  
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  res.json(product);
});

app.get('/api/products/meta/trending', (req, res) => {
  const { limit = 10 } = req.query;
  const trending = mockProducts.slice(0, parseInt(limit as string));
  res.json(trending);
});

app.get('/api/products/meta/categories', (req, res) => {
  res.json({
    categories: [{ category: 'monitor', _count: { category: mockProducts.length } }],
    brands: [
      { brand: 'Samsung', _count: { brand: 1 } },
      { brand: 'LG', _count: { brand: 1 } },
      { brand: 'ASUS', _count: { brand: 1 } },
      { brand: 'Dell', _count: { brand: 1 } },
      { brand: 'BenQ', _count: { brand: 1 } },
      { brand: 'ViewSonic', _count: { brand: 1 } },
      { brand: 'Acer', _count: { brand: 1 } },
      { brand: 'MSI', _count: { brand: 1 } },
    ],
    priceRange: {
      min: 199.99,
      max: 799.99
    }
  });
});

// Analytics endpoints
app.post('/api/analytics/track', (req, res) => {
  console.log('Analytics event:', req.body);
  res.json({ message: 'Event tracked successfully', id: 'mock-id' });
});

app.post('/api/analytics/ga', (req, res) => {
  console.log('GA event:', req.body);
  res.json({ message: 'GA event logged successfully' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
});

export default app;
