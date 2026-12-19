# ApplyTrack

ApplyTrack is a small MERN app for keeping job applications in one place. Record each company and role, track the current status, and use notes for follow-ups.

## Features

- Add, edit, and delete applications; deletion asks for confirmation.
- Search by company or role and filter by status: Applied, Interview, Offer, or Rejected.
- See application counts per status.
- Keep records in MongoDB across browser refreshes and app restarts.
- Validate inputs on the API as well as in the form, and show readable errors.

## Run locally

**Prerequisites:** Node.js 22.12+ and a running MongoDB instance (local or Atlas). With local MongoDB, keep it running while you use the app. For Atlas, create a database user and allow your current IP in Network Access. Use a test database and never share its connection string.

From the project folder in VS Code PowerShell:

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Open **http://127.0.0.1:5173**. The example connection string works with a local MongoDB instance on port 27017. For Atlas or a different instance, edit `MONGODB_URI` in `.env`. Keep port 4000 for local Vite development. To serve a production build locally, run `npm run build` and then `npm start`; open **http://127.0.0.1:4000**.

## How it works

```text
React form and list → fetch /api/applications
                    → Express route → validation → Mongoose → MongoDB
                    ← response with saved data or a readable error
```

- `web/`: React components, filters and styles. Vite forwards local API requests to Express.
- `server/app.js`: Creates the Express app, exposes the routes, and formats errors.
- `server/validation.js`: Trims values, checks lengths and status, and rejects malformed IDs.
- `server/mongo.js`: Defines the Mongoose schema and handles database reads and writes.
- `server/index.js`: Reads configuration, connects to MongoDB, and starts Express.

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/api/applications` | List records, newest first |
| POST | `/api/applications` | Create a record |
| PUT | `/api/applications/:id` | Replace editable fields |
| DELETE | `/api/applications/:id` | Delete a record |

## Testing

- `npm test`: Runs HTTP tests for CRUD, invalid input, missing records, and safe database-error responses. These tests substitute an in-memory repository.
- `npm run build`: Checks that Vite can produce the frontend bundle.
- `npm run test:db`: Checks persistence across MongoDB connections. First set `$env:TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/applytrack_test'` in PowerShell, using a disposable test database.
- Browser smoke test passed against the production build and a disposable MongoDB 7 instance: create, invalid-input handling, edit, search, filter, refresh persistence, delete, and no horizontal overflow at a 390 px viewport.
- Manual UI: Add a sample job, try a blank/whitespace field, edit its status, check the search and status filter, refresh to verify persistence, then delete the sample. Use fictional records.

## Demo

The example records below are fictional. [Open the mobile screenshot](docs/applytrack-mobile.png).

![ApplyTrack dashboard with fictional records](docs/applytrack-desktop.png)

## Code0 development log

This section is intentionally incomplete until the applicant uses [Code0 for VS Code](https://marketplace.visualstudio.com/items?itemName=frigga.code0) during development. Record **3–5 real activities**. For each, describe the task, what Code0 contributed, what you independently checked, and what happened. Do not present starter work or suggested examples as your own Code0 usage. See [the handoff checklist](docs/FINISHING.md).

## Known limitations

This is a single-user local demo. It does not include authentication, reminders, pagination or account sync. Search and status filtering run in the browser, so it is intended for small lists. Publish the source code without a live database URI or real job-search notes. Do not expose the running service to the public without adding authentication and appropriate data protections.
