<div align="center">

<img src="docs/1-hero.png" alt="Ahmed Salama portfolio: hero with a 3D character at a sticker-covered laptop" width="860"/>

# Ahmed Salama | Full-Stack Portfolio

**A self-taught developer's portfolio, built as a real full-stack app.**
Next.js on the front, Rust on the back, one command to run both.

[![Live site](https://img.shields.io/badge/live%20site-open-6ee7b7?style=for-the-badge&logo=vercel&logoColor=black)](https://ahmed-portfolio-eta-pied.vercel.app)
[![API](https://img.shields.io/badge/API-health-60a5fa?style=for-the-badge&logo=rust&logoColor=black)](https://ahmed-portfolio-api-tyvj.onrender.com/api/health)

[![CI](https://img.shields.io/github/actions/workflow/status/ahmedSalama101/ahmed-portfolio/ci.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=CI)](https://github.com/ahmedSalama101/ahmed-portfolio/actions)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-3D-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-animations-FF0088?style=flat-square)
![Rust](https://img.shields.io/badge/Rust-stable-DEA584?style=flat-square&logo=rust&logoColor=black)
![Axum](https://img.shields.io/badge/Axum-0.7-8A2BE2?style=flat-square)
![Docker](https://img.shields.io/badge/Docker-compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

[**Live site**](https://ahmed-portfolio-eta-pied.vercel.app) &nbsp;|&nbsp; [**Quick start**](#-quick-start) &nbsp;|&nbsp; [**API**](#-api-reference) &nbsp;|&nbsp; [**Architecture**](#-architecture) &nbsp;|&nbsp; [**Contact**](#-contact)

</div>

---

## Table of contents

- [About](#-about)
- [Screenshots](#-screenshots)
- [Tech stack](#-tech-stack)
- [Architecture](#-architecture)
- [Quick start](#-quick-start)
- [API reference](#-api-reference)
- [Configuration](#-configuration)
- [Testing and CI](#-testing-and-ci)
- [Project structure](#-project-structure)
- [Design decisions](#-design-decisions)
- [Roadmap](#-roadmap)
- [Contact](#-contact)

## 👋 About

I am **Ahmed Salama**, a self-taught full-stack developer from Alexandria, Egypt. I taught myself to code while working full time in a professional kitchen, and I am now looking for my first software role.

This repository is the portfolio I use to show how I build and ship an app end to end: a typed React front end, a fast Rust API, input validation, tests, CI, and containers.

> [!NOTE]
> My other projects, **Uruk** (Next.js, React, TypeScript) and **Pangea** (Python, Django), are private. I am happy to walk through them live in an interview.

| | |
| --- | --- |
| 🎓 **Learning** | Harvard CS50 and MIT web.lab, completed on my own |
| 💪 **Strengths** | Fast learner, curious, calm under pressure, enjoys solving problems |
| 📍 **Location** | Alexandria, Egypt (open to Cairo) |
| 🎯 **Looking for** | A junior or internship role in full-stack, frontend or backend |

## 📸 Screenshots

<table>
  <tr>
    <td width="68%" align="center">
      <b>Desktop</b><br/><br/>
      <img src="docs/2-full-page.png" alt="Full page on desktop, mint and navy design"/>
    </td>
    <td width="32%" align="center" valign="top">
      <b>Mobile</b><br/><br/>
      <img src="docs/3-mobile.png" alt="Mobile layout"/>
    </td>
  </tr>
</table>

## 🧰 Tech stack

<div align="center">

[![Tech](https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,threejs,rust,docker,github,githubactions,git&theme=dark)](https://skillicons.dev)

</div>

| Layer | Technology | Why |
| --- | --- | --- |
| Front end | **Next.js 16** (App Router), **React 19**, **TypeScript** | Server components fetch data on the server, strict types end to end |
| Styling | **Tailwind CSS 4** | Utility classes, a small mint, navy and cobalt palette, fully responsive |
| 3D and motion | **three.js**, **Motion** | A 3D hero character with a sticker laptop, plus intro and click animations. It pauses off screen and respects reduced motion |
| Back end | **Rust**, **Axum 0.7**, **Tokio**, **Serde** | Fast, memory safe, small container |
| Testing | `cargo test`, `tower::ServiceExt::oneshot` | API tests run in process, no network needed |
| Delivery | **Docker Compose**, **GitHub Actions** | One command to run, every push is checked |

## 🏗 Architecture

```mermaid
flowchart LR
    U([Browser]) -->|HTTPS| N["Next.js<br/>App Router + TypeScript"]
    N -->|"server-side fetch<br/>profile, skills, projects"| R
    N -->|"/api/* rewrite<br/>contact form"| R
    R["Rust + Axum API"] --> D[("Static content<br/>data.rs")]
    R --> I[("Inbox<br/>JSON Lines file")]
    classDef web fill:#0b1020,stroke:#6ee7b7,color:#e8ecff;
    classDef api fill:#0b1020,stroke:#60a5fa,color:#e8ecff;
    class N web;
    class R api;
```

<details>
<summary><b>How a contact message travels</b> (sequence diagram)</summary>

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant W as Next.js
    participant A as Rust API
    V->>W: Fill in the form and press Send
    W->>A: POST /api/contact (JSON)
    alt Honeypot field filled (bot)
        A-->>W: 202 Accepted (nothing stored)
    else Input invalid
        A-->>W: 422 with every field error
        W-->>V: Errors shown under each field
    else Input valid
        A->>A: Log and append to the inbox file
        A-->>W: 202 Accepted
        W-->>V: "Thanks, your message was sent."
    end
```

</details>

**Key points**

- The browser only talks to Next.js. Requests to `/api/*` are proxied to the Rust service, so there are no CORS problems.
- Pages are rendered on the server from live API data. Change the content in one place and the site follows.
- If the API is down, the site shows a clear message instead of crashing.

## 🚀 Quick start

### Option A: Docker (recommended)

```bash
git clone https://github.com/ahmedSalama101/ahmed-portfolio.git
cd ahmed-portfolio
docker compose up --build
```

Then open:

| What | URL |
| --- | --- |
| Website | http://localhost:3000 |
| API health | http://localhost:8080/api/health |

Read the messages sent through the form:

```bash
docker compose exec backend cat /data/inbox.jsonl
```

### Option B: Run locally

Requirements: **Rust** (stable) and **Node.js 20+**.

```bash
# terminal 1: API on :8080
cd backend
cargo run

# terminal 2: website on :3000
cd frontend
npm install
npm run dev
```

## 🔌 API reference

Base URL: `http://localhost:8080` (live: [`https://ahmed-portfolio-api-tyvj.onrender.com`](https://ahmed-portfolio-api-tyvj.onrender.com/api/health))

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/profile` | Name, title, summary, strengths, learning |
| `GET` | `/api/skills` | Skills grouped by category |
| `GET` | `/api/projects` | All projects |
| `GET` | `/api/projects/:slug` | One project, or `404` |
| `POST` | `/api/contact` | Send a message |

<details>
<summary><b>Try it with curl</b></summary>

```bash
curl http://localhost:8080/api/projects

curl -X POST http://localhost:8080/api/contact \
  -H 'content-type: application/json' \
  -d '{"name":"Sara","email":"sara@example.com","subject":"Role","message":"We would like to talk."}'
```

Response:

```json
{ "status": "received", "message": "Thanks, your message was sent." }
```

</details>

<details>
<summary><b>Contact endpoint: validation and status codes</b></summary>

| Field | Rule |
| --- | --- |
| `name` | Required, at most 100 characters |
| `email` | Valid address, at most 254 characters |
| `subject` | Optional, at most 150 characters |
| `message` | 10 to 5000 characters |
| `website` | Honeypot. Must stay empty. Bots that fill it get a fake success |

| Status | Meaning |
| --- | --- |
| `202` | Message accepted |
| `422` | Validation failed. Body has a `fields` array of `{ field, message }`, with every error at once |
| `400` | Body is not valid JSON, or is larger than 32 KB |

Example `422` body:

```json
{
  "error": "validation_failed",
  "fields": [
    { "field": "name", "message": "Name is required." },
    { "field": "email", "message": "Enter a valid email address." }
  ]
}
```

</details>

## ⚙️ Configuration

<details>
<summary><b>Back end environment variables</b></summary>

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8080` | Port to listen on |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | Comma-separated CORS origins |
| `CONTACT_EMAIL` | set in `docker-compose.yml` | Email shown on the site |
| `INBOX_FILE` | unset | Append contact messages to this file (JSON Lines) |
| `LOG_MESSAGES` | `false` | Also write each message to the log. Useful on hosts without a disk |
| `RUST_LOG` | `portfolio_api=info` | Log level |

</details>

<details>
<summary><b>Front end environment variables</b></summary>

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_URL` | `http://localhost:8080` | Where Next.js finds the Rust API. The `/api` rewrite reads it at build time, so pass it as a build arg in Docker |
| `NEXT_PUBLIC_API_BASE` | empty | Only for static hosting: send the form straight to this API origin |
| `NEXT_PUBLIC_STATIC_MODE` | unset | With `STATIC_EXPORT=true`, shows a mailto fallback instead of the form |
| `STATIC_EXPORT` | unset | Build a static export instead of a server build |

</details>

## ✅ Testing and CI

```bash
cd backend  && cargo test                       # 9 tests: validation + API
cd frontend && npm run typecheck && npm run build
```

- 4 unit tests cover the validation rules.
- 5 integration tests call the real router in process: health, projects, 404, valid contact, invalid contact, bad JSON.
- [GitHub Actions](.github/workflows/ci.yml) runs the same checks on every push and pull request.

## 🗂 Project structure

<details>
<summary><b>Show the file tree</b></summary>

```text
ahmed-portfolio/
├── backend/                  Rust API
│   ├── src/
│   │   ├── main.rs           startup, env config
│   │   ├── lib.rs            routes and handlers
│   │   ├── contact.rs        input validation + unit tests
│   │   └── data.rs           portfolio content
│   ├── tests/api.rs          endpoint tests
│   └── Dockerfile
├── frontend/                 Next.js app (App Router)
│   ├── app/                  layout, page, global CSS
│   ├── components/           ContactForm, 3D hero scene (three.js), Motion helpers
│   ├── lib/api.ts            typed API client
│   └── Dockerfile
├── docs/                     screenshots used in this README
├── .github/workflows/ci.yml  CI
└── docker-compose.yml        run both services
```

</details>

## 🧠 Design decisions

| Decision | Reason |
| --- | --- |
| Content lives in the API, not in the React code | One source of truth. The same data can feed a CV page or another client later |
| Validation returns **all** errors at once | The form can show every problem in one go |
| Honeypot field instead of a captcha | No third-party scripts, no friction for real people |
| Request body limit of 32 KB | Cheap protection against oversized payloads |
| Non-root user in the Docker image | Safer default |
| The 3D hero is loaded on demand and stops rendering off screen | Keeps first load and phones fast, and honors `prefers-reduced-motion` |
| Next.js proxies `/api/*` | The browser sees one origin, so no CORS setup is needed in production |

## 🗺 Roadmap

- [x] Rust API with tests
- [x] Next.js front end, responsive
- [x] Docker Compose and CI
- [x] Live deployment
- [x] Redesign with Tailwind, three.js and Motion
- [ ] Send contact messages by email
- [ ] Add an English and Arabic language switch
- [ ] Add case studies for my private projects

## 📬 Contact

I am open to junior and internship roles. The fastest way to reach me:

[![Email](https://img.shields.io/badge/Email-ahmedbondok0%40gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:ahmedbondok0@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-ahmedSalama101-181717?style=for-the-badge&logo=github)](https://github.com/ahmedSalama101)

Or use the form on the [live site](https://ahmed-portfolio-eta-pied.vercel.app).

---

<div align="center">

Built with Next.js and Rust by **Ahmed Salama**. Released under the [MIT license](LICENSE).

</div>
