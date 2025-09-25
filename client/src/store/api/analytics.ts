import api from './auth';

export const analyticsAPI = {
  trackEvent: (event: string, data?: any) =>
    api.post('/analytics/track', { event, data }),
  
  trackGAEvent: (event: string, parameters: any) =>
    api.post('/analytics/ga', { event, parameters }),
  
  getDashboard: (period: string = '7d') =>
    api.get(`/analytics/dashboard?period=${period}`),
  
  getUserAnalytics: (period: string = '30d') =>
    api.get(`/analytics/user?period=${period}`),
};