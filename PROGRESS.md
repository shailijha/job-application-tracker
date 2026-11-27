# Job Tracker API: Progress

## Stack

Node + Express + TypeScript (`"type": "module"`), PostgreSQL via `pg`, run with `tsx`.

## Running it

1. Open Postgres.app (check with `pg_isready`).
2. `npm run dev` (runs `tsx watch --env-file=.env src/index.ts`), then the server is at http://localhost:3000.
3. Database: `psql job_tracker`.

## Database

Database `job_tracker`, table `applications`:

| Column | Type |
|---|---|
| id | SERIAL PRIMARY KEY |
| company | TEXT NOT NULL |
| role | TEXT NOT NULL |
| status | TEXT NOT NULL DEFAULT 'applied' |

Connection lives in `src/db.ts` (exports `pool`), reading `process.env.DATABASE_URL`.

## Config

`.env` (git-ignored) holds `DATABASE_URL` and `PORT`. `index.ts` uses `PORT`, falling back to 3000.

## Done

- `GET /health`
- `GET /applications`: all rows from Postgres, ordered by id
- `GET /applications?status=...`: filters by status with a parameterized query (`$1`), ordered by id; 400 for an invalid status; no status (or empty) returns everything
- `GET /applications/:id`: 400 for invalid id (`id <= 0 || !Number.isInteger(id)`), 404 if not found
- `POST /applications`: validates company/role and status, defaults status to "applied", uses `RETURNING *`, sends 201
- `PATCH /applications/:id`: validates id and status, `UPDATE ... RETURNING *`, 404 if no rows
- `DELETE /applications/:id`: validates id, 404 if `rowCount === 0`, sends 204
- Valid statuses: `applicationStatus` array with `as const` (applied, interviewing, offer, rejected)
- Old in-memory version archived in `src/archive/in-memory-routes.ts` (not used)
- All `/applications` routes moved into an Express Router: `src/routes/applications.ts` (exports `applicationsRouter`), mounted in `index.ts` with `app.use("/applications", applicationsRouter)` after `express.json()`
- `.env` file for `DATABASE_URL` and `PORT`, added to `.gitignore`
- `npm run dev` script in `package.json`
- Code is on GitHub

## Next up

1. **Now:** add automated tests (Vitest + Supertest). First step: split `index.ts` so the `app` setup is separate from `app.listen(...)`, so tests can use the app without starting the server.
2. Then: user login and auth, deployment, and the React front end.

## Topics I've learned

Express routes and middleware, HTTP methods and status codes, req.params, req.query and req.body, validation, TypeScript types and `as const`, async/await and Promises, the event loop, SQL CRUD, SQL injection and parameterized queries, `RETURNING`, git basics, `req.query` and `undefined` for missing values, optional chaining (`?.`), type assertions (`as readonly string[]`), nesting `if` checks, always using braces, Express Router and `app.use()` (mount paths, order, falling through with `next()`), environment variables and `process.env`, `.env` with `--env-file`, npm scripts.
