# CDN Configuration Guide

This guide covers setting up Content Delivery Network (CDN) for the PM Portfolio Monitor Aggregator to optimize performance and reduce server load.

## Table of Contents

- [CloudFlare Setup](#cloudflare-setup)
- [AWS CloudFront Setup](#aws-cloudfront-setup)
- [Performance Optimization](#performance-optimization)
- [Cache Configuration](#cache-configuration)
- [SSL/TLS Configuration](#ssltls-configuration)
- [Monitoring & Analytics](#monitoring--analytics)

## CloudFlare Setup

### 1. Account Setup
1. Create CloudFlare account at [cloudflare.com](https://cloudflare.com)
2. Add your domain to CloudFlare
3. Update nameservers at your domain registrar

### 2. DNS Configuration
```bash
# DNS Records
Type    Name    Content                    TTL
A       @       YOUR_SERVER_IP             Auto
A       www     YOUR_SERVER_IP             Auto
CNAME   api     YOUR_DOMAIN.com           Auto
```

### 3. Page Rules Configuration
Create page rules for optimal caching:

```
# Static Assets (High Priority)
URL: yourdomain.com/static/*
Settings:
- Cache Level: Cache Everything
- Edge Cache TTL: 1 month
- Browser Cache TTL: 1 week

# Images (High Priority)
URL: yourdomain.com/images/*
Settings:
- Cache Level: Cache Everything
- Edge Cache TTL: 1 month
- Browser Cache TTL: 1 week

# API Endpoints (Low Priority)
URL: yourdomain.com/api/*
Settings:
- Cache Level: Bypass Cache
- Security Level: High
- Browser Cache TTL: Respect Existing Headers

# HTML Pages (Medium Priority)
URL: yourdomain.com/*
Settings:
- Cache Level: Standard
- Edge Cache TTL: 2 hours
- Browser Cache TTL: 4 hours
```

### 4. CloudFlare Workers (Optional)
Create a worker for advanced caching logic:

```javascript
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)
  
  // Cache static assets for 1 year
  if (url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2)$/)) {
    const response = await fetch(request)
    const newResponse = new Response(response.body, response)
    newResponse.headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    return newResponse
  }
  
  // Cache HTML pages for 1 hour
  if (url.pathname === '/' || url.pathname.match(/^\/[^/]+$/)) {
    const response = await fetch(request)
    const newResponse = new Response(response.body, response)
    newResponse.headers.set('Cache-Control', 'public, max-age=3600')
    return newResponse
  }
  
  // Don't cache API requests
  if (url.pathname.startsWith('/api/')) {
    return fetch(request)
  }
  
  return fetch(request)
}
```

## AWS CloudFront Setup

### 1. Create Distribution
1. Go to AWS CloudFront console
2. Create new distribution
3. Configure origin settings:

```yaml
Origin Domain Name: your-load-balancer.amazonaws.com
Origin Path: /
Origin ID: pm-portfolio-origin
Origin Protocol Policy: HTTPS Only
HTTP Port: 80
HTTPS Port: 443
Origin SSL Protocols: TLSv1.2
```

### 2. Default Cache Behavior
```yaml
Path Pattern: Default (*)
Viewer Protocol Policy: Redirect HTTP to HTTPS
Allowed HTTP Methods: GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE
Cache Policy: CachingOptimized
Origin Request Policy: CORS-S3Origin
Response Headers Policy: SimpleCORS
```

### 3. Custom Cache Behaviors

#### Static Assets
```yaml
Path Pattern: /static/*
Cache Policy: CachingOptimized
TTL:
  - Default TTL: 31536000 (1 year)
  - Maximum TTL: 31536000
  - Minimum TTL: 0
```

#### API Endpoints
```yaml
Path Pattern: /api/*
Cache Policy: CachingDisabled
Origin Request Policy: CORS-S3Origin
```

#### Images
```yaml
Path Pattern: /images/*
Cache Policy: CachingOptimized
TTL:
  - Default TTL: 2592000 (30 days)
  - Maximum TTL: 31536000
  - Minimum TTL: 0
```

### 4. CloudFront Functions (Optional)
Create a function for request/response manipulation:

```javascript
function handler(event) {
    var request = event.request;
    var headers = request.headers;
    
    // Add security headers
    var response = {
        statusCode: 200,
        statusDescription: 'OK',
        headers: {
            'strict-transport-security': { value: 'max-age=31536000; includeSubDomains' },
            'x-content-type-options': { value: 'nosniff' },
            'x-frame-options': { value: 'DENY' },
            'x-xss-protection': { value: '1; mode=block' }
        }
    };
    
    // Cache static assets for longer
    if (request.uri.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg)$/)) {
        response.headers['cache-control'] = { value: 'public, max-age=31536000, immutable' };
    }
    
    return response;
}
```

## Performance Optimization

### 1. Image Optimization
```nginx
# Nginx configuration for image optimization
location ~* \.(png|jpg|jpeg|gif|webp)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Vary "Accept";
    
    # WebP support
    location ~* \.(png|jpg|jpeg)$ {
        add_header Vary "Accept";
        try_files $uri$webp_suffix $uri =404;
    }
}
```

### 2. Compression
```nginx
# Enable gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_proxied any;
gzip_comp_level 6;
gzip_types
    text/plain
    text/css
    text/xml
    text/javascript
    application/json
    application/javascript
    application/xml+rss
    application/atom+xml
    image/svg+xml;
```

### 3. HTTP/2 and HTTP/3
```nginx
# Enable HTTP/2
listen 443 ssl http2;

# Enable HTTP/3 (if supported)
listen 443 ssl http3;
```

## Cache Configuration

### 1. Cache Headers
Configure appropriate cache headers for different content types:

```javascript
// Express.js middleware for cache headers
app.use((req, res, next) => {
  // Static assets
  if (req.url.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2)$/)) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Expires', new Date(Date.now() + 31536000000).toUTCString());
  }
  // HTML pages
  else if (req.url === '/' || !req.url.includes('/api/')) {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Expires', new Date(Date.now() + 3600000).toUTCString());
  }
  // API responses
  else {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  next();
});
```

### 2. Cache Invalidation
```javascript
// Cache invalidation strategy
const invalidateCache = async (paths) => {
  if (process.env.CDN_TYPE === 'cloudflare') {
    await cloudflare.purgeCache({
      zone_id: process.env.CLOUDFLARE_ZONE_ID,
      files: paths
    });
  } else if (process.env.CDN_TYPE === 'cloudfront') {
    await cloudfront.createInvalidation({
      DistributionId: process.env.CLOUDFRONT_DISTRIBUTION_ID,
      InvalidationBatch: {
        Paths: { Quantity: paths.length, Items: paths },
        CallerReference: Date.now().toString()
      }
    }).promise();
  }
};
```

## SSL/TLS Configuration

### 1. CloudFlare SSL
```yaml
SSL/TLS Mode: Full (strict)
Edge Certificates:
  - Always Use HTTPS: On
  - HTTP Strict Transport Security (HSTS): On
  - Minimum TLS Version: TLS 1.2
  - Opportunistic Encryption: On
  - TLS 1.3: On
```

### 2. Custom SSL Certificates
```bash
# Generate SSL certificate with Let's Encrypt
certbot certonly --dns-cloudflare \
  --dns-cloudflare-credentials /path/to/cloudflare.ini \
  -d yourdomain.com -d www.yourdomain.com
```

## Monitoring & Analytics

### 1. CloudFlare Analytics
Monitor CDN performance through CloudFlare dashboard:
- Bandwidth usage
- Request volume
- Cache hit ratio
- Response times
- Security events

### 2. Custom Monitoring
```javascript
// Custom metrics collection
const cdnMetrics = {
  cacheHitRatio: 0,
  responseTime: 0,
  bandwidthSaved: 0
};

// Track cache performance
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const isCacheHit = res.getHeader('x-cache') === 'HIT';
    
    // Update metrics
    if (isCacheHit) {
      cdnMetrics.cacheHitRatio = (cdnMetrics.cacheHitRatio + 1) / 2;
    }
    
    cdnMetrics.responseTime = (cdnMetrics.responseTime + duration) / 2;
  });
  
  next();
});
```

### 3. Performance Budget
Set performance budgets for different metrics:

```yaml
Performance Budget:
  - First Contentful Paint: < 1.5s
  - Largest Contentful Paint: < 2.5s
  - Cumulative Layout Shift: < 0.1
  - First Input Delay: < 100ms
  - Time to Interactive: < 3.0s
```

## Cost Optimization

### 1. CloudFlare Cost Optimization
- Use free tier for development
- Optimize cache rules to reduce origin requests
- Enable Brotli compression
- Use CloudFlare Workers for edge computing

### 2. AWS CloudFront Cost Optimization
- Use appropriate cache behaviors
- Optimize TTL values
- Use S3 for static assets
- Monitor usage with Cost Explorer

## Security Considerations

### 1. DDoS Protection
```yaml
CloudFlare Security:
  - DDoS Protection: On
  - Bot Fight Mode: On
  - Challenge Passage: 30 minutes
  - Security Level: High
```

### 2. WAF Rules
```javascript
// Custom WAF rules
const wafRules = [
  {
    name: "Block SQL Injection",
    condition: "http.request.uri.query contains \"' OR 1=1\"",
    action: "block"
  },
  {
    name: "Rate Limiting",
    condition: "cf.threat_score > 14",
    action: "challenge"
  }
];
```

## Troubleshooting

### Common Issues

1. **Cache Not Working**
   - Check cache headers
   - Verify CDN configuration
   - Test with different browsers/devices

2. **SSL Certificate Issues**
   - Verify domain configuration
   - Check certificate expiration
   - Ensure proper DNS setup

3. **Performance Issues**
   - Monitor cache hit ratio
   - Check origin server response times
   - Optimize images and assets

This CDN configuration guide provides comprehensive setup instructions for optimizing the PM Portfolio Monitor Aggregator's performance and reducing server load through effective content delivery network implementation.
