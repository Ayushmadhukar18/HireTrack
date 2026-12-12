# HireTrack: job application tracker

HireTrack is a full-stack MERN app for organising a job search. You log every role you apply for, move it through your pipeline on a drag-and-drop board, get reminded when it's time to follow up, and see from your own numbers what is working.

![Dashboard](docs/screenshots/02-dashboard.png)

## The problem

Job seekers often have 20 to 100 applications open at the same time, spread across LinkedIn, company career pages, referrals and email threads. Most of them track this in a spreadsheet, or don't track it at all. That causes three real problems:

1. **Lost follow-ups.** Nobody reminds you to message the recruiter a week after applying, so good leads go cold.
2. **No overview.** It's hard to see how many applications are waiting, which ones are in interviews and what needs attention today.
3. **No feedback loop.** You can't tell whether referrals beat cold applications, or how long companies take to reply.

HireTrack solves each one: a **kanban pipeline** for the overview, **follow-up reminders** for the next action, and an **analytics dashboard** (response rate, conversion funnel, best channels) for the feedback loop.

## Features

| Area | What you can do |
| --- | --- |
| **Accounts** | Register and log in with JWT authentication. Passwords are hashed with bcrypt, auth routes are rate limited, and every user sees only their own data. |
| **Kanban board** | Drag cards between Wishlist → Applied → Interview → Offer → Rejected, and reorder them inside a column. Updates are optimistic and roll back if the API fails. Works with the keyboard too (Space to pick up, arrow keys to move). |
| **Applications CRUD** | Create, view, edit and delete applications with company, role, location, work type, salary range and currency, source, job URL, contact, tags, notes and dates. |
| **Status timeline** | Every stage change is recorded automatically, so each application has an activity history. |
| **Search & filters** | Live search across company, role, location and tags, plus filters for stage, priority and work type, sorting, and server-side pagination. |
| **Follow-up reminders** | Set a follow-up date and note. Overdue and upcoming reminders appear on the Reminders page, on the dashboard and as a badge in the sidebar. Tick them off in one click. |
| **Analytics dashboard** | KPIs (total, response rate, interview rate, average days to a reply), applications per week for the last 12 weeks, pipeline breakdown, conversion funnel, best channels by response rate, and recent activity. All of it comes from **one MongoDB aggregation pipeline** using `$facet`. |
| **Weekly goal** | Set a weekly application target and track your progress in the sidebar. |
| **CSV export** | Download all applications as a spreadsheet-safe CSV (formula injection is neutralised). |
| **Command palette** | Press `⌘K` / `Ctrl+K` to search applications, jump to pages, add an application or switch theme. Press `N` anywhere to add an application. |
| **Polish** | Light and dark mode, responsive layout down to phone size, skeleton loaders, empty states, toasts, animated transitions and accessible dialogs (focus handling, Escape to close, ARIA labels). |
| **Validation & errors** | The same rules (for example, "date applied can't be in the future") are enforced on the client (Zod + React Hook Form) and the server (Zod + Mongoose). Server field errors are shown next to the matching form field. Every API error has the same JSON shape. |

## Screenshots

| | |
| --- | --- |
| ![Login](docs/screenshots/01-login.png) **Login** with a one-click demo account | ![Board](docs/screenshots/03-board.png) **Kanban board** |
| ![Dragging](docs/screenshots/04-board-dragging.png) **Drag and drop** between stages | ![Detail drawer](docs/screenshots/05-detail-drawer.png) **Detail drawer** with status timeline |
| ![Applications list](docs/screenshots/06-applications.png) **List view** with search, filters and pagination | ![Form](docs/screenshots/07-new-application.png) **Create / edit form** |
| ![Validation](docs/screenshots/08-validation.png) **Inline validation** | ![Reminders](docs/screenshots/09-reminders.png) **Follow-up reminders** |
| ![Command palette](docs/screenshots/10-command-palette.png) **Command palette** (`⌘K`) | ![Dark dashboard](docs/screenshots/11-dashboard-dark.png) **Dark mode** |
| ![Dark board](docs/screenshots/12-board-dark.png) **Dark board** | ![Mobile](docs/screenshots/13-mobile-dashboard.png) **Mobile layout** |

