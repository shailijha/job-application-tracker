# JavaScript & API Notes

Quick-reference notes from my coding sessions. Add new concepts as they come up.

## Array methods

| Method | Returns | If there's no match | Used in |
|---|---|---|---|
| `filter` | A new array of every matching item | An empty array `[]` | `GET /applications?status=` |
| `find` | The first matching item itself | `undefined` | `GET`/`PATCH /applications/:id` |
| `findIndex` | The position (index) of the first match | `-1` | `DELETE /applications/:id` |
| `includes` | `true` or `false` | `false` | Status validation |
| `push` | Adds an item to the end | n/a | `POST /applications` |
| `unshift` | Adds an item to the beginning | n/a | Not used yet |
| `splice(index, count)` | Removes `count` items starting at `index`. `splice(index, 0, item)` inserts `item` at `index` | n/a | `DELETE /applications/:id` |
| `join(separator)` | All items combined into one string | n/a | Error message listing valid statuses |

How to remember them:
- **filter**: give me all of them
- **find**: give me the first one
- **findIndex**: where is it?
- **includes**: is it in there?

In TypeScript, for an `Application[]` list: `filter` returns `Application[]`, `find` returns `Application | undefined`, `findIndex` returns `number`, and `includes` returns `boolean`.

## HTTP status codes

