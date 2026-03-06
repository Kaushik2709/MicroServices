-- Initialize database and schemas for microservices
-- This script runs automatically when the PostgreSQL container starts

-- Create schemas for each microservice
CREATE SCHEMA IF NOT EXISTS "user";
CREATE SCHEMA IF NOT EXISTS "product";
CREATE SCHEMA IF NOT EXISTS "order";

-- Grant permissions
GRANT ALL PRIVILEGES ON SCHEMA "user" TO admin;
GRANT ALL PRIVILEGES ON SCHEMA "product" TO admin;
GRANT ALL PRIVILEGES ON SCHEMA "order" TO admin;
