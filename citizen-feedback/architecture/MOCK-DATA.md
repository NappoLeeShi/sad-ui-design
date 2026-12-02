# Mock Data

## Purpose

The prototype uses a local, browser-persisted mock data system instead of a backend. All reads/writes for session-aware app behavior happen through mock services/store modules.

## Storage Keys

Defined in `lib/mock/storage.ts` and `lib/mock/session-cookie.ts`:

| Key | Location | Purpose |
|---|---|---|
| `sad:mock-store:v2` | `localStorage` | Versioned `AppStore` payload. |
| `sad:session:v1` | `localStorage` | Client source-of-truth mock session. |
| `sad_session` | Cookie | Server/proxy routing hint mirrored from session. |

Legacy `vneid:*` keys/cookies are intentionally not migrated.

## Store Shape

`AppStore` (`lib/types/domain.ts`, `version: 2`):

```ts
{
  version: 2,
  seededAt: string,
  updatedAt: string,
  users: UserAccount[],
  units: Unit[],
  reports: ReportRecord[],
  notifications: AppNotification[],
  auditLogs: AuditLogEntry[],
  settings: AppSettings
}
```

### Main Entities

- **UserAccount**: id, username, plaintext demo password, role, profile/title/unit, active, optional citizen profile.
- **Unit**: id, name, shortName, description, contact, active.
- **ReportRecord**: category-specific report with status, priority, due date, reporter snapshot, location/evidence, assignment, info request, resolution, rejection reason, timeline.
- **AppNotification**: user-targeted in-app notification, optionally linked to report, read timestamp.
- **AuditLogEntry**: actor/action/target/before-after/note/timestamp.
- **AppSettings**: enabled categories, default priority, page size.

## Seed Data

`lib/mock/seed.ts` builds the initial store.

### Demo Accounts

All active demo accounts use password `demo123` (`DEMO_PASSWORD`).

| Role | Username | Name | Unit |
|---|---|---|---|
| citizen | `nguyenvana` | Nguyễn Văn A | - |
| intake | `tiepnhan` | Lê Thu Hà | Tiếp nhận |
| processing | `xuly1` | Phạm Minh Quân | Đô thị & Hạ tầng |
| processing | `xuly2` | Ngô Thị Lan | An ninh |
| supervisor | `giamsat` | Trần Quốc Bảo | Giám sát |
| admin | `quantri` | Vũ Hoàng Anh | Quản trị |

### Units

Seeded active units: Intake, Operations/Infrastructure, Security, Supervisor, Admin.

### Reports

Seed combines:
- Legacy history JSON in `data/mock/report_individual_history.json` and `data/mock/report_infrastructure_history.json`, adapted into current `ReportRecord` shape.
- Synthetic reports covering statuses including submitted, accepted, assigned, processing, info_requested, resolved, completed, rejected, overdue cases.

Dates are generated relative to seed time so dashboards/lists have recent data.

### Notifications and Audit

- Seed notifications are generated from report statuses and include a couple of system notifications.
- Seed audit logs include timeline-derived report events and an initial system seed entry.

## Static Catalog Data

`data/mock/report_options.json` provides form/catalog options used by report forms, the store, and detail sections:

- Evidence constraints: max images, max size, accepted types.
- Individual: subject types, behaviors.
- Infrastructure: infrastructure types, issue types, severities.

`data/mock/user.json` is a legacy citizen-profile sample and is not imported by the current seed. The demo citizen profile is defined directly in `lib/mock/seed.ts`.

`lib/report-catalog.ts` contains category metadata/paths/code prefixes (`BC` individual, `HT` infrastructure).

## Store Access Pattern

### Read

- `getStore()` returns cached store; on server returns fresh seed (non-persisted). On browser, reads `localStorage` or initializes seed.
- `useAppStore()` exposes `{ store, loading }` through `useSyncExternalStore`.
- Selectors/helpers: `findUser`, `findUnit`, `findReport`, `reportsForUser`, `notificationsFor`, `unreadNotificationCount`, etc.

### Write

- Mutations clone current store: `clone(getStore())`.
- Validate actor/permissions/input.
- Update entities and append timeline/notification/audit entries where relevant.
- `writeStore()` sets `updatedAt`, caches, writes JSON, dispatches `sad:store-changed`.
- Return `ActionResult` / operation result with `persisted` boolean.

### Sync

- Same tab: `STORE_CHANGED_EVENT` (`sad:store-changed`).
- Cross-tab: `window` `storage` event for the store key.
- `subscribeToStore()` used by `useAppStore`.

## Mutation APIs

Key store mutations in `lib/mock/store.ts`:

| API | Purpose |
|---|---|
| `createReport(input, actorId)` | Citizen submits report; creates code/id/timeline/audit; notifies intake officers. |
| `transitionReport(input)` | Executes workflow action; validates permissions/state/payload; updates report, notifications, audit. |
| `markNotificationRead`, `markAllNotificationsRead` | Notification read state. |
| `setUserActive`, `setUserUnit` | Admin user management. |
| `addUnit`, `setUnitActive` | Admin unit management. |
| `setCategoryEnabled`, `updateSettings` | Admin settings. |
| `resetStore(actorId?)` | Recreate seed store; optionally audit reset action. |

## Mock Auth Model

- `signIn()` checks username/password/active against store users.
- Session `{ userId, role, signedInAt }` is written to localStorage and cookie.
- `getSession()` validates stored/cookie session against active user and role.
- `signOut()` clears localStorage session and cookie.
- Demo account switching calls `signIn()` and then `router.replace()` + `router.refresh()`. The layout's `SessionProvider key={session.userId}` remounts for the new user, which keeps role-specific navigation and shell state from carrying over.
- Server guard resolves cookie session against `seedUsers()` for initial shell render; client store remains source for interactive data.

## Caveats

- Plaintext passwords in client bundle/seed.
- No encryption/signing/integrity for cookie or localStorage.
- `localStorage` quota can affect evidence/data persistence; store writes may return `persisted: false`.
- Server `getStore()` returns seed, not user-mutated browser state; request-time guards rely on cookie + seed identity, while client UI hydrates actual store after mount.
- Runtime admin changes are browser-local. Deactivating a user does not invalidate an already-issued cookie because `resolveServerUser()` checks the seed copy, not the mutated store; the client store is the effective source after mount until the session is refreshed or signed out.
- No conflict resolution for concurrent multi-tab writes beyond last-write-wins storage replacement.