- **2xx**: it worked
- **4xx**: the request was wrong (the client's fault)
- **5xx**: the server broke (your code's fault)

| Code | Name | When it's used |
|---|---|---|
| 200 | OK | Normal success (GET, PATCH). Express sends this by default. |
| 201 | Created | Something new was made (POST) |
| 204 | No Content | It worked, nothing to send back (DELETE) |
| 400 | Bad Request | Invalid data, like failed validation |
| 401 | Unauthorized | Not logged in ("who are you?") |
| 403 | Forbidden | Logged in, but not allowed ("I know who you are, and no") |
| 404 | Not Found | The thing doesn't exist |
| 500 | Internal Server Error | The server crashed or hit a bug |

## HTTP methods

- **GET**: read data
- **POST**: create something new
- **PATCH**: change only the fields you send
- **PUT**: replace the whole item
- **DELETE**: remove it

## Where request data lives

- `req.params`: values in the path, like the `1` in `/applications/1`. Identifies which item.
- `req.query`: values after `?`, like `?status=applied`. Optional filters and sorting.
- `req.body`: data sent in the body, usually JSON. Needs `express.json()`.
- `req.headers`: extra info about the request, like `Content-Type`.

All params and query values arrive as text, so convert numbers with `Number()`.

A query value that isn't in the URL is `undefined`. Express doesn't fill in a default, so your code has to handle "not given" separately from "given but invalid".
- `/applications`: `req.query.status` is `undefined` (not in the URL).
- `/applications?status=`: `req.query.status` is `""` (there, but empty).

Routes match the path only. The `?...` part isn't in the route string, so `/applications?status=offer` uses `app.get("/applications", ...)`. Path values like ids need `:id` in the route; query values don't.

## Operators

- `===` checks value and type. `==` converts types first, which causes surprises (`"" == 0` is `true`). Always use `===`.
- `!value` is `true` when the value is falsy (see below).
- `a || b` uses `a` if it has a value, otherwise `b`. Treats `0` and `""` as missing.
- `a ?? b` only falls back when `a` is `undefined` or `null`. Better for numbers where 0 is valid.
- `a && b` is true only when both are true.
- `a?.b` (optional chaining): if `a` is `undefined` or `null`, stop and give `undefined` instead of crashing. Example: `req.query.status?.toString()` is `undefined` when there's no status.
- Spaces around a dot don't matter: `res.status(400). json(...)` works, but `.json` reads cleaner.

## Numbers and NaN

- `Number("12")` is `12`. `Number("abc")` and `Number("12abc")` are `NaN`. `Number("")` is `0`.
- `NaN` is never equal to anything, not even itself: `NaN === NaN` is `false`. Check it with `Number.isNaN(x)`.
- `Number.isInteger(x)` is `true` only for whole numbers. It's `false` for `1.5` and `NaN`.
- The six falsy values: `false`, `0`, `""`, `null`, `undefined`, `NaN`. Everything else is truthy, so `!NaN` is `true`.
- Valid id check: `if (id <= 0 || !Number.isInteger(id))` then send 400.

## const vs as const

- `const` stops **reassigning** the variable: `fruits = ["banana"]` is an error.
- It does not stop **changing the contents**: `fruits.push("banana")` works.
- `as const` locks the contents too, and makes TypeScript keep the exact values, so a type can be built from them.
- Picture: `const` sticks the label to the box; `as const` seals the box.

## TypeScript types

- `type Application = { id: number; company: string; ... }` describes an object's shape. `Application[]` is a list of them.
- Union type: `"applied" | "offer"` allows only those values.
- `const STATUSES = [...] as const` plus `type Status = (typeof STATUSES)[number]` builds the type from the array, so the list lives in one place.
- Types disappear at runtime. They check your code, not incoming data, so you still need validation.
- `req.body` has type `any`, so TypeScript won't catch bad input from requests.
- Name an unused parameter with an underscore, like `_req`.
- On an `as const` array, `includes` only accepts the exact listed values, so passing a plain `string` is a type error ("not assignable"). The code would still work when it runs; it's only TypeScript being strict. With `req.body` (type `any`) the error doesn't show, since `any` skips checks.
  - Fix: `(applicationStatus as readonly string[]).includes(status)`. `as` changes only how TypeScript sees the value, not the value itself.
  - `as const` also makes the array `readonly`, so the type after `as` must say `readonly` too. Write it as `readonly string[]`: no brackets, no second `as`.
  - Use lowercase `string`, not `String` (that's a different, object type).
- Express `req.query.status` is not guaranteed to be a string: it can be `string`, `ParsedQs`, or `(string | ParsedQs)[]`. Check `typeof status === "string"` before passing it to a function that accepts only the valid status strings.
- Calling `.toString()` does not narrow a general `string` into a valid status. It also does not make an array or parsed query object meaningful as a status; validation still decides whether the value is allowed.

## Named vs default exports

| | Named export | Default export |
|---|---|---|
| Export | `export const pool = ...` | `export default pool` |
| Import | `import { pool } from "./db.js"` | `import pool from "./db.js"` |
| Per file | As many as you like | Only one |
| Name when importing | Must match exactly | Any name you choose |

- Mixing them up gives the error "does not provide an export named default".
- One file can have both: `import express, { Request } from "express"`.
- Imports use `.js` even for `.ts` files when `"type": "module"` is set.

## async, await and Promises

- A **Promise** is a receipt for a value that isn't ready yet, like a database result.
- `await` waits for the real value instead of the receipt. Without it, `result.rows` is `undefined`.
- `await` only works inside an `async` function.
- Waiting pauses only that route, not the whole server, so Node can handle other requests meanwhile.

## Node vs Java threading

- **Java (classic):** one thread per request. A thread waiting on the database just sits there. Many threads use more memory.
- **Node:** one thread runs your JavaScript. Waiting (database, network, files) is handed off, and Node handles other requests meanwhile. This is the **event loop**.
- Event loop: Node runs one piece of code at a time. Only when it finishes, or hits an `await`, does Node pick up the next task. A long loop with no `await` never lets go, so every other request waits.
- Works well because web servers mostly **wait** on I/O rather than compute.
- Weak spot: heavy CPU work blocks everything. Use worker threads or a separate service.
- Big apps scale by running **many Node processes** (one per CPU core, many servers) behind a load balancer.
- Java 21's virtual threads borrow the same idea: cheap waiting instead of one heavy thread each.

## Postgres and SQL

- `SERIAL PRIMARY KEY`: an id that counts up automatically. Deleted ids are never reused.
- `NOT NULL` and `DEFAULT` enforce rules in the database itself.
- Rows have no fixed order. Use `ORDER BY` when order matters.
- Keywords and unquoted names aren't case-sensitive. Values in quotes are.
- In psql, every query needs a `;`. Ctrl+C clears a half-typed query.
- `INSERT` matches values to columns by position, so check the order.
- A `TEXT` value can hold up to about 1 GB. For a smaller limit, use `VARCHAR(n)`, like `VARCHAR(100)`.
- Postgres stores each column in its own binary form (an integer takes 4 bytes). Text is only how values travel to your app.

## psql commands

- `psql job_tracker`: connect to the database.
- `\dt`: list tables.
- `\d applications`: show a table's columns, types, defaults and constraints.
- `\q`: quit.

## Using Postgres from Node

- `pool` keeps open connections to Postgres and reuses them.
- `pool.query(sql, [values])` returns a result object. The data is in `result.rows`, which is always a list.
- No match: `result.rows.length === 0`. One item: `result.rows[0]`.
- INSERT, UPDATE and DELETE return no rows by default, only `rowCount`. Add `RETURNING *` to get the affected row back.
- **Never join request values into SQL strings (SQL injection).** Use placeholders: `WHERE id = $1` with `[id]`.
- Result object fields: `command` (which SQL ran), `rowCount` (rows touched), `rows` (the data), `fields` (column info). Anything starting with `_` is internal to the pg library.
- `format: 'text'` means the value travelled as text; pg converts it (id becomes a number). `dataTypeSize: -1` means variable length.

## app.use()

- `app.use(fn)` with no path runs for every request (e.g. `express.json()` fills `req.body`).
- `app.use("/path", router)` runs only for paths that **start with** `/path`, for **any** method.
- `app.get("/path")` is stricter: GET only, exact path.
- Runs top to bottom, so `express.json()` goes before routes that read `req.body`.
- A request keeps going down the list until something sends a response. If no route inside a router matches, the router hands it back (`next()`) and Express carries on with the next line in `index.ts`.

## Express Router

- `express.Router()` is a mini app: add routes with `router.get`, `router.post`, like `app.get`.
- It doesn't start a server or listen on a port by itself.
- `express()` makes a whole app (the restaurant). `express.Router()` makes a router (one menu section). Easy to mix up.
- Plug it into the main app with `app.use(router)`.
- Mount it at a path with `app.use("/applications", router)`. Paths inside the router are then relative to that: `/applications/:id` becomes `/:id`, and `/applications` becomes `/`.
- Request flow: `DELETE /applications/5` reaches `app`, which hands it to the router mounted at `/applications`. The router sees `/5` (the slash stays) and matches the route with the same method and path: `delete("/:id")`.
- The router gets the whole `req` object (query, body, headers). Only the mount path is ignored when matching, so `req.query.status` still works inside the router.
- Importing a router doesn't connect it. Until `app.use(...)` runs, Express replies with its default 404: `Cannot GET /applications`.
- The router file runs once at startup (via `import`), which adds the routes. Requests don't re-read the file; `app` just asks the router object in memory.
- Used to split routes into separate files instead of one big `index.ts`.
- Picture: `app` is the restaurant; a router is one section of the menu.
- Mounting, restaurant version: the router is a kitchen station (say, the dessert station). `app.use("/applications", router)` is the host telling the floor "all `/applications` orders go to that station". Without that line the station exists, but no orders ever reach it.
- `express()` builds the restaurant: an empty building, no menu, doors locked. `app.get`/`app.use` set it up. `app.listen(port)` unlocks the doors at an address (the port) so customers (requests) can come in.
- `app.use(express.json())` (no path) is the waiter who writes every order out clearly before any station sees it. That's why it goes before the router.
- Only put routes in a router if they share its topic. `/health` is about the whole server, so it stays on `app`. Inside the `/applications` router it would become `/applications/health`.

## Health check (`GET /health`)

- A tiny route that answers "is the server alive?". Hosting sites, load balancers and monitoring tools call it every few seconds and restart or stop sending traffic to a server that doesn't answer.
- Picture: tapping someone on the shoulder and asking "you awake?".

## Splitting app.ts and index.ts (for tests)

- `app.ts` builds and sets up `app` and exports it. `index.ts` imports it and calls `app.listen(...)`.
- Why: importing a file runs all of it. If `listen` were in the same file, every test that imports `app` would also open port 3000.
- Problems that causes: `EADDRINUSE` (port already in use) if `npm run dev` is already running, and tests that never finish because the server keeps running.
- Supertest takes `app` and opens it on a temporary free port for each test, then closes it. Restaurant picture: a private tasting with the doors to the public kept locked.

## Scaling terms

- **CDN (Content Delivery Network):** servers around the world holding copies of static files (HTML, JS, CSS, images), so users download them from somewhere nearby. Examples: Cloudflare, CloudFront.
- **Redis:** a very fast in-memory database, mostly used as a cache.
- **Object storage (e.g. Amazon S3):** where big files like photos and videos live. The database only stores the file's address and details.
- **Load balancer:** sends each request to one of many identical server copies.
- **Queue:** a waiting list for slow jobs, handled by separate worker programs.

## Environment variables (.env)

- `.env` holds settings and secrets (like `DATABASE_URL`) outside the code. Format: `NAME=value`, one per line. Add it to `.gitignore`.
- Code reads them from `process.env`, e.g. `process.env.DATABASE_URL`.
- Node doesn't load `.env` by itself. Start with `npx tsx watch --env-file=.env src/index.ts`.
- Picture: the code is a letter template, `.env` is the sticky note with the real name.
- They belong to the operating system, not Node (e.g. `HOME`, `USER`; try `echo $USER`). Node just exposes them as `process.env`.
- Ways to set them: before a command (`PORT=4000 npx tsx ...`), a `.env` file, or the hosting site's settings when deployed.
- Values are always strings (or `undefined`): `PORT=4000` gives `"4000"`.
- Same code, different settings per place: local database on your laptop, real one when deployed.

## Git

- `git status`: see what changed.
- `git add .`: stage everything.
- `git commit -m "message"`: save a snapshot.
- `git push`: upload commits to GitHub.
- `git log`: list past commits.
- `.gitignore`: files git should skip, like `node_modules`.

## npm scripts

- Shortcuts saved in `package.json` under `"scripts"`. Run with `npm run <name>`, e.g. `npm run dev`.
- `npx` isn't needed inside a script: npm already finds tools installed in the project, like `tsx`.

## Troubleshooting

- "Configure user.name and user.email": run `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"` once, then commit again.
- `ECONNREFUSED` on port 5432 means Postgres isn't running. Open Postgres.app.
- `pg_isready` checks whether Postgres is accepting connections.
- `relation "applications" does not exist`: connected to the wrong database (often `.env` wasn't loaded, so `pg` fell back to a database named after your Mac user). "Relation" means table.
- A 500 error means the server hit a bug. Check the server terminal for details.

## Rules of thumb

- Each request gets exactly one response. When you send a response in the middle of a function, put `return` in front of it.
- Check from the most basic problem to the most specific: first "is it there?", then "is it a valid value?"
- Put specific routes above general ones, since the first match wins.
- `express.json()` must come before the routes that use `req.body`.
- Always use braces on `if`, even for one line. Without them, a second line added later runs every time, even though it looks like it's inside.
