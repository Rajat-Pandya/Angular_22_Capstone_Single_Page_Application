# TaskFlow — Angular 22 Capstone Single Page Application

A responsive, accessible, bilingual (**English / Spanish**) Task Manager SPA built with **Angular 22**, **Signals**, **Reactive & Template-Driven Forms**, **HttpClient**, and a zero-dependency **Mock REST API**.

---

## Key Features

- **Responsive SPA Layout**: Sticky navigation bar with mobile menu drawer, responsive stats grid, and card layout.
- **Routing (5 Routes)**:
  - `/tasks` — Task list view with live stats, quick-add form, and search/filter/sort bar
  - `/tasks/new` — Create task view (Reactive Form)
  - `/tasks/:id` — Task detail view with status toggle, metadata, tags, edit, and delete actions
  - `/tasks/:id/edit` — Edit task view (Reactive Form pre-populated from API)
  - `**` — 404 Not Found fallback page
- **Component Communication & Lifecycle Hooks**:
  - 8 standalone components (`App`, `NavbarComponent`, `TaskListComponent`, `TaskCardComponent`, `TaskFilterBarComponent`, `QuickAddTaskComponent`, `TaskDetailComponent`, `TaskFormComponent`, `ToastComponent`, `NotFoundComponent`)
  - Signal `input()` / `output()` bindings between parent and child components (`TaskListComponent` ↔ `TaskCardComponent`, `TaskFilterBarComponent`, `QuickAddTaskComponent`)
  - Lifecycle hooks: `OnInit` (`TaskListComponent`, `TaskDetailComponent`, `TaskFormComponent`), `OnChanges` (`TaskCardComponent` overdue check), `OnDestroy` (`TaskDetailComponent` route subscription cleanup)
- **Both Form Approaches with Validation**:
  - **Template-Driven Forms (`FormsModule`)**: `QuickAddTaskComponent` (`required`, `minlength`, `maxlength`) and `TaskFilterBarComponent` (`minlength` search validation)
  - **Reactive Forms (`ReactiveFormsModule`)**: `TaskFormComponent` with built-in validators and a custom `futureOrTodayDateValidator`
- **HTTP CRUD Service + Mock REST API**:
  - `TaskApiService` uses Angular `HttpClient` (`withFetch()`) for `GET`, `POST`, `PATCH`, and `DELETE` against `/api/tasks`, plus error handling and retry UI
  - Local Node.js mock REST API (`mock-api/server.mjs`) backed by `mock-api/db.seed.json` and proxied via `proxy.conf.json`
- **Shared State Management**:
  - `TaskStateService` manages `tasks`, `loading`, `error`, `filter`, `toast`, and `computed` `stats` / `filteredTasks` using Angular Signals
- **Accessibility (a11y)**:
  - Skip-to-main-content link, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`), `:focus-visible` outlines, `aria-live="polite"` regions, `aria-invalid`, and `aria-describedby` error associations
- **Internationalization (i18n)**:
  - Instant `EN` / `ES` locale switching via `TranslationService` and `TranslatePipe`, persisted in `localStorage` and synced to `<html lang="...">`

---

## Architecture Notes

```text
src/app/
├── components/
│   ├── navbar/            # Shared state progress pill, EN/ES switcher, responsive nav
│   ├── not-found/         # 404 route fallback
│   ├── quick-add-task/    # Template-driven quick-add form with validation
│   ├── task-card/         # Presentational card (input/output + OnChanges)
│   ├── task-detail/       # Detail route (OnInit/OnDestroy + API fetch)
│   ├── task-filter-bar/   # Template-driven search/filter/sort bar
│   ├── task-form/         # Reactive create/edit form + custom date validator
│   ├── task-list/         # Main dashboard route (OnInit + stats + grid)
│   └── toast/             # Accessible status/error toast banner
├── i18n/
│   └── translations.ts    # English (en) & Spanish (es) dictionaries
├── models/
│   └── task.model.ts      # TypeScript interfaces & DTOs
├── pipes/
│   └── translate.pipe.ts  # Signal-aware translation pipe
└── services/
    ├── task-api.service.ts    # HttpClient REST CRUD service
    ├── task-state.service.ts  # Signal-based shared state & computed stats
    └── translation.service.ts # Locale state & persistence
mock-api/
├── db.seed.json           # Seed data (6 sample tasks)
└── server.mjs             # Zero-dependency Node HTTP REST API on port 3001
```

---

## Prerequisites

- **Node.js**: `^22.22.3 || ^24.15.0 || >=26.0.0` (required by Angular CLI 22)
- **npm**: `>= 8.0.0`

---

## Setup & Run Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Seed mock data** (optional — `mock-api/db.json` is auto-created from `mock-api/db.seed.json` on first API start):
   ```bash
   npm run seed
   ```

3. **Start the Mock REST API** (Terminal 1, listens on `http://localhost:3001`):
   ```bash
   npm run api
   ```

4. **Start the Angular dev server** (Terminal 2, proxies `/api` to port `3001`):
   ```bash
   npm start
   ```
   Open [http://localhost:4200](http://localhost:4200) in your browser.

---

## Build & Test

- **Production build**:
  ```bash
  npm run build
  ```
- **Run unit tests (Vitest)**:
  ```bash
  npx ng test --watch=false
  ```

---

## Demo Walkthrough

1. Open `http://localhost:4200` to view the 6 seeded tasks and live statistics bar.
2. Submit the **Quick Add Task** form empty to see template-driven validation messages, then add a valid task.
3. Filter tasks by status, priority, or search query, and sort by due date or priority.
4. Click **Details** on any task to open `/tasks/:id`, toggle its completion status, or click **Edit Task** (`/tasks/:id/edit`) to test the Reactive Form and custom due-date validator.
5. Toggle **EN / ES** in the top navigation bar to switch the entire interface between English and Spanish.
6. Click **Reset Demo Data** at any time to restore the original 6 seeded tasks.

---

## Screenshots

### Task List & Quick Add (`/tasks`)
![Task List View](docs/demo/01-task-list.png)

### Form Validation (`/tasks/new`)
![Form Validation](docs/demo/02-form-validation.png)

### Task Detail View (`/tasks/:id`)
![Task Detail View](docs/demo/03-task-detail.png)

### Spanish Localization (`ES`)
![Spanish Localization](docs/demo/04-spanish-i18n.png)

