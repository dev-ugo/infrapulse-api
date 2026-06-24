# InfraPulse API

InfraPulse API is a small Backend / DevOps-oriented REST API that simulates a technical status page system.

It allows users to manage monitored services, create incidents, update incident statuses, and expose a public system status endpoint.

The goal of this project is to demonstrate a clean backend architecture with PostgreSQL persistence, Prisma ORM, Docker Compose, and a basic CI pipeline.

## Features

* Health check endpoint
* Manage monitored services
* Update service status
* Create and list incidents
* Link incidents to monitored services
* Automatically update service status when an incident is created
* Resolve incidents
* Public status endpoint
* PostgreSQL persistence
* Prisma ORM
* Docker Compose setup
* GitHub Actions CI
* HTTP request examples for local testing

## Tech Stack

* Node.js
* Express
* TypeScript
* PostgreSQL
* Prisma
* Docker
* Docker Compose
* GitHub Actions

## Project Structure

```txt
infrapulse-api/
├── .github/
│   └── workflows/
│       └── ci.yml
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── requests/
│   └── infrapulse.http
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── lib/
│   │   └── prisma.ts
│   └── routes/
│       ├── service.routes.ts
│       ├── incident.routes.ts
│       └── status.routes.ts
├── docker-compose.yml
├── Dockerfile
├── prisma.config.ts
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/dev-ugo/infrapulse-api.git
cd infrapulse-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the environment file

Create a `.env` file at the root of the project:

```env
DATABASE_URL="postgresql://infrapulse:infrapulse@localhost:5432/infrapulse_db?schema=public"
PORT=3000
```

## Run Locally

### 1. Start PostgreSQL

```bash
docker compose up -d postgres
```

### 2. Run Prisma migrations

```bash
npx prisma migrate dev
```

### 3. Start the development server

```bash
npm run dev
```

The API will be available at:

```txt
http://localhost:3000
```

## Run with Docker Compose

You can also run the full project with Docker Compose:

```bash
docker compose up --build
```

This will start:

* the PostgreSQL database
* the API container
* Prisma migrations at container startup

The API will be available at:

```txt
http://localhost:3000
```

## API Endpoints

### Health

```http
GET /health
```

Returns the current API health status.

Example response:

```json
{
  "status": "OK",
  "message": "InfraPulse API is running"
}
```

## Services

A service represents a technical component that can be monitored.

Examples:

* API Backend
* Database
* Auth Service
* Email Service

### Endpoints

```http
GET    /api/services
POST   /api/services
GET    /api/services/:id
PATCH  /api/services/:id/status
DELETE /api/services/:id
```

### Service statuses

```txt
OPERATIONAL
DEGRADED
DOWN
MAINTENANCE
```

### Create a service

```http
POST /api/services
Content-Type: application/json
```

```json
{
  "name": "API Backend",
  "description": "Main backend API"
}
```

### Update service status

```http
PATCH /api/services/:id/status
Content-Type: application/json
```

```json
{
  "status": "DOWN"
}
```

## Incidents

An incident represents a technical issue affecting a monitored service.

### Endpoints

```http
GET    /api/incidents
POST   /api/incidents
GET    /api/incidents/:id
PATCH  /api/incidents/:id/status
```

### Incident statuses

```txt
INVESTIGATING
IDENTIFIED
MONITORING
RESOLVED
```

### Incident severities

```txt
MINOR
MAJOR
CRITICAL
```

### Create an incident

```http
POST /api/incidents
Content-Type: application/json
```

```json
{
  "serviceId": "service-id",
  "title": "Login unavailable",
  "description": "Users cannot log in",
  "severity": "MAJOR"
}
```

When an incident is created, the related service status is automatically updated:

* `MINOR` or `MAJOR` incident → service becomes `DEGRADED`
* `CRITICAL` incident → service becomes `DOWN`

### Resolve an incident

```http
PATCH /api/incidents/:id/status
Content-Type: application/json
```

```json
{
  "status": "RESOLVED"
}
```

When all active incidents linked to a service are resolved, the service status is automatically set back to `OPERATIONAL`.

## Public Status Endpoint

```http
GET /api/status
```

Returns a public summary of the system status.

Example response:

```json
{
  "globalStatus": "DEGRADED",
  "services": [
    {
      "id": "service-id",
      "name": "Auth Service",
      "description": "Handles user authentication",
      "status": "DEGRADED",
      "updatedAt": "2026-06-24T12:00:00.000Z"
    }
  ],
  "activeIncidents": [
    {
      "id": "incident-id",
      "title": "Login unavailable",
      "description": "Users cannot log in",
      "status": "INVESTIGATING",
      "severity": "MAJOR",
      "service": {
        "id": "service-id",
        "name": "Auth Service",
        "status": "DEGRADED"
      },
      "createdAt": "2026-06-24T12:00:00.000Z",
      "updatedAt": "2026-06-24T12:00:00.000Z"
    }
  ]
}
```

## Global Status Logic

The global status is calculated from services and active incidents.

```txt
OPERATIONAL   → no active issue
DEGRADED      → at least one degraded service or active non-critical incident
MAJOR_OUTAGE  → at least one down service or critical incident
MAINTENANCE   → at least one service in maintenance
```

## Database

The project uses PostgreSQL with Prisma ORM.

Main models:

```txt
MonitoredService 1 --- N Incident
```

### Prisma commands

Generate Prisma client:

```bash
npx prisma generate
```

Create and apply a migration during development:

```bash
npx prisma migrate dev
```

Apply existing migrations in production or Docker:

```bash
npx prisma migrate deploy
```

Open Prisma Studio:

```bash
npx prisma studio
```

## Manual API Testing

This project includes a `.http` file for manual API testing.

Open:

```txt
requests/infrapulse.http
```

Then send the requests directly from VS Code or another IDE using a REST Client extension.

Recommended test flow:

```txt
1. GET /health
2. POST /api/services
3. GET /api/services
4. POST /api/incidents
5. GET /api/status
6. PATCH /api/incidents/:id/status
7. GET /api/status
```

## Continuous Integration

The project includes a GitHub Actions workflow.

The CI pipeline runs on push and pull request.

It checks that:

* dependencies can be installed
* Prisma client can be generated
* the TypeScript project builds successfully
* the Docker image can be built

Workflow file:

```txt
.github/workflows/ci.yml
```

## Environment Variables

This project uses environment variables to separate configuration from source code.

For local development, the API expects a `.env` file at the root of the project. This file is intentionally ignored by Git and should never be committed because it may contain sensitive values such as database credentials.

An example file is provided: `.env.example`

Required variables:

| Variable | Description | Example |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma | `postgresql://USER:PASSWORD@localhost:5433/DATABASE_NAME?schema=public` |
| `PORT` | Port used by the API server | `3000` |

