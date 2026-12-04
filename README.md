# Ahmed Salama | Portfolio

A full-stack portfolio site. The front end is **Next.js** (App Router, TypeScript). The back end is a **Rust** API built with **Axum**. Both run together with one Docker Compose command.

I am a self-taught developer looking for my first software role. My other projects (Uruk, Pangea) are private, so this repo shows how I structure and ship a full-stack app.

## Architecture

```
Browser ──> Next.js (port 3000) ──server-side fetch / /api rewrite──> Rust + Axum (port 8080)
```

- The Next.js server renders pages by calling the Rust API for profile, skills and projects.
- The browser only talks to Next.js. Requests to `/api/*` are proxied to the Rust service, so there are no CORS problems in production.
- The contact form posts to `POST /api/contact`. The API validates every field and returns all errors at once.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/profile` | Name, title, summary, strengths, learning |
| GET | `/api/skills` | Skills grouped by category |
| GET | `/api/projects` | All projects |
| GET | `/api/projects/:slug` | One project, or 404 |
| POST | `/api/contact` | Send a message (JSON: `name`, `email`, `subject?`, `message`) |

`POST /api/contact` responses:

- `202` message accepted
- `422` validation failed, with a `fields` array of `{ field, message }`
- `400` body is not valid JSON or is larger than 32 KB

Validation rules: name required (max 100), valid email, subject max 150, message 10 to 5000 characters. A hidden `website` field works as a honeypot against bots. Accepted messages are logged and, when `INBOX_FILE` is set, appended to that file as JSON Lines.

## Run with Docker

```bash
docker compose up --build
```

Open http://localhost:3000. The API is also on http://localhost:8080/api/health.

Messages sent through the form are stored in the `inbox` volume at `/data/inbox.jsonl`:

```bash
docker compose exec backend cat /data/inbox.jsonl
```

## Run locally without Docker

Requirements: Rust (stable) and Node.js 20 or newer.

```bash
# terminal 1: API on :8080
cd backend
cargo run

# terminal 2: web on :3000
cd frontend
npm install
npm run dev
```

## Configuration

Backend (environment variables):

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8080` | Port to listen on |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | Comma-separated CORS origins |
| `CONTACT_EMAIL` | set in `docker-compose.yml` | Email shown on the site |
| `INBOX_FILE` | unset | Where to append contact messages |
| `RUST_LOG` | `portfolio_api=info` | Log level |

Frontend:

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_URL` | `http://localhost:8080` | Where Next.js finds the Rust API. The `/api` rewrite reads it at build time, so pass it as a build arg in Docker. |

## Tests and checks

```bash
cd backend && cargo test          # unit tests for validation + API integration tests
cd frontend && npm run typecheck && npm run build
```

CI runs the same checks on every push (`.github/workflows/ci.yml`).

## Project layout

```
backend/    Rust API (Axum, Tokio, Serde)
  src/data.rs      portfolio content
  src/contact.rs   input validation
  src/lib.rs       routes and handlers
  tests/api.rs     endpoint tests
frontend/   Next.js app (App Router, TypeScript, plain CSS)
docker-compose.yml
```

## Editing the content

All text on the site comes from `backend/src/data.rs`. Change it there, rebuild the API, and the site updates.

## License

MIT
