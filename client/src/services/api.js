const API_URL = process.env.REACT_APP_API_URL || 
  (process.env.NODE_ENV === 'production' 
    ? 'https://pm-portfolio-backend.herokuapp.com/api' 
    : 'http://localhost:5001/api');

// Mock data fallback
const mockProducts = [
  {
    id: "1",
    name: "Samsung 27\" 4K UHD Monitor",
    brand: "Samsung",
    price: 299.99,
    originalPrice: 399.99,
    imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop",
    rating: 4.5,
    reviewCount: 128,
    source: "bestbuy",
    productUrl: "https://www.bestbuy.com"
  },
  {
    id: "2", 
    name: "LG UltraGear 24\" Gaming Monitor",
    brand: "LG",
    price: 199.99,
    originalPrice: 249.99,
    imageUrl: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400&h=300&fit=crop",
    rating: 4.3,
    reviewCount: 89,
    source: "amazon",
    productUrl: "https://www.amazon.com"
  },
  {
    id: "3",
    name: "ASUS ProArt 27\" 4K Monitor", 
    brand: "ASUS",
    price: 449.99,
    originalPrice: 549.99,
    imageUrl: "https://images.unsplash.com/photo-1587831990716-54a68fe5c409?w=400&h=300&fit=crop",
    rating: 4.7,
    reviewCount: 156,
    source: "newegg",
    productUrl: "https://www.newegg.com"
  },
  {
    id: "4",
    name: "Dell UltraSharp 24\" Monitor",
    brand: "Dell", 
    price: 279.99,
    originalPrice: 329.99,
    imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop",
    rating: 4.4,
    reviewCount: 203,
    source: "dell",
    productUrl: "https://www.dell.com"
  }
];

// Fetch trending products from backend
export const fetchTrendingProducts = async (limit = 8) => {
  try {
    const response = await fetch(`${API_URL}/products/meta/trending?limit=${limit}`);
    if (!response.ok) {
      throw new Error('Failed to fetch trending products');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching trending products:', error);
    // Return mock data as fallback
    return mockProducts.slice(0, limit);
  }
};

// Search products
export const searchProducts = async (query, filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, value);
      }
    });
    
    const response = await fetch(`${API_URL}/products/search?${params}`);
    if (!response.ok) {
      throw new Error('Failed to search products');
    }
    return await response.json();
  } catch (error) {
    console.error('Error searching products:', error);
    // Return filtered mock data as fallback
    const filteredProducts = mockProducts.filter(product => 
      !query || product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.brand.toLowerCase().includes(query.toLowerCase())
    );
    return { 
      products: filteredProducts, 
      pagination: { total: filteredProducts.length } 
    };
  }
};

// Get product details
export const getProductDetails = async (productId) => {
  try {
    const response = await fetch(`${API_URL}/products/${productId}`);
    if (!response.ok) {
      throw new Error('Product not found');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching product details:', error);
    return null;
  }
};

// Get categories and filters
export const getCategories = async () => {
  try {
    const response = await fetch(`${API_URL}/products/meta/categories`);
    if (!response.ok) {
      throw new Error('Failed to fetch categories');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching categories:', error);
    return { categories: [], brands: [], priceRange: { min: 0, max: 1000 } };
  }
};
