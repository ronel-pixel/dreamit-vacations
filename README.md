# Vacation Management Platform

Full-stack vacation management system with:

- **Frontend:** React + Vite
- **Backend:** Node.js + TypeScript + Express
- **Database:** MySQL 8.0
- **Orchestration:** Docker Compose

## Project Structure

- `Frontend/` - React client application
- `Backend/` - REST API server
- `Database/vacation_db.sql` - MySQL initialization script
- `docker-compose.yml` - Production-ready multi-service setup

## How To Run

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Clean rebuild from scratch

From the project root, run:

```bash
docker compose down -v --remove-orphans; docker builder prune -af; docker compose up -d --build --force-recreate
```

This command builds and starts:

- `db` as internal Docker service `db:3306` (MySQL 8.0)
- `backend` on `http://localhost:4000`
- `frontend` on `http://localhost:5173`

### Stop all services

```bash
docker compose down
```

To also remove the database volume:

```bash
docker compose down -v
```

## Notes

- On first startup, MySQL initializes automatically from `Database/vacation_db.sql`.
- The backend is configured for Docker networking and connects to the database host `db`.
