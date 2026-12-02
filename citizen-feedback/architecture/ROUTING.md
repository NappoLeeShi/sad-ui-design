# Routing

## Route Groups and Guards

Routing uses Next.js App Router under `app/`.

### Global

| Route/File | Purpose | Notes |
|---|---|---|
| `app/layout.tsx` | Root HTML/body, font, metadata, viewport. | Wraps all pages in `bg-surface-variant`. |
| `app/not-found.tsx` | App not-found page. | Unknown paths are allowed through proxy so Next can render not-found. |
| `app/login/page.tsx` | Shared login page for all roles. | `instant = false`; reads `searchParams.next`; redirects signed-in users client-side via `LoginForm`. |
| `proxy.ts` | Request guard. | Redirects unauthenticated users to `/login?next=...`; redirects signed-in users away from `/login`; redirects role-mismatched paths to role home. |

### Signed-in Segment

`app/(app)/layout.tsx` wraps all signed-in routes:

1. Reads mock session cookie with `getServerSession()`.
2. Resolves user from seed with `resolveServerUser()`.
3. Redirects to `/login` if missing.
4. Renders `SessionProvider` + `RoleShell`.

`RoleShell` renders `StaffShell` for all signed-in roles. `StaffShell` selects nav items by role, including citizen desktop navigation.

## Route Map

### Citizen

| Path | File | Purpose |
|---|---|---|
| `/home` | `app/(app)/home/page.tsx` | Citizen dashboard/home. |
| `/feedback` | `app/(app)/feedback/page.tsx` | Category selection for new report. |
| `/reports` | `app/(app)/reports/page.tsx` | Aggregate report history. |
| `/reports/[category]` | `app/(app)/reports/[category]/page.tsx` | Category landing. Static params from `REPORT_CATEGORIES`. |
| `/reports/[category]/new` | `app/(app)/reports/[category]/new/page.tsx` | New report form by category. `instant = false`. |
| `/reports/[category]/history` | `app/(app)/reports/[category]/history/page.tsx` | Category history list. `instant = false`. |
| `/reports/[category]/history/[id]` | `app/(app)/reports/[category]/history/[id]/page.tsx` | Citizen report detail; uses `Suspense` while resolving params. |
| `/lookup` | `app/(app)/lookup/page.tsx` | Lookup by report code within own account. |

### Staff

| Path | Role | File | Purpose |
|---|---|---|---|
| `/intake` | intake | `app/(app)/intake/page.tsx` | Intake dashboard. |
| `/intake/reports` | intake | `app/(app)/intake/reports/page.tsx` | Intake queue. |
| `/processing` | processing | `app/(app)/processing/page.tsx` | Processing dashboard. |
| `/processing/reports` | processing | `app/(app)/processing/reports/page.tsx` | Assigned reports queue. |
| `/supervisor` | supervisor | `app/(app)/supervisor/page.tsx` | Supervisor dashboard. |
| `/supervisor/reports` | supervisor | `app/(app)/supervisor/reports/page.tsx` | All reports / approval queue view. |

### Admin

| Path | File | Purpose |
|---|---|---|
| `/admin` | `app/(app)/admin/page.tsx` | Admin dashboard. |
| `/admin/users` | `app/(app)/admin/users/page.tsx` | User activation and unit reassignment. |
| `/admin/units` | `app/(app)/admin/units/page.tsx` | Unit create/activate/deactivate. |
| `/admin/config` | `app/(app)/admin/config/page.tsx` | Category toggles, settings, reset demo data. |
| `/admin/audit` | `app/(app)/admin/audit/page.tsx` | Audit log table/filtering. |

### Shared Signed-in

| Path | Access | File | Purpose |
|---|---|---|---|
| `/account` | all signed-in roles | `app/(app)/account/page.tsx` | Account/profile and demo account switching. |
| `/notifications` | all signed-in roles | `app/(app)/notifications/page.tsx` | Role-scoped notifications. |
| `/workspace/[id]` | staff/admin, not citizen | `app/(app)/workspace/[id]/page.tsx` | Shared report workspace. `instant = false`. |

## Access Control

Access control is layered; UI hiding is not sufficient.

1. **Proxy (`proxy.ts`)**: path-prefix gate using cookie session.
2. **Server layout (`app/(app)/layout.tsx`)**: requires resolvable server session.
3. **Route policy (`lib/auth/routes.ts`)**: canonical role/path rules and safe `next` redirect.
4. **Domain/workflow checks**:
   - `reportsForUser()` / `canViewReport()` scope visible reports.
   - `getAvailableActions()` / `transitionReport()` enforce action permissions.
   - Admin mutations check active admin actor.

### Path Policy Summary

Defined by `ROLE_PREFIXES`, `SHARED_PREFIXES`, `STAFF_PREFIXES` in `lib/auth/routes.ts`:

- Citizen prefixes: `/home`, `/feedback`, `/lookup`, `/reports`.
- Intake: `/intake`.
- Processing: `/processing`.
- Supervisor: `/supervisor`.
- Admin: `/admin`.
- Shared: `/account`, `/notifications` for all signed-in roles.
- Staff shared: `/workspace` for all roles except citizen.
- `/login` and `/` are allowed through policy; proxy handles redirects.

### `next` Redirect Safety

`safeNextPath(role, next)` accepts only internal paths:
- must start with `/`
- must not start with `//`
- must not contain `\`
- pathname must be accessible by role
- `/login` resolves to role home

## Navigation Shells

### App Shell (`StaffShell`)


- Desktop sidebar + mobile drawer.
- Role-specific nav items from `NAV_BY_ROLE`.
- Shows role/unit/user, unread notifications, account link, sign-out.
- Workspace and role queues are linked from nav; workspace route itself is shared.

## Dynamic / Blocking Behavior

Routes marked `instant = false` or dynamic by design:
- `app/(app)/layout.tsx` - cookie-based session guard.
- `app/login/page.tsx` - `searchParams`.
- `app/(app)/reports/[category]/new/page.tsx` and `.../history/page.tsx` - param-dependent full render.
- `app/(app)/workspace/[id]/page.tsx` - URL id + client-hydrated store.

`report detail` under citizen history uses `params.then(...)` with `Suspense` fallback for loading state. Many pages render metadata statically where possible; actual data is client-hydrated from mock store.