## Tech stack

**Backend:** Node.js 20+, Express 5, MongoDB with Mongoose 9, Zod 4 (request validation), JSON Web Tokens, bcryptjs, Helmet, CORS, express-rate-limit, Morgan.

**Frontend:** React 19, Vite, React Router, TanStack Query (server state and caching), React Hook Form + Zod, Tailwind CSS 4, dnd-kit (drag and drop), Recharts, Motion (animations), Sonner (toasts), Lucide icons, date-fns.

**Testing & tooling:** Vitest, Supertest, mongodb-memory-server, React Testing Library, user-event, ESLint, Prettier, GitHub Actions CI, Docker Compose (local MongoDB).

## Architecture

```mermaid
flowchart LR
  subgraph Client["React client (Vite)"]
    UI[Pages & components] --> RQ[TanStack Query hooks]
    RQ --> AX[Axios client<br/>adds JWT, normalises errors]
  end
  AX -- "REST /api (JSON)" --> MW
  subgraph Server["Express API"]
    MW[helmet · cors · json · rate limit] --> R[Routes]
    R --> V[validate · Zod]
    V --> A[requireAuth · JWT]
    A --> C[Controllers]
    C --> S[Services<br/>stats aggregation]
    C --> M[Mongoose models]
    S --> M
    C -. errors .-> EH[Central error handler]
  end
  M --> DB[(MongoDB)]
```

**Request lifecycle:** a request goes through security middleware, then the route's `validate()` middleware parses and coerces the input with a Zod schema (into `req.valid`), then `requireAuth` checks the JWT and loads the user, and finally the controller runs. Controllers never read raw input. Anything thrown, whether an `ApiError`, a Mongoose validation or cast error, a duplicate key or malformed JSON, is turned into a consistent response by one error handler:

```json
{ "error": { "message": "Validation failed", "details": [{ "field": "company", "message": "Company is required" }] } }
```

### Project structure

```
hiretrack/
├── server/                     Express + MongoDB API
│   ├── src/
│   │   ├── app.js              Express app factory (imported by tests)
│   │   ├── server.js           Connects to MongoDB, starts HTTP, graceful shutdown
│   │   ├── config/             Environment parsing, DB connection
│   │   ├── constants.js        Stages, priorities, sources (single source of truth)
│   │   ├── models/             User, Application (with status-history hook)
│   │   ├── validators/         Zod schemas for every request
│   │   ├── middleware/         validate, requireAuth, notFound, errorHandler
│   │   ├── controllers/        auth, applications, stats
│   │   ├── services/           stats.service.js ($facet aggregation)
│   │   ├── routes/             Route definitions
│   │   └── utils/              ApiError, CSV builder
│   ├── scripts/seed.js         Demo account with realistic data
│   └── tests/                  API integration tests (in-memory MongoDB)
├── client/                     React frontend
│   └── src/
│       ├── api/                Axios instance + typed endpoint functions
│       ├── context/            Auth, Theme, UI (dialogs) providers
│       ├── hooks/              React Query hooks, optimistic move, hotkeys
│       ├── components/
│       │   ├── ui/             Design-system primitives (Button, Field, Modal…)
│       │   ├── layout/         App shell, sidebar, command palette
│       │   ├── board/          Kanban board, column, card
│       │   ├── applications/   Form modal, detail drawer, filters, reminders
│       │   └── dashboard/      Stat cards, charts, funnel, tables
│       ├── pages/              Route-level pages (code-split)
│       ├── routes/             Protected / guest route guards
│       └── lib/                Constants, formatting helpers
├── docs/                       Screenshots and testing notes
├── docker-compose.yml          Local MongoDB
└── .github/workflows/ci.yml    Lint, test and build on every push
```

### Data model

**User:** `name`, `email` (unique, lowercase), `password` (bcrypt hash, never returned), `weeklyGoal`.

