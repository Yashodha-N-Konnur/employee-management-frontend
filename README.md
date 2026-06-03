# ARDMS Frontend

**Automated Release & Deployment Management System** — Enterprise-grade React frontend for the ARDMS Spring Boot platform.

> A professional DevOps dashboard for managing software releases, deployments, environments, and rollbacks — inspired by GitLab, Jira, and Kubernetes Dashboard.

---

## Screenshots

| Page | Description |
|------|-------------|
| `[Dashboard]` | KPI cards, deployment distribution pie chart, release status bar chart, recent activity feeds |
| `[Releases]` | Filterable/searchable release table with version, type, and status badges |
| `[Deployments]` | Deployment log with environment, type, duration, and real-time status |
| `[Environments]` | Environment cards with active/inactive toggle and health indicators |
| `[Rollbacks]` | Rollback history with one-click success/failure resolution |
| `[Users]` | Admin user table with role badges and enable/disable controls |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 (dark-first design system) |
| Routing | React Router DOM v6 |
| Server State | TanStack React Query v5 |
| HTTP Client | Axios (with JWT interceptors + refresh-token logic) |
| Charts | Recharts |
| Notifications | react-hot-toast |
| Icons | lucide-react |
| Auth | JWT + Refresh Token via Context API |
| Container | Docker + Nginx |

---

## Project Structure

```
ardms-frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── api/
│   │   ├── client.js          # Axios instance + JWT interceptors + refresh logic
│   │   └── index.js           # All API service functions (auth, releases, deployments…)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx  # Root shell: sidebar + topnav + <Outlet>
│   │   │   ├── Sidebar.jsx    # Role-filtered navigation with active highlights
│   │   │   └── TopNav.jsx     # Header with breadcrumb + user dropdown
│   │   └── ui/
│   │       └── index.jsx      # Design system: Spinner, Skeleton, Pagination,
│   │                          #   EmptyState, Modal, ConfirmDialog, FormField…
│   ├── context/
│   │   └── AuthContext.jsx    # Auth state, login/register/logout, role helpers
│   ├── pages/
│   │   ├── auth/              # LoginPage, RegisterPage
│   │   ├── dashboard/         # DashboardPage (stats + charts)
│   │   ├── releases/          # ReleasesPage, ReleaseDetailPage, CreateReleasePage
│   │   ├── deployments/       # DeploymentsPage, DeploymentDetailPage, CreateDeploymentPage
│   │   ├── environments/      # EnvironmentsPage
│   │   ├── rollbacks/         # RollbacksPage
│   │   ├── users/             # UsersPage, ProfilePage
│   │   └── NotFoundPage.jsx
│   ├── routes/
│   │   └── ProtectedRoute.jsx # Auth guard + role guard
│   ├── styles/
│   │   └── globals.css        # Tailwind directives + component layer classes
│   ├── utils/
│   │   └── index.js           # Date helpers, badge mappers, error extraction
│   ├── App.jsx                # Route tree
│   └── main.jsx               # Entry point + QueryClient + Toaster
├── .env                       # VITE_API_BASE_URL (dev)
├── .env.example               # Template for all env vars
├── Dockerfile                 # Multi-stage: Node build → Nginx serve
├── docker-compose.yml         # Full stack: MySQL + Spring Boot + React/Nginx
├── nginx.conf                 # SPA routing + /api proxy + gzip + security headers
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## Quick Start (Local Development)

### Prerequisites

- Node.js 20+
- npm 10+
- ARDMS backend running on `http://localhost:8080`

### 1. Clone & Install

```bash
git clone https://github.com/your-org/ardms-frontend.git
cd ardms-frontend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env — set VITE_API_BASE_URL to your backend URL
```

```env
VITE_API_BASE_URL=http://localhost:8080
```

### 3. Run Development Server

```bash
npm run dev
# → http://localhost:3000
```

API requests to `/api/*` are proxied to `http://localhost:8080` via `vite.config.js`.

---

## Docker Deployment

### Option A — Frontend only

```bash
# Build image
docker build -t ardms-frontend:latest .

# Run container
docker run -p 3000:80 ardms-frontend:latest
```

### Option B — Full stack (MySQL + Backend + Frontend)

```bash
# From the ardms-frontend directory
cp .env.example .env
# Edit .env with your secrets

docker compose up --build -d
```

Services:

| Service | Port | Description |
|---------|------|-------------|
| `frontend` | 3000 | React app served by Nginx |
| `backend` | 8080 | Spring Boot API |
| `db` | 3306 | MySQL 8 database |

