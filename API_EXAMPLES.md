# API Testing Examples

This file contains example API requests to test the microservice system.

## Using curl

### 1. Health Checks

```powershell
# API Gateway
curl http://localhost:3000/health

# User Service
curl http://localhost:3001/health

# Product Service
curl http://localhost:3002/health

# Order Service
curl http://localhost:3003/health

# Nginx (if running)
curl http://localhost/health
```

### 2. User Service - Register

```powershell
curl -X POST http://localhost:3000/api/users/register `
  -H "Content-Type: application/json" `
  -d '{
    "email": "john@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "1234567890"
  }'
```

### 3. User Service - Login

```powershell
curl -X POST http://localhost:3000/api/users/login `
  -H "Content-Type: application/json" `
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Save the token from the response for authenticated requests.

### 4. User Service - Get Profile

```powershell
$token = "YOUR_JWT_TOKEN_HERE"
curl http://localhost:3000/api/users/profile `
  -H "Authorization: Bearer $token"
```

### 5. Product Service - Create Product

```powershell
$token = "YOUR_JWT_TOKEN_HERE"
curl -X POST http://localhost:3000/api/products `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d '{
    "name": "Laptop",
    "description": "High-performance laptop",
    "price": 999.99,
    "stock": 50,
    "category": "Electronics",
    "sku": "LAP001",
    "imageUrl": "https://example.com/laptop.jpg"
  }'
```

### 6. Product Service - Get All Products

```powershell
curl "http://localhost:3000/api/products?page=1&limit=10"
```

### 7. Product Service - Get Product by ID

```powershell
curl http://localhost:3000/api/products/PRODUCT_ID_HERE
```

### 8. Product Service - Update Product

```powershell
$token = "YOUR_JWT_TOKEN_HERE"
curl -X PUT http://localhost:3000/api/products/PRODUCT_ID_HERE `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d '{
    "price": 899.99,
    "stock": 45
  }'
```

### 9. Order Service - Create Order

```powershell
$token = "YOUR_JWT_TOKEN_HERE"
curl -X POST http://localhost:3000/api/orders `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d '{
    "items": [
      {
        "productId": "PRODUCT_ID_HERE",
        "quantity": 2
      }
    ]
  }'
```

### 10. Order Service - Get User Orders

```powershell
$token = "YOUR_JWT_TOKEN_HERE"
curl "http://localhost:3000/api/orders?page=1&limit=10" `
  -H "Authorization: Bearer $token"
```

### 11. Order Service - Get Order by ID

```powershell
$token = "YOUR_JWT_TOKEN_HERE"
curl http://localhost:3000/api/orders/ORDER_ID_HERE `
  -H "Authorization: Bearer $token"
```

### 12. Order Service - Update Order Status

```powershell
$token = "YOUR_JWT_TOKEN_HERE"
curl -X PUT http://localhost:3000/api/orders/ORDER_ID_HERE/status `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d '{
    "status": "CONFIRMED"
  }'
```

### 13. Order Service - Cancel Order

```powershell
$token = "YOUR_JWT_TOKEN_HERE"
curl -X DELETE http://localhost:3000/api/orders/ORDER_ID_HERE `
  -H "Authorization: Bearer $token"
```

## Full Test Flow

### Step 1: Register a user
```powershell
$registerResponse = curl -X POST http://localhost:3000/api/users/register `
  -H "Content-Type: application/json" `
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "firstName": "Test",
    "lastName": "User"
  }' | ConvertFrom-Json

$token = $registerResponse.token
Write-Host "Token: $token"
```

### Step 2: Create a product
```powershell
$productResponse = curl -X POST http://localhost:3000/api/products `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d '{
    "name": "Test Product",
    "description": "A test product",
    "price": 49.99,
    "stock": 100,
    "category": "Test",
    "sku": "TEST001"
  }' | ConvertFrom-Json

$productId = $productResponse.product.id
Write-Host "Product ID: $productId"
```

### Step 3: Create an order
```powershell
$orderResponse = curl -X POST http://localhost:3000/api/orders `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d "{
    \"items\": [
      {
        \"productId\": \"$productId\",
        \"quantity\": 2
      }
    ]
  }" | ConvertFrom-Json

$orderId = $orderResponse.order.id
Write-Host "Order ID: $orderId"
```

### Step 4: Get order details
```powershell
curl http://localhost:3000/api/orders/$orderId `
  -H "Authorization: Bearer $token"
```

## Alternative: Using Invoke-RestMethod (PowerShell)

```powershell
# Register
$registerBody = @{
    email = "test@example.com"
    password = "test123"
    firstName = "Test"
    lastName = "User"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/users/register" `
    -Method Post `
    -ContentType "application/json" `
    -Body $registerBody

$token = $response.token

# Get profile
$headers = @{
    Authorization = "Bearer $token"
}

$profile = Invoke-RestMethod -Uri "http://localhost:3000/api/users/profile" `
    -Method Get `
    -Headers $headers

$profile
```

## Notes

- Replace `YOUR_JWT_TOKEN_HERE`, `PRODUCT_ID_HERE`, and `ORDER_ID_HERE` with actual values
- The API Gateway runs on port 3000 by default
- All authenticated requests require the `Authorization: Bearer TOKEN` header
- Order statuses: PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED
