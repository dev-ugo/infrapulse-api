# InfraPulse API

InfraPulse API is a minimal REST API that simulates a technical status page system.

It allows users to manage monitored services, create incidents, update incident statuses, and expose a public system status endpoint.

This project is designed as a small Backend / DevOps-oriented portfolio project.

## Features

* Health check endpoint
* Create and list monitored services
* Update service status
* Delete services
* Create and list incidents
* Link incidents to services
* Automatically update service status when an incident is created
* Resolve incidents
* Public status endpoint
* HTTP request examples for local testing

## Tech Stack

* Node.js
* Express
* TypeScript
* REST API
* In-memory storage for the first version

## Project Structure

```txt
infrapulse-api/
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── data/
│   │   └── in-memory.db.ts
│   ├── routes/
│   │   ├── service.routes.ts
│   │   ├── incident.routes.ts
│   │   └── status.routes.ts
│   └── types/
│       ├── service.types.ts
│       └── incident.types.ts
├── requests/
│   └── infrapulse.http
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the development server

```bash
npm run dev
```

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

### Services

```http
GET /api/services
POST /api/services
GET /api/services/:id
PATCH /api/services/:id/status
DELETE /api/services/:id
```

Available service statuses:

```txt
OPERATIONAL
DEGRADED
DOWN
MAINTENANCE
```

Example service:

```json
{
  "name": "API Backend",
  "description": "Main backend API"
}
```

### Incidents

```http
GET /api/incidents
POST /api/incidents
GET /api/incidents/:id
PATCH /api/incidents/:id/status
```

Available incident statuses:

```txt
INVESTIGATING
IDENTIFIED
MONITORING
RESOLVED
```

Available severities:

```txt
MINOR
MAJOR
CRITICAL
```

Example incident:

```json
{
  "serviceId": "service-id",
  "title": "Login unavailable",
  "description": "Users cannot log in",
  "severity": "MAJOR"
}
```

### Public Status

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
      "updatedAt": "2026-06-23T12:00:00.000Z"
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
      "createdAt": "2026-06-23T12:00:00.000Z",
      "updatedAt": "2026-06-23T12:00:00.000Z"
    }
  ]
}
```

## Testing the API

This project includes a `.http` file for manual API testing.

Open:

```txt
requests/infrapulse.http
```

Then send the requests directly from your IDE using a REST Client extension.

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

## Current Limitations

This first version uses in-memory storage.

That means all data is reset when the server restarts.

This is intentional for the first version, in order to focus on API design and business logic before adding persistence.

## Future Improvements

* Add PostgreSQL database
* Add Prisma ORM
* Add Docker and Docker Compose
* Add request validation with Zod
* Add automated tests
* Add GitHub Actions CI pipeline
* Add Swagger / OpenAPI documentation
* Add pagination and filters
* Add authentication for admin endpoints

## Goal of the Project

The goal of InfraPulse API is to demonstrate a clean and focused backend project with a DevOps-oriented use case.

It is intentionally small, but structured to be extended step by step.