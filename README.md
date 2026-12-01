# Project title — Backend

> DCIT 323 group project · Group **G__** · replace everything in _italics_ and delete these quoted notes when you're done.

_One or two sentences: what this API does for your app._

**Live API:** _https://…_
**Frontend repo:** _link to your group's frontend repo_
**Live site:** _https://…_

## Team

| Name | Student ID | What I worked on |
| ---- | ---------- | ---------------- |
| _Name_ | _ID_ | _e.g. auth routes, orders model_ |
| _Name_ | _ID_ | |
| _Name_ | _ID_ | |

## Tech stack

_e.g. Node.js + Express + TypeScript, MongoDB with Mongoose, JWT auth. List what you actually use._

## Getting started

> These steps are marked. Test them on a fresh clone before the deadline.

```bash
git clone <this repo>
cd <this repo>
npm install
cp .env.example .env   # then fill in the values below
npm run dev
```

## Environment variables

> Keep secrets out of the repo: commit a `.env.example` with the names only, never your real `.env`.

| Variable | What it's for | Example |
| -------- | ------------- | ------- |
| _`PORT`_ | _Port the server listens on_ | _`5000`_ |
| _`DATABASE_URL`_ | _Database connection string_ | _`mongodb://localhost:27017/app`_ |
| _`JWT_SECRET`_ | _Signs login tokens_ | _any long random string_ |

## Data models

_List each model and its main fields, and how they relate (e.g. a User has many Orders)._

| Model | Fields | Relations |
| ----- | ------ | --------- |
| _User_ | _name, email, password (hashed), role_ | _has many Orders_ |

## API documentation

> Every endpoint, with what it expects and what it returns.

Base URL: _`https://…/api`_

| Method | Endpoint | Auth? | Body / query | Response |
| ------ | -------- | ----- | ------------ | -------- |
| _POST_ | _`/auth/register`_ | _No_ | _`{ name, email, password }`_ | _`201` `{ user, token }`_ |
| _POST_ | _`/auth/login`_ | _No_ | _`{ email, password }`_ | _`200` `{ user, token }`_ |
| _GET_ | _`/items`_ | _Yes_ | _`?page=1`_ | _`200` `[ … ]`_ |

_Errors: say what an error response looks like, e.g. `{ "error": "message" }` with a 4xx status._

## Deployment

_Where it's hosted and how to deploy it (e.g. Render, Railway), including the environment variables set there._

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
