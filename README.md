# Dreamit | Full-stack vacation management platform

A full-stack application for discovering and managing vacations, with authenticated user features, an administrative dashboard and AI-assisted recommendations. The frontend, REST API and MySQL database are organized as separate services using Docker Compose.

## Engineering highlights

- React and TypeScript frontend backed by a Node.js/Express REST API.
- User authentication and role-based authorization for administrative operations.
- Vacation CRUD, image uploads, likes and reporting with CSV export.
- AI recommendations and a chat interface backed by dedicated API services.
- MySQL schema initialization and multi-container local deployment.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, React Router, Recharts |
| Backend | Node.js, Express, TypeScript, JWT, Joi, Multer |
| Database | MySQL 8 |
| AI integration | OpenAI |
| Infrastructure | Docker, Docker Compose |

## Architecture

```mermaid
flowchart LR
    UI[React frontend] -->|REST API| API[Express backend]
    API --> DB[(MySQL)]
    API --> AI[OpenAI API]
```

## Repository structure

- `Frontend/` — routes, UI, API services and protected/admin screens.
- `Backend/` — controllers, services, models, middleware and data access.
- `Database/vacation_db.sql` — database initialization.
- `docker-compose.yml` — multi-service configuration.

## Getting started

Prerequisite: Docker with Docker Compose. Review configuration and supply your own development credentials and API keys where required.

From the repository root:

```bash
docker compose up -d --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- MySQL: internal service `db:3306`

MySQL initializes from the SQL script on first startup. To stop the application without deleting data:

```bash
docker compose down
```

Only if you intentionally want to reset the local database, use `docker compose down -v` (deletes Compose-managed volumes and their stored data). Do not commit credentials or use production secrets for local testing.
