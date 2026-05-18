# 💰 Trackify — Smart Expense Tracker

A production-ready full-stack SaaS expense tracker built with React, Node.js, Express, and MySQL.

---

## 🚀 Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Recharts  |
| State      | React Query v5 (caching + sync)         |
| Backend    | Node.js, Express.js                     |
| Database   | MySQL 8                                 |
| Auth       | JWT + bcrypt                            |
| AI         | Claude API (financial insights)         |

---

## 📁 Project Structure

```
trackify/
├── backend/
│   ├── config/        # DB connection pool
│   ├── controllers/   # authController, transactionController, budgetController, analyticsController
│   ├── middleware/    # JWT auth, error handler
│   ├── routes/        # authRoutes, transactionRoutes, otherRoutes
│   ├── db/            # schema.sql (run this first!)
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/         # axios instance + all API service functions
    │   ├── context/     # AuthContext, ThemeContext
    │   ├── hooks/       # useQueries (React Query), useDebounce
    │   ├── components/
    │   │   ├── layout/  # AppLayout, Sidebar, Topbar
    │   │   ├── ui/      # Icon, StatCard, Skeleton/Spinner
    │   │   ├── charts/  # Charts.jsx (Area, Bar, Line, Pie)
    │   │   └── modals/  # TxnModal, BudgetModal
    │   ├── pages/
    │   │   ├── Auth/        # AuthPage
    │   │   ├── Dashboard/   # Dashboard + AIInsights (lazy)
    │   │   ├── Transactions/
    │   │   ├── Analytics/
    │   │   ├── Budget/
    │   │   └── Settings/
    │   ├── utils/       # helpers (fmt, fmtShort, fmtDate, CATEGORIES, exportCSV…)
    │   ├── App.jsx      # Routes + providers
    │   └── main.jsx
    └── package.json
```

---

## ⚙️ Setup Instructions

### 1. MySQL Database

```bash
mysql -u root -p < backend/db/schema.sql
```

This creates the `trackify_db` database, all tables, and seeds a demo user.

**Demo credentials:** `demo@trackify.app` / `password123`

---

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials and a strong JWT_SECRET
npm install
npm run dev        # http://localhost:5000
```

**API Health check:** `http://localhost:5000/health`

---

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```

The Vite dev server proxies `/api` → `http://localhost:5000` automatically.

---

## 🔌 API Reference

### Auth
| Method | Endpoint             | Auth | Description       |
|--------|----------------------|------|-------------------|
| POST   | /api/auth/register   | –    | Create account    |
| POST   | /api/auth/login      | –    | Login → JWT token |
| GET    | /api/auth/me         | ✅   | Get current user  |
| PUT    | /api/auth/profile    | ✅   | Update name       |
| PUT    | /api/auth/password   | ✅   | Change password   |

### Transactions
| Method | Endpoint                  | Auth | Description                  |
|--------|---------------------------|------|------------------------------|
| GET    | /api/transactions         | ✅   | List (page, filter, search)  |
| GET    | /api/transactions/:id     | ✅   | Get one                      |
| POST   | /api/transactions         | ✅   | Create                       |
| PUT    | /api/transactions/:id     | ✅   | Update                       |
| DELETE | /api/transactions/:id     | ✅   | Delete                       |
| DELETE | /api/transactions         | ✅   | Bulk delete `{ ids: [...] }` |

### Budget
| Method | Endpoint     | Auth | Description       |
|--------|--------------|------|-------------------|
| GET    | /api/budget  | ✅   | Get budget+spent  |
| POST   | /api/budget  | ✅   | Set/update budget |
| DELETE | /api/budget  | ✅   | Remove budget     |

### Analytics
| Method | Endpoint                   | Auth | Description            |
|--------|----------------------------|------|------------------------|
| GET    | /api/analytics/summary     | ✅   | Current+last month KPIs|
| GET    | /api/analytics/monthly     | ✅   | `?months=6` trend data |
| GET    | /api/analytics/categories  | ✅   | `?type=expense&month=` |
| GET    | /api/analytics/trends      | ✅   | `?months=3` cat trends |

---

## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend && npm run build
# Deploy dist/ to Vercel
# Set VITE_API_URL=https://your-backend.onrender.com/api
```

### Backend → Render / Railway
```bash
# Set all .env variables in dashboard
# Start command: node server.js
# Set NODE_ENV=production
```

---

## ✨ Features

- 🔐 JWT authentication with bcrypt password hashing
- 📊 Interactive charts (Area, Bar, Line, Pie via Recharts)
- 🤖 AI-powered financial insights (Claude API)
- 🎯 Monthly budget with progress tracking and alerts
- 📋 Full CRUD transactions with pagination, search & filters
- 📥 CSV export
- 🌙 Dark/Light mode toggle
- ⚡ React Query caching + debounced search
- 📱 Fully responsive (mobile + desktop)
- 🔄 Rate limiting, helmet security headers
- 💡 Lazy loading for all pages
