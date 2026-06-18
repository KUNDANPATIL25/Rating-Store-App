
---

# Store Rating Platform

A full‑stack web application where:

- Users can sign up and rate stores (1–5 stars).  
- Store Owners can log in to see how their store is performing.  
- System Administrators manage users, stores, and ratings.

Built with Express.js (backend), MySQL + Sequelize (database/ORM), and React + Vite (frontend).

---

## Project Structure

```
store-rating-app/
├── backend/     Express API, MySQL via Sequelize, JWT auth
└── frontend/    React app (Vite)
```

---

## 1. Database Setup

Create the database (Sequelize will generate tables automatically on first run):

```sql
CREATE DATABASE store_rating_db;
```

---

## 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Update `.env` with your MySQL credentials and a JWT secret:

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=store_rating_db
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=replace_this_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
```

Start the server:

```bash
npm run dev
```

Seed the first System Administrator account (admins cannot self‑register):

```bash
npm run seed
```

Default admin credentials:  
- Email: `admin@storerating.com`  
- Password: `Admin@123`

Backend API runs at: `http://localhost:5000`

---

## 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:3000`  
(API requests are proxied to backend on port 5000).

---

## Roles and User Flows

**System Administrator**  
- Logs in with the seeded account.  
- Can add users (Normal User, Admin, Store Owner) and stores.  
- Views dashboard stats (total users, stores, ratings).  
- Can filter and sort user/store listings.  
- Can view individual user details, including ratings linked to a Store Owner.

**Normal User**  
- Signs up via the public signup page.  
- Logs in, browses/searches stores by name and address.  
- Submits or updates a 1–5 star rating per store.

**Store Owner**  
- Created by an admin and linked to a store via `ownerId`.  
- Logs in to see their store’s average rating and the list of users who rated it.

All roles can update their password (Account page) and log out.

---

## Validation Rules

- Name: 20–60 characters  
- Address: up to 400 characters  
- Password: 8–16 characters, must include at least one uppercase letter and one special character  
- Email: standard email format  
- Rating: integer 1–5  

---

## API Overview

- `POST /api/auth/signup` — Public (Normal User)  
- `POST /api/auth/login` — Public  
- `PUT /api/auth/update-password` — Authenticated  
- `GET /api/admin/dashboard` — Admin  
- `POST /api/admin/users` — Admin  
- `GET /api/admin/users` — Admin (supports filters and sorting)  
- `GET /api/admin/users/:id` — Admin  
- `POST /api/admin/stores` — Admin  
- `GET /api/admin/stores` — Admin (supports filters and sorting)  
- `GET /api/stores` — Normal User (supports filters and sorting)  
- `POST /api/stores/:storeId/ratings` — Normal User  
- `PUT /api/stores/:storeId/ratings` — Normal User  
- `GET /api/store-owner/dashboard` — Store Owner  

---

## Notes

- Passwords are hashed with bcrypt.  
- Authentication uses JWT bearer tokens.  
- A Normal User can only submit one rating per store; updates go through the PUT endpoint.  
- Linking a Store Owner to a store is done by passing the user’s `ownerId` when an admin creates the store.  

---
