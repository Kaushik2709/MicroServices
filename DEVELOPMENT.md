# Development Guide

This guide provides detailed instructions for developing and extending the microservice system.

## Project Structure

```
Micro_Service_Explore/
├── services/
│   ├── api-gateway/           # API Gateway service
│   │   ├── src/
│   │   │   ├── server.js      # Main server file
│   │   │   ├── routes/        # Route definitions
│   │   │   └── middleware/    # Authentication, logging, error handling
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── user-service/          # User management service
│   │   ├── src/
│   │   │   ├── server.js      # Main server file
│   │   │   ├── routes/        # Auth and user routes
│   │   │   ├── controllers/   # Business logic
│   │   │   └── middleware/    # Authentication, error handling
│   │   ├── prisma/
│   │   │   └── schema.prisma  # Database schema
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── product-service/       # Product catalog service
│   │   ├── src/
│   │   │   ├── server.js
│   │   │   ├── routes/
│   │   │   ├── controllers/
│   │   │   └── middleware/
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   └── order-service/         # Order management service
│       ├── src/
│       │   ├── server.js
│       │   ├── routes/
│       │   ├── controllers/
│       │   └── middleware/
│       ├── prisma/
│       │   └── schema.prisma
│       ├── package.json
│       └── Dockerfile
│
├── nginx/                     # Nginx reverse proxy config
│   ├── nginx.conf
│   └── conf.d/
│       └── api-gateway.conf
│
├── docker-compose.yml         # Docker orchestration
├── init-db.sql               # Database initialization
├── package.json              # Root package.json
└── README.md
```

## Development Workflow

### 1. Setting Up Local Development

#### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Docker (optional, for containerized development)

#### Initial Setup

```powershell
# Clone and navigate to project
cd Micro_Service_Explore

# Run setup script
.\setup.ps1

# Or manually install dependencies
npm install
cd services/api-gateway && npm install && cd ../..
cd services/user-service && npm install && cd ../..
cd services/product-service && npm install && cd ../..
cd services/order-service && npm install && cd ../..
```

### 2. Database Setup

#### Option A: Local PostgreSQL

```powershell
# Create database
psql -U postgres -c "CREATE DATABASE microservices;"

# Run migrations for each service
cd services/user-service
npx prisma migrate dev --name init
npx prisma generate

cd ../product-service
npx prisma migrate dev --name init
npx prisma generate

cd ../order-service
npx prisma migrate dev --name init
npx prisma generate
```

#### Option B: Docker PostgreSQL

```powershell
# Start only PostgreSQL
docker-compose up postgres -d

# Wait for PostgreSQL to be ready, then run migrations
cd services/user-service && npx prisma migrate dev && cd ../..
cd services/product-service && npx prisma migrate dev && cd ../..
cd services/order-service && npx prisma migrate dev && cd ../..
```

### 3. Running Services

#### Development Mode (Individual Services)

```powershell
# Terminal 1 - API Gateway
cd services/api-gateway
npm run dev

# Terminal 2 - User Service
cd services/user-service
npm run dev

# Terminal 3 - Product Service
cd services/product-service
npm run dev

# Terminal 4 - Order Service
cd services/order-service
npm run dev
```

#### Development Mode (All Services)

```powershell
# From root directory
npm run dev:all
```

#### Docker Mode

```powershell
# Build and start all services
docker-compose up --build

# Or in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### 4. Database Operations

#### Prisma Commands

```powershell
# Generate Prisma Client
cd services/user-service
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# Apply pending migrations
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset

# Open Prisma Studio (GUI)
npx prisma studio
```

## Adding a New Service

### Step 1: Create Service Directory

```powershell
mkdir services/new-service
cd services/new-service
npm init -y
```

### Step 2: Install Dependencies

```powershell
npm install express @prisma/client dotenv cors helmet express-validator
npm install -D nodemon prisma
```

### Step 3: Create Prisma Schema

Create `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model YourModel {
  id        String   @id @default(uuid())
  // Add your fields here
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("your_table_name")
}
```

### Step 4: Create Service Structure

```
new-service/
├── src/
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   └── middleware/
├── prisma/
│   └── schema.prisma
├── .env
├── package.json
└── Dockerfile
```

### Step 5: Update Docker Compose

Add service to `docker-compose.yml`:

```yaml
new-service:
  build:
    context: ./services/new-service
    dockerfile: Dockerfile
  container_name: new-service
  environment:
    NODE_ENV: production
    PORT: 3004
    DATABASE_URL: postgresql://admin:admin123@postgres:5432/microservices?schema=new_service
  ports:
    - "3004:3004"
  depends_on:
    postgres:
      condition: service_healthy
  networks:
    - microservice-network
  restart: unless-stopped