### Production Considerations

This repository is a portfolio project, so the Docker Compose configuration contains simple local development credentials. These values are meant for local use only and should not be reused in a real production environment.

In production, sensitive values such as `DATABASE_URL` should be injected through the hosting platform or a secret manager, for example:

- GitHub Actions secrets
- Docker secrets
- Railway / Render / Fly.io / Heroku environment variables
- Cloud provider secret managers

The application code reads configuration from environment variables, which allows the same codebase to run in different environments without hardcoding production credentials.

A production setup should use:

- a dedicated PostgreSQL database
- strong, unique credentials
- secrets stored outside the Git repository
- a production-specific `DATABASE_URL`
- migrations applied through a controlled deployment process

## Current Limitations

This project is intentionally small and focused.

Current limitations:

* no authentication
* no frontend
* no automated tests yet
* no pagination
* no filtering
* no real external uptime monitoring
* no notification system

## Future Improvements

Possible next improvements:

* Add automated tests with Vitest and Supertest
* Add request validation with Zod
* Add Swagger / OpenAPI documentation
* Add pagination and filters
* Add authentication for admin endpoints
* Add incident updates / timeline
* Add a small public frontend status page
* Add health checks for real external URLs
* Add deployment to a VPS or cloud provider

## Goal of the Project

The goal of InfraPulse API is to demonstrate a clean, focused backend project with a DevOps-oriented use case.

It is intentionally small, but includes real-world practices such as:

* REST API design
* PostgreSQL persistence
* ORM usage
* Dockerized environment
* database migrations
* CI pipeline
* structured project documentation
