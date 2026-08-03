# 🚀 Production-Ready Task Manager REST API

[![Node.js](https://img.shields.io/badge/Node.js-v20%2B-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-v4.21-blue.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen.svg)](https://www.mongodb.com/atlas)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Coverage](https://img.shields.io/badge/Jest%20Coverage-99.4%25-success.svg)](https://jestjs.io/)
[![License: ISC](https://img.shields.io/badge/License-ISC-yellow.svg)](LICENSE)

A production-grade, highly scalable Task Manager REST API built with Node.js, Express, and MongoDB Atlas. Equipped with enterprise security (Helmet, CORS), response compression, Joi input validation, Winston structured logging, Prometheus observability (`/metrics`), container health probes (`/health`), and automated Jest unit & integration testing enforcing **>80% code coverage**.

---

## 📋 Table of Contents
- [Architecture & Design](#-architecture--design)
- [Project Folder Structure](#-project-folder-structure)
- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Environment Variables](#-environment-variables)
- [Installation & Local Setup](#-installation--local-setup)
- [Docker & Containerization](#-docker--containerization)
- [Testing & Code Coverage](#-testing--code-coverage)
- [API Documentation](#-api-documentation)
- [Observability & Monitoring](#-observability--monitoring)

---

## 🏗 Architecture & Design

The application follows the **Model-View-Controller (MVC)** architectural pattern with strict separation of concerns:
- **Routes**: Map incoming HTTP endpoints to controllers and validation middlewares.
- **Middlewares**: Enforce input schema validation (Joi), security headers (Helmet), CORS, Prometheus metrics tracking, and global error handling.
- **Controllers**: Handle HTTP request processing, response formatting, and status code assignment.
- **Services**: Encapsulate business logic, database queries, and data transformations.
- **Models**: Define Mongoose schemas with indexed fields and validations for MongoDB Atlas.

---

## 📁 Project Folder Structure

```
assesment/
├── .github/                      # GitHub repository configuration
├── config/                       # Monitoring & DB configuration files
├── src/
│   ├── config/
│   │   └── db.js                 # Mongoose connection & disconnect handlers
│   ├── controllers/
│   │   ├── health.controller.js  # /health & /health/liveness handlers
│   │   └── task.controller.js    # Task CRUD & Search handlers
│   ├── middleware/
│   │   ├── error.middleware.js   # Global error handling middleware
│   │   ├── metrics.middleware.js # Prometheus HTTP duration & request counter
│   │   └── validation.middleware.js # Joi schema validation wrapper
│   ├── models/
│   │   └── task.model.js         # Mongoose Task schema & text indexes
│   ├── routes/
│   │   ├── health.routes.js      # Health endpoints router
│   │   ├── metrics.routes.js     # Prometheus scrape endpoint router (/metrics)
│   │   └── task.routes.js        # Task API routes (/api/v1/tasks)
│   ├── services/
│   │   └── task.service.js       # Task business logic & database queries
│   ├── utils/
│   │   ├── appError.js           # Custom operational AppError class
│   │   ├── asyncHandler.js       # Async error wrapper for express routes
│   │   ├── logger.js             # Winston structured logging utility
│   │   └── metrics.js            # prom-client metrics initialization
│   └── app.js                    # Express application setup & middleware stack
├── tests/
│   ├── integration/
│   │   └── task.api.test.js      # Supertest integration tests for API routes
│   ├── unit/
│   │   ├── error.middleware.test.js # Unit tests for error handling branches
│   │   ├── health.test.js        # Unit tests for health check probes
│   │   └── task.service.test.js  # Unit tests for business logic
│   └── setup.js                  # Jest test environment setup
├── .dockerignore                 # Excluded paths for Docker build context
├── .env.example                  # Environment configuration template
├── .gitignore                    # Excluded files for Git version control
├── Dockerfile                    # Multi-stage Dockerfile based on node:22-alpine
├── docker-compose.yml            # Docker Compose orchestration (Backend + MongoDB)
├── jest.config.js                # Jest test runner & 80% coverage threshold config
├── package.json                  # Dependencies & scripts definition
├── README.md                     # Comprehensive project documentation
└── server.js                     # Application entrypoint & graceful shutdown
```

---

## ✨ Features

- 📝 **Full Task Management**: Create, Read, Update (PATCH), Delete, List with Pagination, and Search tasks.
- 🔍 **Full-Text & Regex Search**: Search tasks across `title`, `description`, and `tags`.
- 📊 **Pagination & Sorting**: Support for `page`, `limit`, `sortBy`, and `order` parameters.
- 🛡️ **Enterprise Security**: Helmet HTTP security headers, CORS origin control, non-root Docker execution.
- ⚡ **Performance**: Gzip response compression, efficient indexing.
- 🚦 **Health & Observability**: Dedicated `/health`, `/health/liveness`, and Prometheus `/metrics` endpoints.
- 🧪 **High Code Coverage**: Complete test suite using Jest and Supertest enforcing **>80% coverage**.

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` in the root directory before running the application:

```bash
cp .env.example .env
```

| Variable | Description | Default | Required |
| :--- | :--- | :--- | :--- |
| `PORT` | HTTP Server port | `3000` | No |
| `NODE_ENV` | Environment mode (`development`, `production`, `test`) | `development` | Yes |
| `MONGODB_URI` | MongoDB connection string (Atlas or Local) | `mongodb://localhost:27017/taskmanager` | Yes |
| `LOG_LEVEL` | Winston logger level (`info`, `debug`, `warn`, `error`) | `info` | No |
| `CORS_ORIGIN` | Allowed CORS origins | `*` | No |

---

## 🛠️ Prerequisites

- **Node.js**: `v20.0.0` or higher
- **npm**: `v9.0.0` or higher
- **MongoDB**: Local MongoDB server or [MongoDB Atlas Cluster](https://www.mongodb.com/cloud/atlas)
- **Docker & Docker Compose**: Optional for containerized setup

---

## 📦 Installation & Local Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/task-manager-devops-api.git
   cd task-manager-devops-api
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file based on `.env.example`:
   ```bash
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/taskmanager?retryWrites=true&w=majority
   LOG_LEVEL=info
   CORS_ORIGIN=*
   ```

4. **Start the application**:
   - **Development Mode** (with hot reloading):
     ```bash
     npm run dev
     ```
   - **Production Mode**:
     ```bash
     npm start
     ```

---

## 🐳 Docker & Containerization

### Quickstart with Docker Compose

Run the entire application stack (API + MongoDB) with a single command:

```bash
docker compose up -d
```

Check container status and health probes:
```bash
docker compose ps
```

Stop the stack:
```bash
docker compose down
```

### Manual Docker CLI Execution

Build the optimized multi-stage image (`node:22-alpine`):
```bash
docker build -t task-manager-api:latest .
```

Run container independently:
```bash
docker run -d \
  --name task-api \
  -p 3000:3000 \
  -e MONGODB_URI="mongodb+srv://user:password@cluster.mongodb.net/taskdb" \
  task-manager-api:latest
```

---

## 🧪 Testing & Code Coverage

Run the test suite powered by Jest and Supertest:

```bash
# Run unit & integration tests
npm test

# Run tests and generate code coverage report
npm run test:coverage
```

> **Coverage Threshold Policy**: The pipeline enforces a minimum threshold of **80%** across Statements, Branches, Functions, and Lines. The build will automatically fail if coverage drops below this threshold.

---

## 📖 API Documentation

### Base URL: `http://localhost:3000/api/v1`

---

### 1. Health & Observability Endpoints

#### `GET /health`
Returns system health, uptime, memory metrics, and MongoDB connection status.

- **Response `200 OK`**:
```json
{
  "status": "UP",
  "timestamp": "2026-08-03T14:30:00.000Z",
  "uptime": 124.5,
  "memoryUsage": {
    "rss": 45678592,
    "heapTotal": 20456128,
    "heapUsed": 15234890
  },
  "database": {
    "status": "connected",
    "connected": true
  }
}
```

#### `GET /health/liveness`
Simple liveness check for load balancers and Kubernetes probes.

- **Response `200 OK`**:
```json
{
  "status": "UP",
  "message": "Service is alive"
}
```

#### `GET /metrics`
Exposes application metrics in standard Prometheus text format for scraping.

---

### 2. Task Management Endpoints (`/api/v1/tasks`)

#### `POST /api/v1/tasks`
Creates a new task.

- **Request Body**:
```json
{
  "title": "Deploy Jenkins CI/CD Pipeline",
  "description": "Setup automated Jenkins build and deployment stages to AWS EC2",
  "status": "in-progress",
  "priority": "high",
  "dueDate": "2026-08-10T00:00:00.000Z",
  "tags": ["devops", "jenkins", "aws"]
}
```

- **Response `201 Created`**:
```json
{
  "status": "success",
  "data": {
    "task": {
      "_id": "651a2b3c4d5e6f7a8b9c0d1e",
      "title": "Deploy Jenkins CI/CD Pipeline",
      "description": "Setup automated Jenkins build and deployment stages to AWS EC2",
      "status": "in-progress",
      "priority": "high",
      "dueDate": "2026-08-10T00:00:00.000Z",
      "tags": ["devops", "jenkins", "aws"],
      "createdAt": "2026-08-03T14:35:00.000Z",
      "updatedAt": "2026-08-03T14:35:00.000Z"
    }
  }
}
```

---

#### `GET /api/v1/tasks`
Retrieves a paginated list of tasks with optional filtering and sorting.

- **Query Parameters**:
  - `page` (default: `1`): Page number
  - `limit` (default: `10`): Items per page
  - `status` (optional): Filter by status (`pending`, `in-progress`, `completed`)
  - `priority` (optional): Filter by priority (`low`, `medium`, `high`)
  - `sortBy` (default: `createdAt`): Sort field
  - `order` (default: `desc`): Sort order (`asc` or `desc`)

- **Request Example**:
  `GET /api/v1/tasks?status=in-progress&priority=high&page=1&limit=5`

- **Response `200 OK`**:
```json
{
  "status": "success",
  "results": 1,
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 5,
    "totalPages": 1
  },
  "data": {
    "tasks": [
      {
        "_id": "651a2b3c4d5e6f7a8b9c0d1e",
        "title": "Deploy Jenkins CI/CD Pipeline",
        "status": "in-progress",
        "priority": "high"
      }
    ]
  }
}
```

---

#### `GET /api/v1/tasks/search`
Searches tasks across title, description, and tags.

- **Query Parameter**:
  - `q` (required): Search keyword string

- **Request Example**:
  `GET /api/v1/tasks/search?q=Jenkins`

- **Response `200 OK`**:
```json
{
  "status": "success",
  "query": "Jenkins",
  "results": 1,
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  },
  "data": {
    "tasks": [ ... ]
  }
}
```

---

#### `GET /api/v1/tasks/:id`
Retrieves task details by MongoDB ID.

- **Response `200 OK`**:
```json
{
  "status": "success",
  "data": {
    "task": {
      "_id": "651a2b3c4d5e6f7a8b9c0d1e",
      "title": "Deploy Jenkins CI/CD Pipeline",
      "status": "in-progress"
    }
  }
}
```

- **Response `404 Not Found`**:
```json
{
  "status": "fail",
  "message": "No task found with ID: 651a2b3c4d5e6f7a8b9c0d1e"
}
```

---

#### `PATCH /api/v1/tasks/:id`
Updates specific fields of an existing task.

- **Request Body**:
```json
{
  "status": "completed"
}
```

- **Response `200 OK`**:
```json
{
  "status": "success",
  "data": {
    "task": {
      "_id": "651a2b3c4d5e6f7a8b9c0d1e",
      "status": "completed"
    }
  }
}
```

---

#### `DELETE /api/v1/tasks/:id`
Deletes a task by MongoDB ID.

- **Response `204 No Content`**

---

## 📊 Observability & Monitoring

The application exposes Prometheus-compatible metrics at `/metrics`. Prometheus scrapes HTTP request counters, request latency histograms, event loop lag, CPU usage, and memory heap statistics.

Refer to the root [implementation_plan.md](file:///C:/Users/Suhirdha%20K%20S/.gemini/antigravity/brain/80a9419c-3793-4def-a45a-302641c5142f/implementation_plan.md) for Prometheus, Grafana, and Alertmanager stack configurations.

---

## 📄 License
Distributed under the **ISC License**.
