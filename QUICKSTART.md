# Quick Start Guide

Get your microservice system running in minutes!

## 🚀 Quick Setup (Docker - Recommended)

### Prerequisites
- Docker Desktop installed and running
- 8GB RAM minimum

### Steps

1. **Clone/Navigate to the project**
   ```powershell
   cd Micro_Service_Explore
   ```

2. **Start all services**
   ```powershell
   docker-compose up -d
   ```

3. **Wait for services to be ready** (about 30-60 seconds)
   ```powershell
   docker-compose logs -f
   # Press Ctrl+C when you see all services running
   ```

4. **Test the system**
   ```powershell
   # Check API Gateway
   curl http://localhost:3000/health
   
   # Or via Nginx
   curl http://localhost/health
   ```

**That's it!** Your microservice system is running:
- API Gateway: http://localhost:3000
- User Service: http://localhost:3001
- Product Service: http://localhost:3002
- Order Service: http://localhost:3003
- Nginx: http://localhost

## 💻 Local Development Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### Steps

1. **Install dependencies**
   ```powershell
   .\setup.ps1
   ```

2. **Start PostgreSQL** (if not using Docker)
   ```powershell
   # Or start just PostgreSQL via Docker
   docker-compose up postgres -d
   ```

3. **Run database migrations**
   ```powershell
   cd services/user-service
   npx prisma migrate dev --name init
   
   cd ../product-service
   npx prisma migrate dev --name init
   
   cd ../order-service
   npx prisma migrate dev --name init
   
   cd ../..
   ```

4. **Start all services**
   ```powershell
   npm run dev:all
   ```

## 🧪 Testing the API

### 1. Register a User

```powershell
curl -X POST http://localhost:3000/api/users/register `
  -H "Content-Type: application/json" `
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

Copy the `token` from the response.

### 2. Create a Product

```powershell
$token = "YOUR_TOKEN_HERE"

curl -X POST http://localhost:3000/api/products `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d '{
    "name": "Laptop",
    "description": "Gaming laptop",
    "price": 1299.99,
    "stock": 10,
    "category": "Electronics",
    "sku": "LAP001"
  }'
```

Copy the product `id` from the response.

### 3. Create an Order

```powershell
$token = "YOUR_TOKEN_HERE"
$productId = "YOUR_PRODUCT_ID_HERE"

curl -X POST http://localhost:3000/api/orders `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d "{
    \"items\": [
      {
        \"productId\": \"$productId\",
        \"quantity\": 1
      }
    ]
  }"
```

### 4. View Your Orders

```powershell
$token = "YOUR_TOKEN_HERE"

curl http://localhost:3000/api/orders `
  -H "Authorization: Bearer $token"
```

## 📚 More Examples

See [API_EXAMPLES.md](API_EXAMPLES.md) for comprehensive API testing examples.

## 🛠️ Common Commands

### Docker Commands

```powershell
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild services
docker-compose up --build

# Remove all data (⚠️ destructive)
docker-compose down -v
```

### Development Commands

```powershell
# Start all services in dev mode
npm run dev:all

# Start individual services
npm run dev:gateway
npm run dev:user
npm run dev:product
npm run dev:order

# Generate Prisma clients
npm run prisma:generate

# View database with Prisma Studio
cd services/user-service
npx prisma studio
```

## 🔍 Checking Service Health

```powershell
# All services should return {"status":"healthy"}
curl http://localhost:3000/health  # API Gateway
curl http://localhost:3001/health  # User Service
curl http://localhost:3002/health  # Product Service
curl http://localhost:3003/health  # Order Service
```

## 🐛 Troubleshooting

### Services won't start
- Check if ports 3000-3003, 5432, and 80 are available
- Verify Docker Desktop is running
- Check logs: `docker-compose logs`

### Database connection errors
- Wait 30 seconds for PostgreSQL to fully start
- Check logs: `docker-compose logs postgres`
- Verify DATABASE_URL in .env files

### Authentication errors
- Ensure you're using the token from the login/register response
- Token format: `Authorization: Bearer YOUR_TOKEN`
- Tokens expire after 7 days by default

## 📖 Next Steps

1. Read [DEVELOPMENT.md](DEVELOPMENT.md) for detailed development guide
2. Explore [API_EXAMPLES.md](API_EXAMPLES.md) for all API endpoints
3. Check [README.md](README.md) for architecture overview

## 🆘 Getting Help

If you encounter issues:
1. Check service logs: `docker-compose logs -f`
2. Verify all services are running: `docker-compose ps`
3. Review the troubleshooting section in [DEVELOPMENT.md](DEVELOPMENT.md)

## 🎉 Success!

If all health checks pass and you can create users/products/orders, your microservice system is working perfectly!

Happy coding! 🚀
