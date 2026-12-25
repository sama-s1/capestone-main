# Backend — CLAUDE.md

## Who you're working with

The developers on this project are **new to JavaScript and Node.js**. This is a learning workshop: understanding the code matters as much as the code working.

- After every change, explain in a few plain sentences what you changed and why.
- When you use a JavaScript feature they may not know (async/await, promises, destructuring, arrow functions, modules, spread `...`), explain it in one or two lines the first time it appears.
- Work in small steps: do one thing, verify it, then stop and summarize. Don't build anything that wasn't asked for.
- If a request is unclear or conflicts with this file, ask before writing code.

## Project

- **App name:** Recipe Box
- **What it does (1-2 sentences):** Lets you save your favorite recipes, browse them by category and cuisine, and view the full ingredients and steps for each one.
- **Resource(s) and fields:** `Recipe { id, name, estimatedTime, cuisine, category, ingredients, steps, temperature?, hotSteps?, coldSteps?, createdAt }`
  - `cuisine` is one of: "middle-eastern", "mediterranean", "east-asian", "south-southeast-asian", "european", "latin-american", "african"
  - `category` is one of: "breakfast", "lunch", "dinner", "dessert", "drinks"
  - `ingredients` and `steps` are plain text strings, one item per line.
  - Drink `temperature` is "hot", "cold", or "both"; drinks marked "both" also have separate `hotSteps` and `coldSteps`.
- **Validation rules:**
  - `name` is required, max 100 characters
  - `cuisine` is required and must be one of the allowed values
  - `category` is required and must be one of the allowed values
  - `estimatedTime` is optional, max 100 characters; if omitted or blank, it is saved as "not set"
  - drinks require a valid serving temperature; drinks served both ways require `hotSteps` and `coldSteps` (each max 5000 characters)
  - `ingredients` is required, max 2000 characters
  - `steps` is required, max 5000 characters
- **Endpoints:**
  - `GET /api/recipes`: list all (optional `?category=`, `?cuisine=`, and `?temperature=hot|cold` filters, which can be combined; "both" drinks match either temperature)
  - `GET /api/recipes/:id`: get one recipe
  - `POST /api/recipes`: create
  - `PUT /api/recipes/:id`: update
  - `DELETE /api/recipes/:id`: delete
- **Seed data:** 90 items (70 dishes and 20 drinks) across breakfast, lunch, dinner, dessert and drinks, kept in `src/seed.js` and imported by `store.js`.
## Stack

- Node.js (LTS), **plain JavaScript, no TypeScript**
- ES modules (`import` / `export`, `"type": "module"` in `package.json`)
- Express 5
- Tests: Node's built-in test runner (`node:test`) + `supertest`
- **No database:** all data lives in memory

## Structure

```
backend/
  src/
    app.js        # creates and exports the Express app (does NOT call listen)
    server.js     # imports app and listens on PORT (default 3001)
    store.js      # in-memory store: the ONLY place that touches the data
    routes/       # one file per resource, e.g. routes/books.js
  test/           # *.test.js files
  package.json
```

## Commands

- `npm run dev`: start with auto-restart (`node --watch src/server.js`)
- `npm start`: start without auto-restart
- `npm test`: run all tests

## Rules

### Data

- All data access goes through `store.js` (`getAll`, `getById`, `create`, `update`, `remove`, `reset`). Routes never read or change the arrays directly.
- Data resets on every server restart. That is expected. Seed data loads on startup so the app is never empty.
- Generate ids with `crypto.randomUUID()`.
- Tests call `reset()` before each test so every test starts from the same data.

### API

- Every route starts with `/api`.
- JSON in, JSON out.
- Status codes: `200` OK, `201` created, `204` deleted, `400` invalid input, `404` not found.
- Every error response has the shape `{ "error": "Human-readable message" }`.
- Validate every request body by hand inside the route (no validation library). Never trust input from the client.

### Tests

- Every endpoint gets tests: the happy path plus at least one error case (`400` or `404`).
- Write or update the tests in the same step as the code they cover.
- Run `npm test` after every change and report the result.
- **Never delete, skip or weaken a failing test to make it pass.** If a test looks wrong, explain why and ask first.

### Dependencies

- Allowed: `express`, and `supertest` as a dev dependency. For anything else, **ask first**, explain why it's needed, and confirm the package really exists on npm.
- Don't add packages for things Node already provides (`crypto`, `fetch`, `node:test`, `node:assert`).

### Don'ts

- No database, ORM, authentication, or Docker.
- No `cors` package. The frontend reaches the API through the Vite proxy.
- No secrets, keys or credentials in code.
- Don't modify files in `frontend/` unless asked.
