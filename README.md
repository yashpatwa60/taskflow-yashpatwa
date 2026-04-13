# TaskFlow

A minimal task management system with authentication, projects, and tasks — built with **Express + MongoDB** (backend) and **React + Vite** (frontend).

## Tech Stack

| Layer     | Technology                          |
| --------- | ----------------------------------- |
| Backend   | Node.js, Express, Mongoose, JWT     |
| Database  | MongoDB 7                           |
| Frontend  | React 19, Vite, React Router, Axios |
| Styling   | Custom CSS (no component library)   |
| Infra     | Docker, Docker Compose              |

## Architecture Decisions

- **MongoDB over PostgreSQL**: Chose MongoDB for its schema flexibility with Mongoose ODM providing validation and structure. UUIDs are used as primary keys for consistency with the spec.
- **Custom CSS over component library**: Keeps the bundle small and gives full design control. Responsive down to 375px mobile.
- **Monorepo structure**: `/backend` and `/frontend` in a single repo with `docker-compose.yml` at root for single-command startup.
- **Optimistic UI**: Task status changes are applied immediately in the UI and reverted on error for snappy UX.
- **Separate seed service**: The `seed` container runs once on `docker compose up` to populate initial data.

### Tradeoffs

- No TypeScript — chose speed of development; would add in production.
- No WebSocket/SSE real-time updates — would add with Socket.io for production.
- Mongoose auto-creates collections (no separate migration files like SQL) — explicit index creation is handled via `migrate.js`.

## Running Locally

### Prerequisites

- Docker and Docker Compose installed

### Quick Start

```bash
# 1. Clone the repo
git clone <repo-url>
cd taskflow

# 2. Copy env file
cp .env.example .env

# 3. Start everything
docker compose up --build
```

That's it! The app will be available at:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Health check**: http://localhost:4000/health

### Running Without Docker

```bash
# Terminal 1 - Backend
cd backend
npm install
cp ../.env.example .env  # edit MONGO_URI to point to your local MongoDB
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

## Running Migrations

Migrations (index creation) run automatically via Mongoose schema definitions. To manually create indexes:

```bash
docker compose exec backend node src/migrate.js
```

## Seeding Data

The `seed` service runs automatically on `docker compose up`. To re-seed manually:

```bash
docker compose run --rm seed
```

## Test Credentials

After seeding, log in with:

| Field    | Value             |
| -------- | ----------------- |
| Email    | jane@example.com  |
| Password | secret123         |

## API Reference

All endpoints return JSON. Non-auth endpoints require `Authorization: Bearer <token>`.

### Authentication

| Method | Endpoint         | Body                              | Response          |
| ------ | ---------------- | --------------------------------- | ----------------- |
| POST   | `/auth/register` | `{name, email, password}`         | `{token, user}`   |
| POST   | `/auth/login`    | `{email, password}`               | `{token, user}`   |

### Projects

| Method | Endpoint              | Body                     | Response               |
| ------ | --------------------- | ------------------------ | ---------------------- |
| GET    | `/projects`           | —                        | `{projects, total}`    |
| POST   | `/projects`           | `{name, description?}`   | Project object         |
| GET    | `/projects/:id`       | —                        | Project + tasks        |
| PATCH  | `/projects/:id`       | `{name?, description?}`  | Updated project        |
| DELETE | `/projects/:id`       | —                        | 204 No Content         |
| GET    | `/projects/:id/stats` | —                        | `{total, by_status, by_assignee}` |

### Tasks

| Method | Endpoint                        | Body                                               | Response      |
| ------ | ------------------------------- | -------------------------------------------------- | ------------- |
| GET    | `/projects/:id/tasks`           | Query: `?status=&assignee=&page=&limit=`           | `{tasks, total}` |
| POST   | `/projects/:id/tasks`           | `{title, description?, status?, priority?, assignee_id?, due_date?}` | Task object   |
| PATCH  | `/tasks/:id`                    | `{title?, description?, status?, priority?, assignee_id?, due_date?}` | Updated task  |
| DELETE | `/tasks/:id`                    | —                                                  | 204 No Content |

### Error Responses

- **400**: `{"error": "validation failed", "fields": {"email": "email already in use"}}`
- **401**: `{"error": "Authentication required"}`
- **403**: `{"error": "forbidden"}`
- **404**: `{"error": "not found"}`

## Bonus Features Implemented

- **Pagination** on project and task list endpoints (`?page=&limit=`)
- **Project stats endpoint** (`GET /projects/:id/stats`) with task counts by status and assignee
- **Optimistic UI** for task status changes with error rollback
- **Responsive design** working at 375px (mobile) and 1280px (desktop)

## What I'd Do With More Time

- **TypeScript** — add strict typing to both frontend and backend
- **Integration tests** — Jest + Supertest for API endpoints, React Testing Library for components
- **Drag-and-drop** — Kanban board view with drag to change task status
- **Dark mode** — toggle with localStorage persistence
- **Real-time updates** — Socket.io for live task changes across sessions
- **User management** — invite users to projects, proper assignee picker with user search
- **Better error boundaries** — React error boundaries for graceful failure handling
- **Rate limiting** — Express rate limiter on auth endpoints
- **CI/CD** — GitHub Actions for lint, test, build, and deploy