```bash
# View logs
docker compose logs -f frontend
docker compose logs -f backend

# Stop all
docker compose down

# Stop + remove volumes
docker compose down -v
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:8080` | Backend API base URL |
| `VITE_APP_NAME` | `ARDMS` | App display name |
| `VITE_APP_VERSION` | `1.0.0` | App version shown in sidebar |
| `MYSQL_DATABASE` | `ardms_db` | MySQL database name (Docker) |
| `MYSQL_USER` | `ardms_user` | MySQL username (Docker) |
| `MYSQL_PASSWORD` | `ardms_pass` | MySQL password (Docker) |
| `JWT_SECRET` | *(set in prod)* | Must match backend JWT secret |
| `JWT_EXPIRATION` | `3600000` | Access token TTL (ms) |
| `JWT_REFRESH_EXPIRATION` | `86400000` | Refresh token TTL (ms) |

---

## Authentication Flow

```
User submits login form
        │
        ▼
POST /auth/login  ──────────────────────────────────┐
        │                                            │
   { accessToken,                              Backend validates
     refreshToken,                             credentials, returns
     userId, roles… }                          signed JWT pair
        │
        ▼
Stored in localStorage
  accessToken
  refreshToken
  user (id, username, email, roles)
        │
        ▼
Axios request interceptor attaches
  Authorization: Bearer <accessToken>
        │
        ▼
On 401 response → refresh interceptor
  POST /auth/refresh-token
  { refreshToken }
        │
      ┌─┴──────────────────┐
  Success                Failure
      │                      │
  Save new tokens        Clear localStorage
  Retry original req     Redirect → /login
```

---

## API Integration

All backend endpoints are mapped in `src/api/index.js`:

```
Auth          POST /auth/login, /auth/register, /auth/logout
              POST /auth/refresh-token

Dashboard     GET  /dashboard/stats

Releases      GET  /releases           (paginated)
              GET  /releases/:id
              GET  /releases/version/:version
              GET  /releases/status/:status
              GET  /releases/search?query=
              POST /releases
              PUT  /releases/:id
              PATCH /releases/:id/status
              DELETE /releases/:id

Deployments   GET  /deployments        (paginated)
              GET  /deployments/:id
              GET  /deployments/release/:id
              GET  /deployments/environment/:id
              GET  /deployments/status/:status
              POST /deployments
              PATCH /deployments/:id/status

Environments  GET  /environments
              GET  /environments/active
              GET  /environments/:id
              POST /environments
              PATCH /environments/:id/toggle-status

Rollbacks     GET  /rollbacks
              GET  /rollbacks/:id
              GET  /rollbacks/deployment/:id
              POST /rollbacks
              PATCH /rollbacks/:id/complete

Users         GET  /users
              GET  /users/:id
              GET  /users/me
              GET  /users/search
              PATCH /users/:id/toggle-status
```

---

## Role-Based Access

| Role | Access |
|------|--------|
| `ROLE_ADMIN` | Full access including Users, Environment toggle, all mutations |
| `ROLE_RELEASE_MANAGER` | Releases CRUD, Deployments, Rollbacks, Environments (create) |
| `ROLE_DEVELOPER` | Create deployments, view all |
| `ROLE_VIEWER` | Read-only across all modules |

The sidebar auto-filters navigation items by role. Protected routes redirect unauthorized users to `/dashboard`.

---

## Production Build

```bash
# Generate optimised dist/
npm run build

# Preview production build locally
npm run preview
```

The Nginx config handles:
- SPA routing (`try_files $uri /index.html`)
- `/api/*` proxy → Spring Boot backend
- Static asset caching (1 year, immutable)
- Gzip compression
- Security headers (X-Frame-Options, X-Content-Type-Options, etc.)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Browser / Client                       │
│                                                           │
│  React SPA (Vite)                                         │
│  ├── AuthContext  →  JWT stored in localStorage           │
│  ├── React Query →  Server state cache + invalidation     │
│  ├── React Router → Protected routes, role guards         │
│  └── Axios        → Auto-attach Bearer + refresh on 401   │
└────────────────────────┬────────────────────────────────-┘
                         │ HTTPS / REST
                         ▼
┌─────────────────────────────────────────────────────────┐
│            Nginx (port 80/443)                            │
│  ├── /          → dist/index.html  (SPA)                  │
│  ├── /api/*     → proxy → :8080    (Backend)              │
│  └── /assets/*  → cached static files                     │
└────────────────────────┬────────────────────────────────-┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│         Spring Boot (port 8080)                           │
│  ├── Spring Security + JWT Filter                         │
│  ├── Controllers: Auth, Release, Deployment, Env…         │
│  ├── Flyway migrations                                    │
│  └── MySQL 8                                              │
└─────────────────────────────────────────────────────────┘
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit: `git commit -m 'feat: add my feature'`
4. Push: `git push origin feat/my-feature`
5. Open a Pull Request

---

## License

MIT — see [LICENSE](LICENSE) for details.
