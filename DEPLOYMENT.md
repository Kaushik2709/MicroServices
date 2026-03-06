# Production Deployment Guide

## Architecture Overview

```
Internet
    ↓
[Load Balancer / CDN]
    ↓
[Nginx Reverse Proxy]
    ↓
[API Gateway Cluster]
    ↓
[Microservices]
    ↓
[PostgreSQL Database]
```

## Pre-Deployment Checklist

### Security
- [ ] Change all default passwords
- [ ] Generate strong JWT secrets
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure CORS for production domains only
- [ ] Enable rate limiting
- [ ] Set up API key authentication for internal services
- [ ] Implement SQL injection prevention
- [ ] Enable security headers (helmet.js)
- [ ] Set up firewall rules
- [ ] Enable database encryption at rest

### Configuration
- [ ] Set NODE_ENV=production in all services
- [ ] Configure production database
- [ ] Set up environment variables securely
- [ ] Configure proper logging levels
- [ ] Set up monitoring and alerting
- [ ] Configure auto-scaling policies
- [ ] Set resource limits (CPU, memory)
- [ ] Configure backup strategies
- [ ] Set up disaster recovery plan

### Testing
- [ ] Run integration tests
- [ ] Perform load testing
- [ ] Test failover scenarios
- [ ] Verify database migrations
- [ ] Test rollback procedures

## Cloud Deployment Options

### Option 1: AWS Deployment

#### Using AWS ECS (Elastic Container Service)

1. **Push Docker images to ECR**
   ```powershell
   # Login to ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ECR_URL

   # Build and tag images
   docker build -t microservice-system/api-gateway ./services/api-gateway
   docker tag microservice-system/api-gateway:latest YOUR_ECR_URL/api-gateway:latest

   # Push to ECR
   docker push YOUR_ECR_URL/api-gateway:latest
   ```

2. **Set up RDS PostgreSQL**
   - Create RDS PostgreSQL instance
   - Configure security groups
   - Update DATABASE_URL environment variables

3. **Create ECS Task Definitions**
   - Define task for each service
   - Configure resource limits
   - Set environment variables

4. **Deploy with Load Balancer**
   - Create Application Load Balancer
   - Configure target groups
   - Set up health checks

#### Using AWS EKS (Kubernetes)

See Kubernetes section below.

### Option 2: Azure Deployment

#### Using Azure Container Instances

```powershell
# Create resource group
az group create --name microservices-rg --location eastus

# Create Azure Container Registry
az acr create --resource-group microservices-rg --name microservicesacr --sku Basic

# Push images
az acr login --name microservicesacr
docker tag api-gateway:latest microservicesacr.azurecr.io/api-gateway:latest
docker push microservicesacr.azurecr.io/api-gateway:latest

# Create Azure Database for PostgreSQL
az postgres server create --resource-group microservices-rg --name microservices-db

# Deploy containers
az container create --resource-group microservices-rg --name api-gateway
```

### Option 3: Google Cloud Platform

#### Using Cloud Run

```powershell
# Build and push to GCR
gcloud builds submit --tag gcr.io/PROJECT_ID/api-gateway

# Deploy to Cloud Run
gcloud run deploy api-gateway --image gcr.io/PROJECT_ID/api-gateway --platform managed

# Set up Cloud SQL for PostgreSQL
gcloud sql instances create microservices-db --database-version=POSTGRES_15
```

### Option 4: DigitalOcean

#### Using App Platform

1. Connect GitHub repository
2. Configure build settings for each service
3. Set environment variables
4. Deploy

## Kubernetes Deployment

### Kubernetes Manifests

Create `k8s/deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
      - name: api-gateway
        image: your-registry/api-gateway:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        - name: USER_SERVICE_URL
          value: "http://user-service:3001"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: api-gateway
spec:
  selector:
    app: api-gateway
  ports:
  - port: 3000
    targetPort: 3000
  type: LoadBalancer
```

### Deploy to Kubernetes

```powershell
# Apply configurations
kubectl apply -f k8s/

# Check deployments
kubectl get deployments
kubectl get pods
kubectl get services

# Scale services
kubectl scale deployment api-gateway --replicas=5
```

## Environment Variables for Production

Create `.env.production`:

```env
# Production Database
DATABASE_URL=postgresql://user:password@production-db:5432/microservices

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-super-secure-production-secret-key

# Service URLs
USER_SERVICE_URL=http://user-service:3001
PRODUCT_SERVICE_URL=http://product-service:3002
ORDER_SERVICE_URL=http://order-service:3003

# CORS
CORS_ORIGIN=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Node Environment
NODE_ENV=production

# Logging
LOG_LEVEL=info
```

## SSL/HTTPS Configuration

### Nginx with Let's Encrypt

