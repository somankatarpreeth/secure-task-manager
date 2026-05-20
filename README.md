# 🌌 SyncTask – Secure Task Management Platform

SyncTask is a secure, enterprise-ready, role-restricted Task Management application. Built for high performance, reliability, and visual excellence, the project incorporates a clean **Node.js Express REST API (v1)** following the **MVC + Repository Pattern**, paired with a **stunning Glassmorphic SPA Frontend** written in pure Vanilla HTML5, CSS3, and ES6 JavaScript.

Interactive OpenAPI documentation is built directly into the system, and a platform-independent JSON-based database engine is implemented to ensure 100% bug-free operation across all development sandboxes with zero compilation overhead.

---

## 🚀 Live Demo & Interactive Sandbox

Once running, the following portals are available for testing:
* **Interactive SPA Web Client:** `http://localhost:5000`
* **Interactive OpenAPI Swagger Docs:** `http://localhost:5000/api-docs`

### 🔑 Seeding Testing Accounts
The database automatically seeds on first launch with these test records:

| Account Type | Email Address | Password | Privileges & Access Boundaries |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin@synctask.com` | `AdminPass123!` | Read, edit, and delete any task globally. System-wide dashboard metrics view. |
| **Standard User** | `user@synctask.com` | `UserPass123!` | CRUD operations restricted *strictly* to their own tasks. |

---

## ✨ Features Checklist

### 🛡️ Backend Security & API Design
- [x] **JWT Token Authentication:** Secure session signing with dynamic expirations (24h) and Authorization Bearer header extraction.
- [x] **Role-Based Access Control (RBAC):** Restrict endpoint access based on roles (`user` vs `admin`) with a reusable Express middleware.
- [x] **Strict Input Validation:** Custom validation engine enforcing strict bounds, type safety, email patterns, and password complexity scores.
- [x] **XSS Mitigation & Input Sanitization:** Reusable middleware that recursively sanitizes request payloads by stripping potential HTML tags and script injection sequences.
- [x] **Unified Error Handling:** Global Express catch-all error handling middleware preventing server-side stack trace leaks.
- [x] **Interactive API Specs:** Auto-generated Swagger UI panel mounted at `/api-docs` mapping request schemas, variables, and status codes.
- [x] **Modular Repository Pattern:** Zero-friction Relational JSON data layer utilizing atomic file locks (`fs.promises` transaction rename blocks) ensuring database persistence and thread safety. Swappable for Postgres, MySQL, or MongoDB in production.

### 🎨 Visual & Responsive UI Experience
- [x] **Deep Cosmic Slate Palette:** harmonious HSL-based dark color system.
- [x] **Glassmorphism Design:** Blurry backing plates (`backdrop-filter`), glowing borders, and drop-shadows.
- [x] **Debounced Keyword Search:** A **300ms debounce** on task searches prevents API endpoint flooding while typing.
- [x] **Advanced Sorting & Filters:** Sort records by Creation Date, Due Date, Title, Status, or Priority, in Ascending/Descending orders, with filters for status and priority.
- [x] **Multi-Status Toast Notifications:** Slide-in alert system that renders Success, Warning, or Error cards, fading out after 4 seconds.
- [x] **Responsive Mobile Layout:** Flexbox and Grid components automatically scaling down to support mobile screens and up for desktops.
- [x] **Admin Center:** Visual admin panel displaying server statistics and allowing admins to edit/delete any user's task.

---

## 🛠️ Installation & Getting Started

### 📋 Prerequisites
Ensure [Node.js](https://nodejs.org/) (v18.0 or higher) and [npm](https://www.npmjs.com/) are installed on your machine.

### ⚙️ Quick Start (Local Run)

1. **Extract and Navigate to Directory:**
   ```bash
   cd secure-task-manager
   ```

2. **Install Platform-Independent Dependencies:**
   ```bash
   npm install
   ```
   *SyncTask uses zero native binary libraries, guaranteeing 100% compilation success in limited system sandbox environments!*

3. **Configure Environment Variables:**
   A default pre-configured `.env` is provided. If you want to modify values:
   ```env
   PORT=5000
   JWT_SECRET=synctask_secret_jwt_signature_key_2026_secure_hash!
   JWT_EXPIRES_IN=24h
   NODE_ENV=development
   ```

4. **Fire Up the Engine:**
   ```bash
   npm run dev
   ```

5. **Interact:**
   Open a browser and navigate to:
   * **Web Client Dashboard:** `http://localhost:5000`
   * **OpenAPI Docs Portal:** `http://localhost:5000/api-docs`

---

## 🐋 Containerized Deployment (Docker)

To deploy SyncTask inside a containerized production-ready layout:

1. **Build the Production Image:**
   ```bash
   docker build -t synctask-app .
   ```

2. **Launch the Container:**
   ```bash
   docker run -d -p 5000:5000 --name synctask-container synctask-app
   ```

