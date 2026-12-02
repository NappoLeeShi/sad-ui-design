# Architecture

## Overview

SAD Citizen Feedback (`citizen-feedback/`) is a single Next.js App Router prototype for receiving, routing, processing, supervising, and administering citizen reports. It has **no real backend**: authentication, persistence, workflow execution, notifications, and audit logging are implemented client-side with a mock store in browser `localStorage`.

- **Framework**: Next.js 16.4.6, App Router, React 19, TypeScript, Tailwind CSS 4.
- **Package manager/scripts**: `npm` scripts in `package.json` (`dev`, `build`, `start`, `lint`); `packageManager` is `bun@1.4.4`.
- **Language/UI**: Vietnamese product copy. All roles use a responsive desktop sidebar shell; citizen pages are content-width constrained within the shell for readability.

## Top-Level Structure

| Path | Role |
|---|---|
| `app/` | App Router routes, root layout, login, signed-in segment layout, not-found. |
| `components/` | UI and feature components grouped by domain (`admin`, `auth`, `citizen`, `layout`, `providers`, `reports`, `shared`, `staff`, `ui`). |
| `lib/` | Domain types, workflow rules, auth route policy, mock store/services, utilities. |
| `data/mock/` | Static JSON catalogs and legacy seed inputs. `user.json` is retained but unused; the seed profile is defined in `lib/mock/seed.ts`. |
| `scripts/` | Node/tsx verification scripts for workflow and admin logic. |
| `public/` | Static assets. |
| `proxy.ts` | Next.js request proxy for session/role route guarding. |
| `next.config.ts` | App config: root redirect to `/login`, Cache Components, partial prefetching, Turbopack CSS loader, agent feedback/upgrade flags. |

## Runtime Boundaries

### Server-rendered / request-time

- `app/layout.tsx` defines metadata, viewport, font, and global body.
- `app/(app)/layout.tsx` is `instant = false`; it reads the mock session cookie on the server, resolves the seed user, and wraps children in `SessionProvider` + `RoleShell`. Missing/invalid session redirects to `/login`.
- `app/login/page.tsx` is `instant = false`; it reads `searchParams.next` and passes active seed accounts to `LoginForm`.
- `proxy.ts` runs before matched routes. It checks the `sad_session` cookie and enforces role path access. The cookie is a **routing hint only**, not a security boundary.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Routes that depend on cookies, URL params, or client-hydrated data opt out with `export const instant = false`. The config also redirects `/` to `/login`.

### Client-side interactive

- `SessionProvider` receives the server session/user, holds the signed-in user for the client tree, and handles sign-out and user refresh. `app/(app)/layout.tsx` keys it with `session.userId`, so switching demo accounts or signing in as another role remounts the provider instead of retaining the previous user/shell state.
- `useAppStore()` subscribes to the mock store via `useSyncExternalStore`. Server snapshot is `null`; client snapshot hydrates from `localStorage` after mount to avoid hydration mismatch.
- Most screens under `components/` are client components because they read session/store, filter/paginate, or perform mutations.

## Core Domains

### Roles

Defined in `lib/types/report.ts`:

| Role | Home | Primary responsibility |
|---|---|---|
| `citizen` | `/home` | Submit reports, view own history/detail, respond to info requests, view notifications/account. |
| `intake` | `/intake` | Accept/reject submitted reports, assign accepted reports. |
| `processing` | `/processing` | Handle assigned reports: start, request info, resolve. |
| `supervisor` | `/supervisor` | Approve or return resolved reports; monitor queues. |
| `admin` | `/admin` | Manage users/units/settings/categories/audit; read-only report workspace. |

### Report Model

Defined in `lib/types/report.ts` and `lib/types/domain.ts`.

- Categories: `individual`, `infrastructure`.
- Statuses: `submitted`, `accepted`, `assigned`, `processing`, `info_requested`, `resolved`, `completed`, `rejected`.
- Priorities: `low`, `normal`, `high`, `urgent`.
- Workflow actions: `accept`, `reject`, `assign`, `start`, `request_info`, `provide_info`, `resolve`, `approve`, `return`.
- A `ReportRecord` contains reporter snapshot, details, optional location/evidence, assignment, due date, info request, resolution, rejection reason, and timeline events.

### State and Persistence

`lib/mock/store.ts` is the single mutation/read hub for mock data.

- Storage key: `sad:mock-store:v2` (`lib/mock/storage.ts`).
- Session key/cookie: `sad:session:v1`, `sad_session`.
- Store shape: `AppStore` with `users`, `units`, `reports`, `notifications`, `auditLogs`, `settings`.
- Mutations clone store, validate, update domain entities, append audit/notifications/timeline as needed, write storage, and dispatch `sad:store-changed`.
- Storage failures return `ActionResult.persisted === false`; UI can warn that data was not durably persisted.

## Key Modules

| Module | Responsibility |
|---|---|
| `proxy.ts` | Request-time auth redirect and role-prefix enforcement. |
| `lib/auth/routes.ts` | Role home, path access policy, safe `next` path handling. |
| `lib/auth/server.ts` | Server-side cookie session read and seed-user resolution. |
| `lib/mock/auth-service.ts` | Mock sign-in/sign-out/current user against store. |
| `lib/mock/session-cookie.ts` | Encode/decode/mirror mock session cookie. |
| `lib/mock/store.ts` | Store CRUD, report creation, workflow transitions, notifications, admin actions, selectors. |
| `lib/mock/seed.ts` | Deterministic-ish demo seed: users, units, reports, notifications, audit, settings. |
| `lib/workflow.ts` | Workflow action metadata, permission checks, priority/SLA/overdue helpers. |
| `lib/report-status.ts` | Status/priority/role labels, tones, ordering, SLA days. |
| `lib/report-catalog.ts` | Report category metadata and paths. |
| `components/layout/*Shell.tsx` | App chrome/navigation. `RoleShell` renders `StaffShell` for all roles; citizen uses the same desktop sidebar layout with citizen nav items. `CitizenShell.tsx` is a legacy mobile shell retained in the tree but no longer mounted. |
| `components/staff/ReportWorkspace.tsx` | Shared staff/admin report detail workspace. Processing users may open only reports assigned to them. |
| `components/reports/*` | Citizen/staff report detail sections and report forms. |

## Detailed Docs

- [Routing](./ROUTING.md) - route map, layouts, guards, and role navigation.
- [Mock Data](./MOCK-DATA.md) - seed data, storage keys, store shape, and mutation model.
- [Data Flow](./DATA-FLOW.md) - report lifecycle, workflow transitions, notifications, and audit trail.

## Verification

The repo includes logic verification scripts:

```bash
npx --yes tsx@4 scripts/verify-flow.ts
npx --yes tsx@4 scripts/verify-admin.ts
```

Project checks from `README.md`/`package.json`:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Constraints / Intentional Prototype Limits

- No backend, database, real API, real auth, or server-side authorization.
- Mock credentials are in seed data; cookie/localStorage session is not secure.
- Evidence images are client data URLs and constrained by browser storage.
- No true multi-user realtime; only same-browser storage event synchronization.
- The request-time guard resolves the cookie against seed users, not the browser-mutated store. Runtime admin changes such as deactivating a user do not invalidate an already-issued cookie; the client store becomes the effective source after mount.
- Admin can reach `/workspace/[id]` read-only, but there is no dedicated admin report queue; staff report lists live under intake, processing, and supervisor routes.
- `IMPLEMENTATION_REPORT.md` contains implementation evidence and known limitations; this `architecture/` set is the stable code-oriented reference.