Update `nginx/conf.d/api-gateway.conf`:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Rest of configuration...
}
```

### Obtaining SSL Certificate with Certbot

```powershell
# Install certbot
docker run -it --rm --name certbot `
  -v "/etc/letsencrypt:/etc/letsencrypt" `
  -v "/var/lib/letsencrypt:/var/lib/letsencrypt" `
  certbot/certbot certonly --standalone -d api.yourdomain.com
```

## Monitoring and Logging

### Add Prometheus for Metrics

`docker-compose.prod.yml`:

```yaml
prometheus:
  image: prom/prometheus
  ports:
    - "9090:9090"
  volumes:
    - ./prometheus.yml:/etc/prometheus/prometheus.yml
    - prometheus_data:/prometheus

grafana:
  image: grafana/grafana
  ports:
    - "3001:3000"
  volumes:
    - grafana_data:/var/lib/grafana
  environment:
    - GF_SECURITY_ADMIN_PASSWORD=admin
```

### Add ELK Stack for Logging

```yaml
elasticsearch:
  image: elasticsearch:8.11.0
  environment:
    - discovery.type=single-node
  ports:
    - "9200:9200"

logstash:
  image: logstash:8.11.0
  volumes:
    - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf

kibana:
  image: kibana:8.11.0
  ports:
    - "5601:5601"
  environment:
    - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
```

## Database Management

### Backup Strategy

```powershell
# Automated daily backups
docker exec microservice_postgres pg_dump -U admin microservices > backup_$(date +%Y%m%d).sql

# Restore from backup
cat backup_20240306.sql | docker exec -i microservice_postgres psql -U admin -d microservices
```

### Migration Strategy

```powershell
# Always test migrations in staging first
cd services/user-service
npx prisma migrate deploy

# If rollback needed
npx prisma migrate resolve --rolled-back "migration_name"
```

## Scaling Strategies

### Horizontal Scaling

```powershell
# Docker Compose
docker-compose up --scale user-service=3 --scale product-service=2

# Kubernetes
kubectl scale deployment user-service --replicas=5
```

### Vertical Scaling

Update resource limits in docker-compose or k8s manifests.

### Auto-scaling (Kubernetes)

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-gateway-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-gateway
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

## CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Microservices

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Build Docker images
      run: |
        docker-compose build
    
    - name: Run tests
      run: |
        npm test
    
    - name: Push to registry
      run: |
        echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
        docker-compose push
    
    - name: Deploy to production
      run: |
        # Deploy commands here
```

## Health Checks and Monitoring

### Health Check Endpoints

All services implement `/health`:

```javascript
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

### Monitoring Tools

1. **Uptime Monitoring**: Use services like UptimeRobot, Pingdom
2. **Application Performance**: New Relic, DataDog, Dynatrace
3. **Error Tracking**: Sentry, Rollbar
4. **Log Aggregation**: ELK Stack, Splunk, CloudWatch

## Cost Optimization

1. **Use Reserved Instances** for predictable workloads
2. **Implement Auto-scaling** to match demand
3. **Use Spot Instances** for non-critical services
4. **Optimize Docker Images** (use Alpine, multi-stage builds)
5. **Database Connection Pooling**
6. **Implement Caching** (Redis, CDN)

## Disaster Recovery

### Backup Plan
- Database: Daily automated backups
- Code: Version control (Git)
- Configuration: Infrastructure as Code
- Secrets: Encrypted backup

### Recovery Procedures
1. Restore database from backup
2. Deploy latest stable version
3. Verify all services are healthy
4. Test critical flows
5. Monitor for issues

## Security Best Practices

1. **Use secrets management** (AWS Secrets Manager, HashiCorp Vault)
2. **Implement API Gateway authentication**
3. **Enable audit logging**
4. **Regular security updates**
5. **Penetration testing**
6. **DDoS protection** (CloudFlare, AWS Shield)
7. **Data encryption** (at rest and in transit)

## Performance Optimization

1. **Database Indexing**
2. **Query Optimization**
3. **Implement Caching**
4. **Use CDN for static assets**
5. **Enable Gzip compression**
6. **Optimize Docker images**
7. **Use Connection Pooling**
8. **Implement Load Balancing**

## Maintenance Windows

Plan for:
- Database maintenance
- Security patches
- Service updates
- Infrastructure updates

Use blue-green deployment or rolling updates for zero-downtime deployments.

## Support and Documentation

- Maintain runbooks for common issues
- Document deployment procedures
- Create troubleshooting guides
- Set up on-call rotation
- Implement incident response plan

---

For development setup, see [DEVELOPMENT.md](DEVELOPMENT.md)
For quick local testing, see [QUICKSTART.md](QUICKSTART.md)
