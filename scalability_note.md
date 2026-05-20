# SyncTask Architecture Scalability & Production Readiness Blueprint

This document details the architectural roadmaps and optimization strategies to scale **SyncTask** from a highly robust single-instance prototype to an enterprise-grade, distributed, high-concurrency platform serving millions of active requests.

---

## 1. Architectural Scaling Journey: From Monolith to Microservices

### Current Architecture (Modular Monolith)
SyncTask is designed around the **MVC + Repository Pattern**, keeping controllers decoupled from the storage implementation. This logical boundary enables seamless vertical and horizontal scaling before moving to microservices.

```mermaid
graph TD
    Client[SPA Frontend Client] -->|HTTP / REST API| Gateway[Nginx Load Balancer]
    Gateway -->|Round Robin| App1[Express App Instance 1]
    Gateway -->|Round Robin| App2[Express App Instance 2]
    App1 -->|Connection Pool| DB[(Primary Database SQL/NoSQL)]
    App2 -->|Connection Pool| DB
    App1 -->|Cache-Aside| Cache[(Redis Cluster)]
    App2 -->|Cache-Aside| Cache
```

### Next Phase: Microservices Segregation
As traffic spikes, we can split modules into highly specialized, isolated microservices communicating asynchronously:
1. **Identity & Auth Service:** Handles token issuing, user registrations, and RBAC authorization verification. Uses high-performance OAuth2/OIDC standards.
2. **Task Operation Service:** Manages task life cycles, querying, paginating, and filters.
3. **Notification/Email Worker Service:** Operates asynchronously by consuming job events (like "due date near") from a broker queue.

---

## 2. Distributed Caching Strategy (Redis Integration)

To reduce relational database lock contention and lower latency to sub-millisecond rates, we implement a **Cache-Aside (Lazy Loading)** strategy utilizing a **Redis Cluster**.

```
Client  -->   Express Server  -->   Redis Cache (Hit)
                     |                   | (Miss)
                     v                   v
             Primary SQL DB  <------------
```

### Core Implementations
- **Session & Token Blocklist Caching:** Instead of querying the database on every route check, session details are cached in Redis under a `user:profile:<userId>` prefix with a Time-To-Live (TTL) of 1 hour matching token expiration. Blacklisted tokens (issued on logouts) are cached with TTLs matching their remaining expiry.
- **Task List Query Caching:** Paginated lists (often requested by users repeatedly) are cached under `tasks:list:<userId>:<queryParams>` hashes.
- **Cache Eviction & Consistency:** 
  - To prevent stale records, any task **Create**, **Update**, or **Delete** operation fires a cache invalidation event that purges keys matching the pattern `tasks:list:<userId>:*` (Write-Through/Invalidate behavior).
  - Uses the **LFU (Least Frequently Used)** eviction policy.

---

## 3. Database Scaling & Relational Pooling

Our custom Repository Pattern acts as a driver interface layer. To transition to a production engine (like PostgreSQL or MongoDB), we replace repository files with standard ORMs (Prisma/Sequelize).

### Database Optimizations
- **Read-Write Splitting (Replication):**
  - **1 Primary Node:** Receives all write actions (`INSERT`, `UPDATE`, `DELETE`) and manages transactional integrity.
  - **Multiple Read Replicas:** Synchronized asynchronously. All `GET /tasks` listing requests are routed directly to these replica instances via a read-only database connection pool, drastically lowering primary load.
- **Indexing Optimizations:**
  - Create compound indexes on `(userId, status)` and `(userId, priority)` to keep task filter operations running at $O(log N)$ complexity.
  - Create full-text search indexes on the task `(title, description)` fields.
- **Database Connection Pooling:** Utilize pooling libraries (like `pg-pool`) to maintain a persistent set of open database connections (e.g., max 20 connections per server instance), eliminating TCP handshaking latency on every HTTP query.

---

## 4. High-Availability Load Balancing & Reverse Proxying

To handle traffic spikes, we deploy multiple stateless instances of the Express app behind an **Nginx** reverse proxy or **AWS Application Load Balancer (ALB)**.

### Configuration Enhancements
- **Load Balancing Algorithms:**
  - **Round Robin:** Standard, even distribution across stateless web nodes.
  - **IP Hash:** Used if stateful session binding (sticky sessions) is required.
- **SSL Offloading:** Nginx decrypts incoming SSL (HTTPS) traffic at the entry gate, passing standard HTTP requests to our backend instances. This offloads resource-heavy cryptographic handshakes from our Node runtime loop.
- **Static Asset Caching:** Nginx serves the `/public` SPA client files directly from memory or disk caches without routing them through Node processes, freeing up Node's event loop to focus entirely on REST API routing.
- **Rate Limiting:** Protect endpoints against Brute-Force and Denial of Service (DDoS) vectors by introducing rate limit bounds on `/api/v1/auth/login` (e.g., max 10 requests per minute per IP address).

---

## 5. Horizontal Scaling, Containerization & Orchestration

We pack SyncTask using **Docker** and orchestrate container lifecycles via **Kubernetes (K8s)**.

### Cluster Architectures
- **Stateless App Nodes:** The web container instances preserve no local state (databases are external, sessions are cached in Redis). This enables instantaneous vertical and horizontal scaling.
- **Horizontal Pod Autoscaling (HPA):** Kubernetes automatically spawns new pods of our backend container when aggregate CPU usage exceeds 70% or memory usage exceeds 80%.
- **Health Checks & Self-Healing:**
  - **Liveness Probe:** Periodically checks `/api/v1/health` to confirm the container process is responsive. If dead, K8s restarts it.
  - **Readiness Probe:** Confirms database and cache connections are fully established before routing public network traffic to the pod.

---

## 6. Message Queues for Asynchronous Operations

To keep API response times ultra-fast, we offload heavy, non-blocking tasks from the main Node thread using message brokers like **RabbitMQ** or **Apache Kafka**.

```
Express API  -->  Publish Event ["task.due.near"]  -->  RabbitMQ Queue
                                                              |
                                                              v
                                                    Worker Service (Emails)
```

### Event Triggers
- **Audit Logging:** Logs user sign-ins and system changes to an audit queue.
- **Email Notifications:** Triggers email alerts on registration, password edits, or near due dates.
- **Analytical Metrics Processing:** Reports system statistics asynchronously, maintaining 100% responsiveness on user-facing CRUD threads.
