import api from './auth';

export const productAPI = {
  search: (params: any) => api.get('/products/search', { params }),
  
  getProduct: (id: string) => api.get(`/products/${id}`),
  
  getTrendingProducts: (limit: number = 10) => 
    api.get(`/products/meta/trending?limit=${limit}`),
  
  getCategories: () => api.get('/products/meta/categories'),
  
  refreshProducts: (category: string = 'monitor', source?: string) =>
    api.post('/products/refresh', { category, source }),
};