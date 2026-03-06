# Setup script for the microservice system

Write-Host "🚀 Setting up Microservice System..." -ForegroundColor Cyan
Write-Host ""

# Check if Docker is installed
Write-Host "Checking dependencies..." -ForegroundColor Yellow
if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    exit 1
}

if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Docker and Node.js are installed" -ForegroundColor Green
Write-Host ""

# Copy .env.example to .env files
Write-Host "Setting up environment files..." -ForegroundColor Yellow
if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "✅ Created root .env file" -ForegroundColor Green
}

Write-Host ""
Write-Host "Installing npm dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "Installing service dependencies..." -ForegroundColor Yellow

$services = @("api-gateway", "user-service", "product-service", "order-service")

foreach ($service in $services) {
    Write-Host "Installing $service dependencies..." -ForegroundColor Cyan
    Set-Location "services/$service"
    npm install
    Set-Location "../.."
    Write-Host "✅ $service dependencies installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "🎉 Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Make sure PostgreSQL is running (or use Docker Compose)" -ForegroundColor White
Write-Host "2. Run migrations for each service:" -ForegroundColor White
Write-Host "   - cd services/user-service && npx prisma migrate dev" -ForegroundColor Gray
Write-Host "   - cd services/product-service && npx prisma migrate dev" -ForegroundColor Gray
Write-Host "   - cd services/order-service && npx prisma migrate dev" -ForegroundColor Gray
Write-Host "3. Start all services: npm run dev:all" -ForegroundColor White
Write-Host "   OR use Docker: npm run docker:up" -ForegroundColor White
Write-Host ""
