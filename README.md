# Industry-Level Microservice System

A production-ready microservice architecture with API Gateway, multiple services, Prisma ORM, PostgreSQL, and Nginx reverse proxy.

## Architecture

```
┌─────────────┐
│   Nginx     │ (Port 80/443)
│   Reverse   │
│   Proxy     │
└──────┬──────┘
       │
┌──────▼───────┐
│ API Gateway  │ (Port 3000)
└──────┬───────┘
       │
       ├─────────┬─────────────┬────────────┐
       │         │             │            │
┌──────▼─────┐ ┌─▼──────────┐ ┌─▼─────────┐
│   User     │ │  Product   │ │  Order    │
│  Service   │ │  Service   │ │  Service  │
│ (Port 3001)│ │(Port 3002) │ │(Port 3003)│
└──────┬─────┘ └─────┬──────┘ └─────┬─────┘
       │             │              │
       └─────────────┴──────────────┘
                     │
              ┌──────▼──────┐
              │ PostgreSQL  │
              │  (Port 5432)│
              └─────────────┘
```

## Tech Stack

- **Backend**: Node.js + Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Reverse Proxy**: Nginx
- **Containerization**: Docker & Docker Compose

## Services

### 1. API Gateway (Port 3000)
- Central entry point for all client requests
- Routes requests to appropriate microservices
- Handles authentication and authorization
- Rate limiting and request logging

### 2. User Service (Port 3001)
- User registration and authentication
- User profile management
- JWT token generation and validation

### 3. Product Service (Port 3002)
- Product CRUD operations
- Product catalog management
- Inventory tracking

### 4. Order Service (Port 3003)
- Order creation and management
- Integrates with User and Product services
- Order status tracking

## Getting Started

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose
- PostgreSQL (for local development)

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd Micro_Service_Explore
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

### Development Mode

1. **Start PostgreSQL** (if not using Docker)
   ```bash
   # Make sure PostgreSQL is running on port 5432
   ```

2. **Generate Prisma clients**
   ```bash
   npm run prisma:generate
   ```

3. **Run migrations for each service**
   ```bash
   cd services/user-service && npx prisma migrate dev
   cd ../product-service && npx prisma migrate dev
   cd ../order-service && npx prisma migrate dev
   ```

4. **Start all services**
   ```bash
   npm run dev:all
   ```

   Or start services individually:
   ```bash
   npm run dev:gateway  # API Gateway
   npm run dev:user     # User Service
   npm run dev:product  # Product Service
   npm run dev:order    # Order Service
   ```

### Production Mode (Docker)

1. **Build and start all services**
   ```bash
   npm run docker:up
   ```

2. **Stop all services**
   ```bash
   npm run docker:down
   ```

3. **Rebuild services**
   ```bash
   npm run docker:build
   ```

## API Endpoints

### Via Nginx (Port 80)
```
http://localhost/api/...
```

### Via API Gateway (Port 3000)
```
http://localhost:3000/api/...
```

### User Service
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile (authenticated)
- `PUT /api/users/profile` - Update user profile (authenticated)

### Product Service
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product (authenticated)
- `PUT /api/products/:id` - Update product (authenticated)
- `DELETE /api/products/:id` - Delete product (authenticated)

### Order Service
- `GET /api/orders` - Get user orders (authenticated)
- `GET /api/orders/:id` - Get order by ID (authenticated)
- `POST /api/orders` - Create new order (authenticated)
- `PUT /api/orders/:id/status` - Update order status (authenticated)

## Project Structure

```
Micro_Service_Explore/
├── services/
│   ├── api-gateway/
│   │   ├── src/
│   │   ├── package.json
│   │   └── Dockerfile
│   ├── user-service/
│   │   ├── src/
│   │   ├── prisma/
│   │   ├── package.json
│   │   └── Dockerfile
│   ├── product-service/
│   │   ├── src/
│   │   ├── prisma/
│   │   ├── package.json
│   │   └── Dockerfile
│   └── order-service/
│       ├── src/
│       ├── prisma/
│       ├── package.json
│       └── Dockerfile
├── nginx/
│   ├── nginx.conf
│   └── conf.d/
├── docker-compose.yml
├── init-db.sql
├── package.json
└── README.md
```

## Database Schema Separation

Each microservice has its own database schema:
- User Service: `user` schema
- Product Service: `product` schema
- Order Service: `order` schema

This ensures proper data isolation and independent scaling.

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Environment variable protection
- CORS configuration
- Request validation
- Rate limiting (API Gateway)

## Monitoring & Logging

- Centralized logging through API Gateway
- Request/Response logging
- Error tracking
- Service health checks

## Scaling

Each service can be scaled independently:
```bash
docker-compose up --scale user-service=3 --scale product-service=2
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT
