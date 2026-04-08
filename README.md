# ✦ TaskFlow

A full-stack task management application built with **Vue 3 + Quasar**, **Node.js + Express**, and **MySQL**.

![TaskFlow](https://img.shields.io/badge/Vue-3.x-4FC08D?style=flat-square&logo=vue.js) ![Quasar](https://img.shields.io/badge/Quasar-2.x-1976D2?style=flat-square&logo=quasar) ![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js) ![MySQL](https://img.shields.io/badge/MySQL-8+-4479A1?style=flat-square&logo=mysql)

---

## ✨ Features

- **Authentication** — Register & login with JWT-secured sessions
- **Task Management** — Create, read, update, delete tasks with full CRUD
- **Rich Task Fields** — Title, description, status, priority, due date, tags
- **Filters & Search** — Filter by status, priority; full-text search
- **Live Stats** — Real-time counters for To Do / In Progress / Done
- **Status Updates** — Quick inline status changes without opening the form
- **Loading & Error States** — Skeleton loaders, error banners, retry actions
- **Responsive Design** — Mobile-first with FAB button on small screens
- **Dark Glassmorphism UI** — Distinctive futuristic design with gradient accents

---

## 🏗️ Project Structure

```
taskflow/
├── backend/             # Node.js + Express API
│   └── src/
│       ├── config/      # DB connection & schema
│       ├── controllers/ # Auth & tasks logic
│       ├── middleware/  # JWT auth guard
│       └── routes/      # Express routes
└── frontend/            # Vue 3 + Quasar SPA
    └── src/
        ├── boot/        # Axios & Pinia setup
        ├── components/  # TaskCard, TaskFormDialog
        ├── layouts/     # MainLayout (header + nav)
        ├── pages/       # Login, Register, Tasks
        ├── router/      # Vue Router with auth guards
        └── stores/      # Pinia stores (auth, tasks)
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8+

### 1. Database Setup

```sql
-- Run the schema file
mysql -u root -p < backend/src/config/schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials and a JWT secret
npm install
npm run dev
# API running at http://localhost:3000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:9000
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in, receive JWT |
| GET | `/api/auth/me` | Get current user |

### Tasks *(all require `Authorization: Bearer <token>`)*
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (supports `?status=`, `?priority=`, `?search=`) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | Quick status update |
| DELETE | `/api/tasks/:id` | Delete task |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vue 3, Quasar 2, Pinia, Vue Router, Axios |
| Backend | Node.js, Express, express-validator |
| Database | MySQL 8 with mysql2/promise |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Styling | SCSS, Google Fonts (Space Grotesk + DM Mono) |

---

## ⚙️ Environment Variables

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=taskflow
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:9000
```

---

## 📸 Screenshots

The app features a dark futuristic glassmorphism design with:
- Gradient accent colors (purple, coral, mint)
- Space Grotesk + DM Mono typography
- Animated task cards with priority color-coding
- Smooth transitions and loading states

---

*Built with ❤️ using Vue 3 + Quasar + Node.js + MySQL*