**Application:** `user` (owner, indexed), `company`, `position`, `location`, `workType`, `employmentType`, `status`, `priority`, `source`, `salaryMin`, `salaryMax`, `currency`, `jobUrl`, `appliedAt`, `followUpAt`, `followUpNote`, `contactName`, `contactEmail`, `notes`, `tags[]`, `order` (position in its board column) and `history[]` (`{ status, at }`, appended automatically by a pre-save hook whenever the status changes). Compound indexes on `{ user, status, order }` and `{ user, followUpAt }` serve the board and reminder queries.

### API reference

All routes are under `/api`. Everything except `health`, `register` and `login` needs `Authorization: Bearer <token>`.

| Method | Route | Description |
| --- | --- | --- |
| GET | `/health` | API and database status |
| POST | `/auth/register` | Create an account → `{ token, user }` |
| POST | `/auth/login` | Log in → `{ token, user }` |
| GET | `/auth/me` | Current user |
| PATCH | `/auth/me` | Update `name` / `weeklyGoal` |
| GET | `/applications` | List with `q`, `status`, `priority`, `workType`, `source` (comma-separated), `sort`, `page`, `limit` |
| POST | `/applications` | Create |
| GET | `/applications/board` | All applications grouped by stage, in board order |
| GET | `/applications/reminders?days=14` | `{ overdue, upcoming }` follow-ups |
| GET | `/applications/export` | CSV download |
| GET | `/applications/:id` | One application |
| PATCH | `/applications/:id` | Partial update |
| PATCH | `/applications/:id/move` | `{ status, index }`: drag and drop; the server renumbers the column |
| DELETE | `/applications/:id` | Delete (204) |
| GET | `/stats` | Dashboard metrics (one `$facet` aggregation) |

Status codes: `200/201/204` success, `400` validation or malformed input, `401` missing or invalid token, `404` not found (including another user's application, so IDs can't be probed), `409` duplicate email, `413` body too large, `429` too many auth attempts, `500` unexpected (the message is generic and the stack trace is hidden in production).

## Getting started

### Prerequisites

- **Node.js 20 or newer** (`node -v`)
- **MongoDB**: one of these:
  - Docker: `npm run db:up` starts MongoDB 7 from `docker-compose.yml`
  - A local MongoDB install on `mongodb://127.0.0.1:27017`
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (paste its connection string into `MONGO_URI`)

### Installation

```bash
git clone https://github.com/<your-username>/hiretrack.git
cd hiretrack
npm run install:all                     # installs root, server and client dependencies
cp server/.env.example server/.env      # then edit values if needed
```