```

### Step 6: Update API Gateway

Add routes in `services/api-gateway/src/routes/index.js`:

```javascript
router.use('/new-resource', createProxyMiddleware({
  target: process.env.NEW_SERVICE_URL || 'http://localhost:3004',
  ...proxyOptions
}));
```

## Best Practices

### 1. Error Handling

Always use try-catch blocks and pass errors to the next middleware:

```javascript
const controller = async (req, res, next) => {
  try {
    // Your logic here
  } catch (error) {
    next(error);
  }
};
```

### 2. Input Validation

Use express-validator for all endpoints:

```javascript
const validation = [
  body('field').notEmpty().withMessage('Field is required'),
  body('email').isEmail().withMessage('Valid email required')
];

router.post('/endpoint', validation, controller);
```

### 3. Authentication

- User Service: Handles JWT generation
- API Gateway: Validates JWT and forwards user info
- Other Services: Read user info from headers

```javascript
// In microservices
const userId = req.headers['x-user-id'];
const userEmail = req.headers['x-user-email'];
```

### 4. Inter-Service Communication

Use axios for HTTP calls between services:

```javascript
const axios = require('axios');

try {
  const response = await axios.get(`${SERVICE_URL}/endpoint`);
  const data = response.data;
} catch (error) {
  if (error.response) {
    // Service returned an error
  } else {
    // Service is down
  }
}
```

### 5. Database Transactions

Use Prisma transactions for operations that must succeed or fail together:

```javascript
const result = await prisma.$transaction(async (prisma) => {
  const user = await prisma.user.create({ data: userData });
  const profile = await prisma.profile.create({ data: { userId: user.id } });
  return { user, profile };
});
```

## Testing

### Manual Testing

Use the examples in `API_EXAMPLES.md` to test endpoints.

### Automated Testing (Future Enhancement)

```powershell
# Install testing dependencies
npm install -D jest supertest

# Run tests
npm test
```

## Debugging

### Viewing Logs

```powershell
# Docker logs
docker-compose logs -f service-name

# Follow logs for all services
docker-compose logs -f
```

### Database Inspection

```powershell
# Connect to PostgreSQL
docker exec -it microservice_postgres psql -U admin -d microservices

# List schemas
\dn

# Set schema and view tables
SET search_path TO user;
\dt

# View data
SELECT * FROM users;
```

### Prisma Studio

```powershell
cd services/user-service
npx prisma studio
# Opens GUI at http://localhost:5555
```

## Performance Optimization

### 1. Database Indexing

Add indexes in Prisma schema:

```prisma
model User {
  email String @unique
  
  @@index([email])
}
```

### 2. Caching

Consider adding Redis for caching:

```yaml
redis:
  image: redis:alpine
  ports:
    - "6379:6379"
```

### 3. Rate Limiting

Already implemented in API Gateway. Adjust limits in `.env`:

```
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Deployment

### Production Checklist

- [ ] Update all JWT secrets
- [ ] Set strong database passwords
- [ ] Enable HTTPS in Nginx
- [ ] Set NODE_ENV=production
- [ ] Configure proper CORS origins
- [ ] Enable health monitoring
- [ ] Set up log aggregation
- [ ] Configure automatic backups
- [ ] Implement proper secrets management

### Environment Variables

Always use environment variables for:
- Database credentials
- API keys
- Service URLs
- JWT secrets
- Port numbers

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```powershell
   # Find process using port
   Get-NetTCPConnection -LocalPort 3000
   # Kill process
   Stop-Process -Id <PID>
   ```

2. **Prisma Client not generated**
   ```powershell
   cd services/user-service
   npx prisma generate
   ```

3. **Database connection failed**
   - Check PostgreSQL is running
   - Verify DATABASE_URL in .env
   - Ensure database and schemas exist

4. **Inter-service communication fails**
   - Check all services are running
   - Verify service URLs in .env
   - Check firewall/network settings

## Resources

- [Express.js Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
