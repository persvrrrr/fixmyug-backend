# FixMyUG - Backend

DCIT 323 group project. Group **G51** Prime Dev.

The API that powers FixMyUG, a campus facility reporting app for the University of Ghana. Students report broken things (lights, chairs, plumbing, etc.) and maintenance staff track and resolve them.

**Live API:** https://fixmyug-backend-1.onrender.com
**Frontend repo:** https://github.com/DCIT323-MULTIMEDIA-AND-WEB-DESIGN-26-27/dcit323-project-g51-frontend
**Live site:** https://fixmyug-frontend-alpha.vercel.app

## Team

| Name | Student ID | What I worked on |
| ---- | ---------- | ---------------- |
| Dennis Abinga | 22393937 | Auth, reports CRUD, security hardening, seed data |
| Winner Dadzie | 22373939 | Comments, buildings routes |
| Michael Gyebi | 22372114 | Categories, user management |
| Bartah Mohammed Arimeyaw | 22400499 | Report filtering, pagination |
| Peter Boame | 22363563 | Data models, middleware |

## Tech stack

Node.js with Express 5 and TypeScript in strict mode. MongoDB with Mongoose for the database. JWT for authentication, bcrypt for password hashing. Helmet, rate limiting and mongo sanitize for security.

## Getting started

```bash
git clone <this repo>
cd dcit323-project-g51-backend
npm install
cp .env.example .env   # then fill in the values below
npm run dev
```

The server starts on http://localhost:5000. On first run it seeds the database with UG campus buildings and report categories.

## Environment variables

| Variable | What it's for | Example |
| -------- | ------------- | ------- |
| PORT | Port the server listens on | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/fixmyug |
| JWT_SECRET | Signs login tokens | any long random string |

## Data models

| Model | Fields | Relations |
| ----- | ------ | --------- |
| User | name, email, password (hashed), studentId, role, avatar | has many Reports, has many Comments |
| Report | title, description, room, images, status, priority, resolvedAt | belongs to User (reporter), belongs to Category, belongs to Building, has many Comments |
| Comment | text | belongs to User (author), belongs to Report |
| Category | name, description, icon | has many Reports |
| Building | name, code, campus, floors | has many Reports |

## API documentation

Base URL: /api

**Auth**

| Method | Endpoint | Auth? | Body / query | Response |
| ------ | -------- | ----- | ------------ | -------- |
| POST | /auth/register | No | { name, email, password, studentId } | 201 { user, token } |
| POST | /auth/login | No | { email, password } | 200 { user, token } |
| GET | /auth/me | Yes | - | 200 { id, name, email, role, studentId } |

**Reports**

| Method | Endpoint | Auth? | Body / query | Response |
| ------ | -------- | ----- | ------------ | -------- |
| GET | /reports | No | ?status, ?category, ?building, ?priority, ?page, ?limit | 200 { reports, total, page, pages } |
| GET | /reports/stats/overview | Admin | - | 200 { total, pending, inProgress, resolved } |
| GET | /reports/:id | No | - | 200 report object |
| POST | /reports | Yes | { title, description, category, building, room?, priority? } | 201 report object |
| PATCH | /reports/:id | Yes | { title?, description?, status?, priority?, assignedTo? } | 200 updated report |
| DELETE | /reports/:id | Yes | - | 204 |

**Comments**

| Method | Endpoint | Auth? | Body / query | Response |
| ------ | -------- | ----- | ------------ | -------- |
| GET | /comments/:reportId | No | - | 200 [ comments ] |
| POST | /comments/:reportId | Yes | { text } | 201 comment object |
| DELETE | /comments/:reportId/:commentId | Yes | - | 204 |

**Categories**

| Method | Endpoint | Auth? | Body / query | Response |
| ------ | -------- | ----- | ------------ | -------- |
| GET | /categories | No | - | 200 [ categories ] |
| POST | /categories | Admin | { name, description?, icon? } | 201 category |
| PUT | /categories/:id | Admin | { name?, description?, icon? } | 200 category |
| DELETE | /categories/:id | Admin | - | 204 |

**Buildings**

| Method | Endpoint | Auth? | Body / query | Response |
| ------ | -------- | ----- | ------------ | -------- |
| GET | /buildings | No | - | 200 [ buildings ] |
| POST | /buildings | Admin | { name, code, campus?, floors? } | 201 building |
| PUT | /buildings/:id | Admin | { name?, code?, campus?, floors? } | 200 building |
| DELETE | /buildings/:id | Admin | - | 204 |

**Users**

| Method | Endpoint | Auth? | Body / query | Response |
| ------ | -------- | ----- | ------------ | -------- |
| GET | /users | Admin | - | 200 [ users ] |
| PATCH | /users/:id/role | Admin | { role } | 200 user |

Errors look like { "error": "message" } with a 4xx or 5xx status code.

Auth is done by sending a Bearer token in the Authorization header. You get the token from /auth/register or /auth/login.

## Deployment

Hosted on Render (free tier). Environment variables PORT, MONGODB_URI and JWT_SECRET are set in the Render dashboard. The database is on MongoDB Atlas (free M0 cluster). The backend goes to sleep when idle and takes about a minute to wake up.

---

## How we work (read this before your first commit)

**Your commits are how your contribution is measured.**

- Commit your own work, from your own GitHub account, often and with clear messages.
- Spread your work over several days; a pile of commits on the last night doesn't help you.
- Commits that only change this README, merge commits and empty commits are **not counted**.

**Use branches and pull requests. Don't push straight to `main`.**

1. Create a branch named `feat/<feature>-<your-name>`, e.g. `feat/auth-routes-kofi`.
2. Commit your work on it and push.
3. Open a pull request into `main` that says what you did.
4. A **team-mate** reviews it and merges it. Don't merge your own pull requests.

**Never commit secrets.** `.env` files, API keys and database passwords stay out of the repo. Make sure `.env` is in your `.gitignore` before your first commit.
