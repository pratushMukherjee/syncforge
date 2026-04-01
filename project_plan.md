# SyncForge - Project Plan

## Goals
SyncForge is an enterprise integration platform designed to demonstrate competency in building the types of systems used in Leidos Digital Modernization projects. It manages connections between HR/ERP enterprise systems (SAP HR, Workday, Oracle ERP), processes real-time webhook events, tracks synchronization job status, and provides authenticated REST API access.

## Technical Decisions

### TypeScript + Express
Chosen for type safety and widespread enterprise adoption. Strict mode ensures robust type checking across the entire codebase, catching errors at compile time rather than runtime.

### Prisma ORM + SQLite
Prisma provides type-safe database access with auto-generated client types. SQLite eliminates external database dependencies, making the project zero-config for reviewers. The schema can be migrated to PostgreSQL or SQL Server for production with a single configuration change.

### JWT Authentication
Standard token-based authentication using bcryptjs for password hashing and jsonwebtoken for stateless session management. Supports role-based access (admin, editor, viewer).

### Service Layer Architecture
Routes handle HTTP concerns (parsing requests, sending responses). Services contain business logic and database operations. This separation makes the code testable and maintainable.

## Implementation Approach

1. **Schema First**: Define the Prisma schema with all models and relationships before writing application code.
2. **Services Layer**: Implement business logic in service modules, keeping routes thin.
3. **Authentication**: JWT-based auth middleware that protects routes while allowing unauthenticated webhook ingestion.
4. **Testing**: Comprehensive test suite using Jest + supertest, testing each API endpoint with a clean database per test.
5. **Seed Data**: Realistic sample data showing HR/ERP integration scenarios.

## API Design
RESTful endpoints organized by domain:
- `/api/auth` - Authentication (register, login)
- `/api/integrations` - CRUD for integration configurations
- `/api/sync` - Trigger and monitor sync jobs
- `/api/webhooks` - Ingest and query webhook events
