# SyncForge

**Enterprise Integration Platform** -- connecting HR/ERP systems with real-time data synchronization.

SyncForge is a backend platform for managing integrations between enterprise systems such as SAP HR, Workday, and Oracle ERP. It provides authenticated REST APIs for configuring integrations, triggering data sync jobs, and processing webhook events from external systems.

Built as a portfolio project demonstrating enterprise application development patterns relevant to Leidos Digital Modernization.

## Architecture

```
┌──────────┐     ┌──────────────┐     ┌──────────────┐
│  Client   │────>│  Express API │────>│   Prisma ORM │
│           │     │  (JWT Auth)  │     │   (SQLite)   │
└──────────┘     └──────┬───────┘     └──────────────┘
                        │
        ┌───────────────┼───────────────┐
        v               v               v
┌──────────────┐ ┌─────────────┐ ┌────────────┐
│ Integrations │ │  Sync Jobs  │ │  Webhooks  │
│   Service    │ │   Service   │ │  Service   │
└──────────────┘ └─────────────┘ └────────────┘
```

## Tech Stack

- **Runtime**: Node.js + TypeScript (strict mode)
- **Framework**: Express.js
- **ORM**: Prisma with SQLite
- **Auth**: JWT (jsonwebtoken) + bcryptjs password hashing
- **Testing**: Jest + supertest

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Login and receive JWT token |
| GET | `/api/integrations` | Yes | List user's integrations |
| GET | `/api/integrations/:id` | Yes | Get integration by ID |
| POST | `/api/integrations` | Yes | Create a new integration |
| PUT | `/api/integrations/:id` | Yes | Update an integration |
| DELETE | `/api/integrations/:id` | Yes | Delete an integration |
| POST | `/api/sync` | Yes | Trigger a sync job |
| GET | `/api/sync/:integrationId` | Yes | List sync jobs for integration |
| GET | `/api/sync/job/:id` | Yes | Get a single sync job |
| POST | `/api/webhooks/:integrationId` | No | Receive a webhook event |
| GET | `/api/webhooks/:integrationId` | Yes | List webhook events |
| GET | `/api/health` | No | Health check |

## Database Schema

- **User** -- accounts with email, hashed password, and role (admin/editor/viewer)
- **Integration** -- configuration for a source-to-target system connection
- **SyncJob** -- execution record for a data synchronization run
- **WebhookEvent** -- incoming event from an external system

## Authentication Flow

1. Client registers or logs in via `/api/auth/*`
2. Server returns a signed JWT token (24h expiry)
3. Client includes token in `Authorization: Bearer <token>` header
4. Auth middleware verifies token and attaches user info to request
5. Webhook POST endpoints are intentionally unauthenticated (external systems)

## Setup

```bash
# Install dependencies
npm install

# Create database and apply schema
npx prisma db push

# (Optional) Generate Prisma client
npx prisma generate

# (Optional) Seed sample data
npm run db:seed

# Start the server
npm start
```

The server starts on port 3000 by default.

## Running Tests

```bash
npm test
```

Runs 13 tests across 4 test suites covering authentication, integrations, sync jobs, and webhooks.

## Project Structure

```
syncforge/
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Sample data seeder
├── src/
│   ├── index.ts            # Server entry point
│   ├── app.ts              # Express app configuration
│   ├── config.ts           # Environment configuration
│   ├── middleware/
│   │   ├── auth.ts         # JWT authentication middleware
│   │   └── errorHandler.ts # Global error handler
│   ├── routes/
│   │   ├── auth.ts         # Auth endpoints
│   │   ├── integrations.ts # Integration CRUD endpoints
│   │   ├── syncJobs.ts     # Sync job endpoints
│   │   └── webhooks.ts     # Webhook endpoints
│   ├── services/
│   │   ├── authService.ts  # Password hashing and JWT
│   │   ├── integrationService.ts
│   │   ├── syncService.ts
│   │   └── webhookService.ts
│   └── types/
│       └── index.ts        # TypeScript interfaces
├── tests/
│   ├── setup.ts            # Test helpers and DB setup
│   ├── auth.test.ts
│   ├── integrations.test.ts
│   ├── syncJobs.test.ts
│   └── webhooks.test.ts
├── package.json
├── tsconfig.json
└── jest.config.js
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `JWT_SECRET` | dev secret | JWT signing key |
| `DATABASE_URL` | file:./dev.db | Prisma database URL |
