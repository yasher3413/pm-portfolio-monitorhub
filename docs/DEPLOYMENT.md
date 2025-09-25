# Deployment Guide

This guide covers deploying the PM Portfolio Monitor Aggregator to various environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Docker Deployment](#docker-deployment)
- [Kubernetes Deployment](#kubernetes-deployment)
- [Production Setup](#production-setup)
- [CDN Configuration](#cdn-configuration)
- [Monitoring & Logging](#monitoring--logging)

## Prerequisites

### Required Tools
- Node.js 18+
- npm/yarn
- Docker & Docker Compose
- Kubernetes cluster (for K8s deployment)
- kubectl (for K8s deployment)

### Required Services
- PostgreSQL 15+
- Redis 7+
- Domain name (for production)
- SSL certificate (for production)

## Local Development

### 1. Clone and Setup
```bash
git clone <repository-url>
cd pm-portfolio-aggregator
chmod +x scripts/setup.sh
./scripts/setup.sh
```

### 2. Configure Environment Variables
Update `server/.env` with your actual values:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/pm_portfolio_db"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-jwt-key"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"
MAILCHIMP_API_KEY="your-mailchimp-api-key"
MAILCHIMP_LIST_ID="your-mailchimp-list-id"
GA_MEASUREMENT_ID="G-XXXXXXXXXX"
```

### 3. Start Services
```bash
# Start database and cache
docker-compose up postgres redis -d

# Run database migrations
cd server
npm run db:migrate

# Start development servers
npm run dev
```

### 4. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Database: localhost:5432
- Redis: localhost:6379

## Docker Deployment

### 1. Build Images
```bash
# Build backend image
docker build -f docker/Dockerfile.backend -t pm-portfolio-backend .

# Build frontend image
docker build -f docker/Dockerfile.frontend -t pm-portfolio-frontend .
```

### 2. Run with Docker Compose
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
MAILCHIMP_API_KEY=your-mailchimp-api-key
MAILCHIMP_LIST_ID=your-mailchimp-list-id
GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

## Kubernetes Deployment

### 1. Prerequisites
- Kubernetes cluster (v1.20+)
- kubectl configured
- Ingress controller (nginx recommended)
- cert-manager for SSL certificates

### 2. Deploy Application
```bash
# Create namespace and resources
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml

# Deploy database and cache
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/redis.yaml

# Deploy application
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml

# Check deployment status
kubectl get pods -n pm-portfolio
kubectl get services -n pm-portfolio
```

### 3. Configure Ingress
Update `k8s/frontend.yaml` with your domain:
```yaml
spec:
  rules:
  - host: monitorhub.yourdomain.com  # Update this
```

### 4. SSL Certificate
If using cert-manager:
```bash
# Create ClusterIssuer
kubectl apply -f - <<EOF
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: your-email@domain.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
EOF
```

## Production Setup

### 1. Domain Configuration
1. Purchase a domain name
2. Point DNS to your server/load balancer
3. Configure SSL certificate

### 2. Environment Variables
Set production environment variables:
```bash
export NODE_ENV=production
export DATABASE_URL=postgresql://user:pass@prod-db:5432/pm_portfolio_db
export REDIS_URL=redis://prod-redis:6379
export JWT_SECRET=your-production-jwt-secret
```

### 3. Database Setup
```bash
# Run migrations
kubectl exec -it deployment/backend -n pm-portfolio -- npx prisma migrate deploy

# Seed initial data
kubectl exec -it deployment/backend -n pm-portfolio -- npm run db:seed
```

### 4. Performance Optimization
- Enable Redis caching
- Configure CDN (see CDN Configuration)
- Set up monitoring and alerting
- Configure log aggregation

## CDN Configuration

### CloudFlare Setup
1. Create CloudFlare account
2. Add your domain
3. Configure DNS records
4. Enable caching rules:
   ```
   # Static assets
   *.css, *.js, *.png, *.jpg, *.jpeg, *.gif, *.ico, *.svg
   Cache Level: Cache Everything
   Edge Cache TTL: 1 month
   
   # API responses
   /api/*
   Cache Level: Bypass Cache
   ```

### AWS CloudFront
1. Create CloudFront distribution
2. Set origin to your load balancer
3. Configure behaviors:
   ```json
   {
     "PathPattern": "/static/*",
     "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad",
     "TTL": 31536000
   }
   ```

## Monitoring & Logging

### Application Monitoring
```bash
# Install Prometheus and Grafana
kubectl apply -f monitoring/prometheus.yaml
kubectl apply -f monitoring/grafana.yaml

# Access Grafana
kubectl port-forward svc/grafana 3000:3000 -n monitoring
```

### Log Aggregation
```bash
# Install ELK Stack
kubectl apply -f logging/elasticsearch.yaml
kubectl apply -f logging/kibana.yaml
kubectl apply -f logging/filebeat.yaml
```

### Health Checks
- Application health: `/health`
- Database health: `/health/db`
- Redis health: `/health/redis`

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   # Check database status
   kubectl get pods -n pm-portfolio | grep postgres
   
   # Check logs
   kubectl logs deployment/postgres -n pm-portfolio
   ```

2. **Redis Connection Failed**
   ```bash
   # Check Redis status
   kubectl get pods -n pm-portfolio | grep redis
   
   # Test Redis connection
   kubectl exec -it deployment/redis -n pm-portfolio -- redis-cli ping
   ```

3. **Frontend Not Loading**
   ```bash
   # Check frontend pods
   kubectl get pods -n pm-portfolio | grep frontend
   
   # Check ingress
   kubectl get ingress -n pm-portfolio
   ```

### Performance Issues

1. **Slow API Responses**
   - Check Redis cache hit rate
   - Monitor database query performance
   - Review application logs for bottlenecks

2. **High Memory Usage**
   - Check for memory leaks
   - Optimize Docker images
   - Adjust resource limits

## Security Considerations

1. **Secrets Management**
   - Use Kubernetes secrets
   - Rotate JWT secrets regularly
   - Encrypt sensitive data

2. **Network Security**
   - Configure network policies
   - Use TLS everywhere
   - Implement rate limiting

3. **Application Security**
   - Regular security updates
   - Dependency vulnerability scanning
   - Input validation and sanitization

## Backup Strategy

1. **Database Backups**
   ```bash
   # Create backup job
   kubectl apply -f backup/postgres-backup.yaml
   ```

2. **Application Data**
   - Regular Redis snapshots
   - File system backups
   - Configuration backups

This deployment guide provides a comprehensive overview of deploying the PM Portfolio Monitor Aggregator across different environments. Adjust the configurations based on your specific requirements and infrastructure.
