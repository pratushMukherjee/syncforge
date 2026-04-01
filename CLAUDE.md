# SyncForge - Enterprise Integration Platform

## Quick Start
npm install
npx prisma db push
npm run db:seed    # Optional: seed sample data
npm start

## Run Tests
npm test

## Architecture
- Express REST API with JWT authentication
- Prisma ORM with SQLite database
- Integration management, sync jobs, and webhook processing
- TypeScript strict mode throughout
