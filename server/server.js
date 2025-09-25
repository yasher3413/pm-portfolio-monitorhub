const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
const mockProducts = [
  {
    id: '1',
    name: 'Samsung 27" 4K UHD Monitor',
    brand: 'Samsung',
    price: 299.99,
    originalPrice: 399.99,
    imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop',
    rating: 4.5,
    reviewCount: 1247,
    productUrl: 'https://amazon.com/samsung-27-4k-monitor',
    source: 'amazon',
    sourceId: 'amazon_1',
    category: 'monitor',
    availability: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    name: 'LG UltraWide 34" Gaming Monitor',
    brand: 'LG',
    price: 449.99,
    originalPrice: 549.99,
    imageUrl: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400&h=300&fit=crop',
    rating: 4.7,
    reviewCount: 892,
    productUrl: 'https://bestbuy.com/lg-ultrawide-34-gaming',
    source: 'bestbuy',
    sourceId: 'bestbuy_1',
    category: 'monitor',
    availability: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    name: 'ASUS ROG Swift 24" 144Hz Monitor',
    brand: 'ASUS',
    price: 199.99,
    originalPrice: 249.99,
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop',
    rating: 4.3,
    reviewCount: 2156,
    productUrl: 'https://newegg.com/asus-rog-swift-24-144hz',
    source: 'newegg',
    sourceId: 'newegg_1',
    category: 'monitor',
    availability: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    name: 'Dell UltraSharp 32" 4K Monitor',
    brand: 'Dell',
    price: 599.99,
    originalPrice: 699.99,
    imageUrl: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=400&h=300&fit=crop',
    rating: 4.6,
    reviewCount: 634,
    productUrl: 'https://amazon.com/dell-ultrasharp-32-4k',
    source: 'amazon',
    sourceId: 'amazon_2',
    category: 'monitor',
    availability: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '5',
    name: 'BenQ ZOWIE XL2546K 24.5" Gaming Monitor',
    brand: 'BenQ',
    price: 329.99,
    originalPrice: 379.99,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop',
    rating: 4.4,
    reviewCount: 1789,
    productUrl: 'https://bestbuy.com/benq-zowie-xl2546k',
    source: 'bestbuy',
    sourceId: 'bestbuy_2',
    category: 'monitor',
    availability: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '6',
    name: 'ViewSonic VX2758-2KP-MHD 27" 1440p Monitor',
    brand: 'ViewSonic',
    price: 279.99,
    originalPrice: 329.99,
    imageUrl: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop',
    rating: 4.2,
    reviewCount: 945,
    productUrl: 'https://newegg.com/viewsonic-vx2758-2kp-mhd',
    source: 'newegg',
    sourceId: 'newegg_2',
    category: 'monitor',
    availability: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '7',
    name: 'Acer Predator XB273K 27" 4K 144Hz Monitor',
    brand: 'Acer',
    price: 799.99,
    originalPrice: 899.99,
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop',
    rating: 4.8,
    reviewCount: 423,
    productUrl: 'https://amazon.com/acer-predator-xb273k',
    source: 'amazon',
    sourceId: 'amazon_3',
    category: 'monitor',
    availability: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '8',
    name: 'MSI Optix MAG274QRF-QD 27" 1440p Monitor',
    brand: 'MSI',
    price: 399.99,
    originalPrice: 449.99,
    imageUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400&h=300&fit=crop',
    rating: 4.5,
    reviewCount: 1123,
    productUrl: 'https://bestbuy.com/msi-optix-mag274qrf-qd',
    source: 'bestbuy',
    sourceId: 'bestbuy_3',
    category: 'monitor',
    availability: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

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
  res.redirect(`http://localhost:3000/auth/callback?token=${token}`);
});

app.get('/api/auth/github', (req, res) => {
  const token = 'mock-jwt-token';
  res.redirect(`http://localhost:3000/auth/callback?token=${token}`);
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
      product.name.toLowerCase().includes(q.toLowerCase()) ||
      product.brand?.toLowerCase().includes(q.toLowerCase())
    );
  }
  
  const startIndex = (parseInt(page) - 1) * parseInt(limit);
  const endIndex = startIndex + parseInt(limit);
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
  
  res.json({
    products: paginatedProducts,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: filteredProducts.length,
      pages: Math.ceil(filteredProducts.length / parseInt(limit))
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
  const trending = mockProducts.slice(0, parseInt(limit));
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
  console.log(`📊 Environment: development`);
  console.log(`🔗 Client URL: http://localhost:3000`);
});

module.exports = app;
