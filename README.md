# 🐳 Production-Grade Docker & Docker Compose Microservice Stack

![Node.js](https://img.shields.io/badge/Node.js-v22-green?style=flat&logo=node.js)
![Express](https://img.shields.io/badge/Express-v4-000000?style=flat&logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-v16--Alpine-336791?style=flat&logo=postgresql)
![Redis](https://img.shields.io/badge/Redis-v7--Alpine-DC382D?style=flat&logo=redis)
![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?style=flat&logo=docker)
![Docker Compose](https://img.shields.io/badge/Docker--Compose-v2-2496ED?style=flat&logo=docker)

A robust, multi-container REST API demonstration built with **Node.js 22**, **Express**, **PostgreSQL**, and **Redis**, fully orchestrated using **Docker Compose**.

This repository showcases production-grade containerization principles, including **custom health checks**, **Docker network DNS service resolution**, **volume data persistence**, **layer caching optimization**, and **zero-downtime dependency initialization**.

---

## 🏗️ Multi-Container Architecture

```text
                               +-------------------------------------------------------+
                               |                 Docker Host Machine                   |
                               |                                                       |
                               |  +-------------------------------------------------+  |
                               |  |             Docker Compose Network              |  |
                               |  |                (default bridge)                 |  |
  +------------------+         |  |                                                 |  |
  |  Host / Client   |         |  |   +---------------+         +---------------+   |  |
  | (Browser / cURL) |         |  |   |  PostgreSQL   |         |     Redis     |   |  |
  +--------+---------+         |  |   |   Container   |         |   Container   |   |  |
           |                   |  |   |  (hostname:   |         |  (hostname:   |   |  |
           | HTTP port 3000    |  |   |   postgres)   |         |    redis)     |   |  |
           v                   |  |   +-------^-------+         +-------^-------+   |  |
  +------------------+         |  |           | DB_HOST=postgres        |           |  |
  |  API Container   |-------->|--|-----------+                         |           |  |
  |  (Node.js API)   |-------->|--|-------------------------------------+           |  |
  +------------------+         |  |             REDIS_HOST=redis                    |  |
                               |  +-------------------------------------------------+  |
                               |                            |                          |
                               |                            v                          |
                               |                   +------------------+                |
                               |                   |  postgres_data   |                |
                               |                   |  (Named Volume)  |                |
                               |                   +------------------+                |
                               +-------------------------------------------------------+
```

---

## 🔥 Key Technical Highlights & DevOps Features

- **Layer-Optimized Dockerfile**: `package.json` and dependency installation steps are copied prior to source code to maximize Docker build layer caching.
- **Embedded DNS Resolution**: API container communicates with PostgreSQL and Redis using Compose service names (`postgres:5432`, `redis:6379`) via Docker's internal DNS engine.
- **Container Readiness Healthchecks**: Uses `pg_isready` and `redis-cli ping` alongside `depends_on: condition: service_healthy` to guarantee database engines are fully booted before launching Express.
- **Data Persistence**: Named Docker volume (`postgres_data`) mounted to `/var/lib/postgresql/data` ensures zero data loss across container lifecycle teardowns (`docker compose down`).
- **Security Best Practices**: `.env` secrets and OS binaries (`node_modules`) are excluded from image context via `.dockerignore` and version control via `.gitignore`.

---

## 📂 Repository Structure

```text
.
├── src/
│   ├── server.js          # Express app entrypoint & REST API endpoints
│   ├── db.js              # PostgreSQL pool connection & schema initialization
│   └── redis.js           # Redis client connection & health utilities
├── .env.example           # Template environment variable configuration
├── .gitignore             # Excludes node_modules and secrets from Git
├── .dockerignore          # Excludes build context from Docker daemon
├── Dockerfile             # Multi-layer Docker build recipe for API image
├── docker-compose.yml     # Orchestration spec for API, PostgreSQL, and Redis
├── package.json           # Node.js manifest and dependencies
└── README.md              # Documentation & Architecture breakdown
```

---

## ⚡ Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/docker-compose-learning-project.git
cd docker-compose-learning-project
```

### 2. Configure Environment Variables
Copy the template environment file:
```bash
cp .env.example .env
```

### 3. Launch Stack with Docker Compose
```bash
docker compose up --build -d
```

### 4. Verify Running Containers
```bash
docker compose ps
```

---

## 🧪 API Endpoints & Verification

### 1. Health Status (`GET /health`)
Returns real-time health checks of the API, PostgreSQL, and Redis connections.
```bash
curl http://localhost:3000/health
```
**Response:**
```json
{
  "api": "ok",
  "postgres": "ok",
  "redis": "ok"
}
```

---

### 2. Create User (`POST /users`)
Inserts a new user record into PostgreSQL.
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

---

### 3. Get Users (`GET /users`)
Fetches all user records from PostgreSQL.
```bash
curl http://localhost:3000/users
```

---

### 4. Set Redis Cache (`POST /cache/:key`)
Stores a key-value pair in Redis.
```bash
curl -X POST http://localhost:3000/cache/session \
  -H "Content-Type: application/json" \
  -d '{"value": "active_token_99812"}'
```

---

### 5. Read Redis Cache (`GET /cache/:key`)
Retrieves a cached value from Redis.
```bash
curl http://localhost:3000/cache/session
```

---

## 💡 Technical Deep Dive (Interview Q&A)

### Q: Why does `DB_HOST=localhost` fail inside a container?
> **Answer**: Inside a container, `localhost` points to the container's own isolated loopback interface. To connect to PostgreSQL running in a separate container, the application must target the Compose service name (`DB_HOST=postgres`), which Docker's built-in DNS resolves to the container's IP address within the shared bridge network.

### Q: What is the difference between `RUN` and `CMD` in Dockerfile?
> **Answer**: `RUN` executes during **image build phase** to modify image layers (e.g. `npm install`). `CMD` executes at **container startup runtime** to launch the primary process (`npm start`).

### Q: How does `docker compose down` differ from `docker compose down -v`?
> **Answer**: `docker compose down` removes containers and networks while preserving named storage volumes (`postgres_data`). Adding `-v` instructs Compose to also delete named volumes, permanently purging database disk data.

---

## 📄 License
Licensed under the [MIT License](LICENSE).
