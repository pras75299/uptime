# DPIN Uptime

DPIN Uptime is a monorepo for a distributed uptime monitoring product. It includes:

- A Next.js frontend for onboarding and dashboard views
- An Express API for website management
- A Bun websocket hub that dispatches validation jobs to validators
- A Bun validator worker that performs uptime checks
- A Prisma package for persistence

## Workspace layout

- `apps/frontend`: marketing site and authenticated dashboard
- `apps/api`: REST API for website CRUD and status reads
- `apps/hub`: websocket coordinator for validators
- `apps/validator`: worker that performs checks and signs results
- `packages/db`: Prisma schema and client
- `packages/common`: shared message contracts

## Local development

Install dependencies from the repository root:

```sh
bun install
```

Start the monorepo in development mode:

```sh
bun run dev
```

## Environment

The project expects a PostgreSQL database and the following environment variables where relevant:

- `DATABASE_URL`: Prisma connection string
- `JWT_PUBLIC_KEY`: public key used by the API auth middleware
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk frontend key
- `CLERK_SECRET_KEY`: Clerk backend key
- `PRIVATE_KEY`: validator Solana keypair as a JSON array

## Current status

The frontend now reflects the uptime use case instead of the default starter copy, and the monitoring flow has been tightened so the hub includes `websiteId` when dispatching checks and the API validates monitor URLs before creating them.