`server/.env`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/hiretrack` | MongoDB connection string |
| `JWT_SECRET` | none | **Required in production.** A long random string |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `PORT` | `5000` | API port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |

The client needs no configuration in development, because Vite proxies `/api` to `localhost:5000`. For a production build, set `VITE_API_URL` (see `client/.env.example`).

### Running the app

```bash
npm run db:up      # skip if you use a local MongoDB or Atlas
npm run seed       # optional: creates demo@hiretrack.dev / Demo1234 with 26 sample applications
npm run dev        # starts the API (http://localhost:5000) and the web app (http://localhost:5173)
```

Open **http://localhost:5173** and click **Explore with the demo account**, or create your own account.

Other scripts:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the API and UI test suites |
| `npm run lint` | ESLint for server and client |
| `npm run build` | Production build of the client into `client/dist` |
| `npm run dev --prefix server` | API only (nodemon) |
| `npm run dev --prefix client` | Web app only |

## Testing

```bash
npm test                     # everything
npm test --prefix server     # API integration tests
npm test --prefix client     # UI and unit tests
```

- **API tests** (Vitest + Supertest) run against a real, throwaway in-memory MongoDB (`mongodb-memory-server`), so the database operations themselves are tested, not mocked. They cover registration and login (including email enumeration protection), validation errors per field, malformed JSON, CRUD, **data isolation between users**, search with regex characters, filters and pagination, drag-and-drop ordering, reminders, CSV formula injection, the aggregation numbers on the dashboard, 404s and security headers.
- **Client tests** (Vitest + React Testing Library) cover the login flow (client validation, a successful login storing the token, a server error being shown), the optimistic board-move logic, form schema conversion and the formatting helpers.
- **CI:** `.github/workflows/ci.yml` lints, tests and builds both packages on every push and pull request.

The first API test run downloads a MongoDB binary (about 100 MB) for `mongodb-memory-server`. That only happens once.

See [docs/TESTING.md](docs/TESTING.md) for the manual test checklist and the bugs found and fixed during development.

## Known limitations

- **Token storage.** The JWT is kept in `localStorage` for simplicity. An httpOnly cookie with CSRF protection would be safer against XSS. There's also no refresh-token flow, so users log in again after `JWT_EXPIRES_IN`.
- **Search** uses case-insensitive regex on a few fields. That's fine for hundreds of applications per user, but a MongoDB Atlas Search or text index would scale better.
- **Board size.** The board loads up to 1,000 applications per user in one request, with no virtualisation.
- **Reminders are in-app only.** There are no email or push notifications yet; that would need a scheduler (for example a cron job with a mail provider).
- **Time zones.** Weekly charts group by UTC weeks, so a user far from UTC may see an application near midnight on Sunday counted in the neighbouring week.
- **No password reset or email verification**, and a single role (no sharing or teams).
- **Page auto-scroll while dragging** is turned off on purpose (only the board scrolls sideways) to stop the page layout from shifting. On very long columns, scroll with the mouse wheel while dragging.

## AI development experience: Code0

I used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) during development to understand the code, refactor it, add validation, debug and write tests. In every case I reviewed what Code0 produced and checked it myself before keeping it: against the data in MongoDB, by running the test suite, or by testing the behaviour in the browser and through the API. The step-by-step plan I followed is in [docs/CODE0_GUIDE.md](docs/CODE0_GUIDE.md).

### 1. Understanding the dashboard aggregation (application understanding)
**File:** `server/src/services/stats.service.js`
- **How Code0 helped:** It explained the MongoDB aggregation stages (`$addFields` and `$facet`) and how each dashboard statistic is calculated from an application's status history.
- **What I verified:** I compared the dashboard metrics with the application history stored in MongoDB and reviewed the existing test cases for the stats endpoint.
- **Outcome:** I now understand how the backend processes the data and how the dashboard numbers are produced.

### 2. Refactoring the kanban drag-and-drop logic (component development and refactoring)
**Files:** `client/src/components/board/KanbanBoard.jsx`, `client/src/hooks/useApplications.js`
- **How Code0 helped:** It moved the drag-over logic into a reusable `moveAcrossColumns()` helper and generated unit tests for it.
- **What I verified:** I checked that the helper doesn't mutate the existing state, and I tested moving cards between columns.
- **Outcome:** The board logic is more modular, reusable and testable.

### 3. Validating the application date (API and validation)
**Files:** `server/src/validators/application.schema.js`, `client/src/components/applications/applicationSchema.js`
- **How Code0 helped:** It added Zod validation on both the frontend and the backend so an application date can't be set in the future.
- **What I verified:** I sent future dates to the API and checked the validation error responses.
- **Outcome:** The data is more consistent, and invalid application dates are rejected.

### 4. Debugging application reordering (debugging)
**File:** `server/src/controllers/application.controller.js`
- **How Code0 helped:** It found that Mongoose's `bulkWrite()` was updating `updatedAt` on cards that had only been renumbered during a reorder.
- **What I verified:** I reproduced the issue, examined the failing test and confirmed the fix (`bulkWrite(updates, { timestamps: false })`).
- **Outcome:** Reordering no longer changes the timestamps of other cards, and they no longer appear wrongly in the dashboard's "Recently updated" list.

### 5. Generating API tests (testing)
**Files:** `server/tests/auth.test.js`, `server/src/validators/auth.schema.js`
- **How Code0 helped:** It generated more tests for the profile update endpoint (`PATCH /api/auth/me`), covering invalid weekly goals, empty requests, name trimming, fields that can't be changed, and authentication.
- **What I verified:** I reviewed the test assertions, checked how the validation behaves and ran the test suite.
- **Outcome:** The profile update endpoint has better test coverage and is more reliable.

## License

MIT
