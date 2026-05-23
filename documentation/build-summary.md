# Build Summary

**Date:** 2026-05-23  
**Project:** Users & Posts Full-Stack App

---

## What Was Built

A full-stack web application with a REST API backend and a React frontend, running at **http://localhost:3000**.

### Backend — Express REST API (`src/api/`)

| File | Purpose |
|------|---------|
| `src/api/server.js` | Express app entry point, mounts routers, listens on port 3001 |
| `src/api/db.js` | In-memory data store with seed data (3 users, 4 posts) and ID generators |
| `src/api/routes/users.js` | Full CRUD router for `/api/users` |
| `src/api/routes/posts.js` | Full CRUD router for `/api/posts` (with `?userId=` filter) |

**API Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/users` | List all users |
| POST | `/api/users` | Create user `{ name, email }` |
| GET | `/api/users/:id` | Get user by ID |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| GET | `/api/posts` | List all posts (optional `?userId=` filter) |
| POST | `/api/posts` | Create post `{ title, body, userId }` |
| GET | `/api/posts/:id` | Get post by ID |
| PUT | `/api/posts/:id` | Update post |
| DELETE | `/api/posts/:id` | Delete post |

### Frontend — React + Vite (`src/`)

| File | Purpose |
|------|---------|
| `src/main.jsx` | React entry point, mounts `<App />` into `#root` |
| `src/components/App.jsx` | Root component with Users/Posts tab navigation |
| `src/components/UserList.jsx` | User table with create + delete forms |
| `src/components/PostList.jsx` | Post card grid with create + delete forms |

Vite dev server proxies `/api/*` → `http://localhost:3001`, so all fetch calls use relative paths.

### Tests (`tests/`)

| File | Coverage |
|------|---------|
| `tests/unit/db.test.js` | Seed data shape, ID generator correctness |
| `tests/unit/api.test.js` | Every endpoint: happy path, 404s, 400s, filtering |
| `tests/integration/fullstack.test.js` | Full CRUD lifecycle for users and posts, error cases |

**Result: 42/42 tests pass.** See [tests/report.md](../tests/report.md) for the full breakdown.

---

## Key Decisions

**In-memory store (no database)**  
Chosen for zero setup friction. Data resets on server restart, which is fine for a demo app and makes tests fast and deterministic — no teardown needed between test runs.

**ES modules throughout**  
`package.json` sets `"type": "module"` so all files use `import`/`export`. Babel transforms these for Jest via `babel-jest`.

**Vite proxy instead of CORS workaround**  
The Vite dev server proxies `/api/*` to the Express server. This keeps fetch calls simple (no absolute URLs) and avoids CORS issues in development.

**App export for testing**  
`server.js` exports `app` as default and only calls `app.listen()` when `NODE_ENV !== 'test'`. Supertest can import the app directly without binding a port.

**Inline styles**  
No CSS framework dependency. All styles are inline or in-component to keep the build minimal and avoid Vite CSS config complexity.

---

## How to Run

### Prerequisites
- Node.js 18+
- `npm install` (dependencies already installed)

### Start the app

```bash
# Start both servers (API on :3001, React on :3000)
npm run dev
```

Then open **http://localhost:3000** in your browser.

To run servers separately:
```bash
npm run dev:api      # Express API only (port 3001)
npm run dev:client   # Vite React frontend only (port 3000)
```

### Run tests

```bash
npm test             # all 42 tests
npm run test:unit    # unit tests only
```

---

## Project Structure

```
├── src/
│   ├── api/
│   │   ├── db.js               in-memory store + seed data
│   │   ├── server.js           Express entry point (port 3001)
│   │   └── routes/
│   │       ├── users.js        CRUD /api/users
│   │       └── posts.js        CRUD /api/posts
│   ├── components/
│   │   ├── App.jsx             Tab navigation shell
│   │   ├── UserList.jsx        Users table + create/delete
│   │   └── PostList.jsx        Posts cards + create/delete
│   └── main.jsx                React DOM entry
├── tests/
│   ├── unit/
│   │   ├── api.test.js         Endpoint tests (supertest)
│   │   └── db.test.js          Data store tests
│   ├── integration/
│   │   └── fullstack.test.js   Full CRUD lifecycle tests
│   └── report.md               Q4 test results
├── documentation/
│   ├── agent-teams.md          Agent teams reference guide
│   └── build-summary.md        This file
├── index.html                  Vite HTML entry
├── vite.config.js              Vite + proxy config
├── babel.config.json           Babel for Jest transforms
└── package.json                Scripts + dependencies
```
