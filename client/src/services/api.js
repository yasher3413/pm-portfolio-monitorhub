const API_URL = 'http://localhost:5001/api';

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
    return [];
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
    return { products: [], pagination: { total: 0 } };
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