3. **Verify:**
   Access `http://localhost:5000` inside your browser. The SQLite JSON database resides inside `/usr/src/app/data` with standard persistent volumes mapping support.

---

## 📊 REST API Endpoints Specifications

All endpoints are prefixed with `/api/v1`.

### 🔐 Authentication Operations

| Method | Endpoint | Description | Auth Needed | Payload Keys | Status Returns |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **POST** | `/auth/register` | Create a new user profile | None | `{ name, email, password, role }` | `210 Created`, `400 Bad Req`, `409 Conflict` |
| **POST** | `/auth/login` | Verify credentials & issue JWT | None | `{ email, password }` | `200 OK`, `400 Bad Req`, `401 Unauthorized` |
| **GET** | `/auth/profile` | Retrieve authenticated profile | **JWT Bearer** | None | `200 OK`, `401 Unauthorized`, `404 Not Found` |

### 📂 Task CRUD Operations

| Method | Endpoint | Description | Auth Needed | Query / Body Payload Parameters | Status Returns |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GET** | `/tasks` | Get paginated tasks list | **JWT Bearer** | *Query:* `status, priority, search, sortBy, sortOrder, page, limit, userId` (Admin only) | `200 OK`, `401 Unauthorized` |
| **GET** | `/tasks/:id` | Get details of a single task | **JWT Bearer** | *Param:* `id` (numeric) | `200 OK`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found` |
| **POST** | `/tasks` | Create a new task | **JWT Bearer** | *Body:* `{ title, description, status, priority, dueDate }` | `201 Created`, `400 Bad Req`, `401 Unauthorized` |
| **PUT** | `/tasks/:id` | Edit details of a task | **JWT Bearer** | *Param:* `id`, *Body:* `{ title, description, status, priority, dueDate }` (all optional) | `200 OK`, `400 Bad Req`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found` |
| **DELETE** | `/tasks/:id` | Delete task from database | **JWT Bearer** | *Param:* `id` | `200 OK`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found` |

---

## 🏗️ Directory Architecture

```
secure-task-manager/
├── package.json          # Dependencies & execution scripts
├── README.md             # Standard user guide documentation
├── scalability_note.md   # Architectural blueprint for high scaling
├── Dockerfile            # Container build steps (multi-stage Alpine layout)
├── data/
│   └── db.json           # Relational JSON storage file
├── src/
│   ├── app.js            # Express app configuration & static asset mount
│   ├── server.js         # Entry point booting database & starting server
│   ├── config/
│   │   └── db.js         # Transactional database driver
│   ├── constants/
│   │   └── roles.js      # Global role variables (user vs admin)
│   ├── middleware/
│   │   ├── auth.middleware.js     # Parses JWT and validates roles (RBAC)
│   │   ├── error.middleware.js    # Global error handler catches crashes
│   │   └── validate.middleware.js # Schema validation & XSS input sanitization
│   ├── models/
│   │   ├── user.model.js          # User validation rules
│   │   └── task.model.js          # Task validation rules
│   ├── repositories/
│   │   ├── base.repository.js     # Base generic CRUD database queries
│   │   ├── user.repository.js     # Email lookup queries
│   │   └── task.repository.js     # Filters, pagination, and sorting queries
│   ├── routes/
│   │   ├── index.js               # Combines auth/task sub-routers
│   │   ├── auth.routes.js         # Auth routes
│   │   └── task.routes.js         # Task CRUD routes
│   └── utils/
│       ├── logger.js              # Multi-channel color-coded logging utility
│       └── swagger.js             # Swagger OpenAPI 3.0 specification definition
└── public/
    ├── index.html        # SPA layout skeleton
    ├── css/
    │   └── style.css     # Glassmorphic dark styling
    └── js/
        ├── api.js        # apiClient fetching communications class
        ├── ui.js         # Dynamic UI rendering modules (toasts, cards, forms)
        └── app.js        # Main event orchestrator & search debouncer
```

---

## 🛡️ Top-Tier Engineering Practices Met

1. **Clean Code & Domain Decoupling:** Reusable base class repositories isolate queries from REST routing. If the business decides to replace the JSON storage with MongoDB, PostgreSQL, or DynamoDB, **only the Repository implementations change—not a single line of Controller or Router code needs to be modified.**
2. **Owner-Isolations (RBAC Security):** Requests validating tasks check ownership. An authenticated standard user cannot fetch, edit, or delete another user's task—even if they guess the numeric ID. Admins are dynamically bypassed from these checks to perform global management.
3. **Advanced UX Components:**
   - **Debounced Searching:** Prevents server query flooding by buffering input keystrokes.
   - **Atomic Database Integrity:** A temporary write file combined with asynchronous renames blocks concurrent database corruption.
   - **Interactive Toast Messaging:** Visually notifies users of operations without interrupting dashboard flow.
