# Data Flow

## Overview

The main business flow is a citizen report moving through a role-gated workflow. The mock store is the system of record in the browser; UI components trigger store mutations, and `useAppStore()` re-renders subscribed views.

## Report Lifecycle

### Statuses

| Status | Meaning | Terminal |
|---|---|---:|
| `submitted` | Citizen submitted; waiting for intake. | No |
| `accepted` | Intake accepted; waiting for assignment. | No |
| `assigned` | Assigned to unit/officer; waiting for officer start. | No |
| `processing` | Officer actively handling. | No |
| `info_requested` | Officer requested more info from citizen. | No |
| `resolved` | Officer submitted result; waiting for supervisor approval. | No |
| `completed` | Supervisor approved and published result. | Yes |
| `rejected` | Intake rejected report. | Yes |

### Workflow Actions

Defined in `lib/workflow.ts` (`WORKFLOW_ACTIONS`) and enforced by `transitionReport()` in `lib/mock/store.ts`.

| Action | From | To | Allowed role | Required payload / rule |
|---|---|---|---|---|
| `accept` | `submitted` | `accepted` | intake | Optional note. |
| `reject` | `submitted`, `accepted` | `rejected` | intake | Rejection reason required; confirm. |
| `assign` | `accepted` | `assigned` | intake | Unit, active officer in unit, priority, due date/SLA default. |
| `start` | `assigned` | `processing` | processing | Must be assigned officer. |
| `request_info` | `processing` | `info_requested` | processing, intake | Info message required. |
| `provide_info` | `info_requested` | `processing` | citizen | Response required; only report owner. |
| `resolve` | `processing` | `resolved` | processing | Resolution summary required; confirm. |
| `approve` | `resolved` | `completed` | supervisor | Optional approval note; requires existing resolution; confirm. |
| `return` | `resolved` | `processing` | supervisor | Return reason required; confirm; increments return count. |

## End-to-End Flow

```text
Citizen submits report
  -> createReport()
  -> status=submitted, timeline submit, audit submit, notify intake
  -> Intake accepts/rejects
      -> reject: terminal rejected + citizen notified
      -> accept: accepted + citizen notified
  -> Intake assigns unit/officer/priority/dueAt
      -> assigned + citizen/officer notified
  -> Assigned officer starts
      -> processing + citizen notified
  -> Officer requests info OR resolves
      -> request_info: info_requested + citizen notified
          -> citizen provide_info: processing + officer notified
      -> resolve: resolved + supervisors/citizen notified
  -> Supervisor approves OR returns
      -> approve: completed + citizen notified
      -> return: processing + officer notified, then resolve again
```

## Submission Flow

`components/reports/IndividualReportForm.tsx` and `InfrastructureReportForm.tsx` collect input, validate client-side, then call `createReport()`.

`createReport()`:
1. Loads/clones store.
2. Validates actor is active citizen.
3. Checks category enabled in settings.
4. Generates report code/id (`BC`/`HT` prefix + year + sequence).
5. Derives priority via `derivePriority()`; sets due date via `dueDateFor()`.
6. Creates `ReportRecord` with reporter snapshot, evidence, location, details, initial timeline `submit`.
7. Prepends report; appends audit log; notifies active intake users.
8. Writes store and returns created record + persisted flag.

## Transition Flow

UI action entry points:
- `ReportActionDialog` in staff workspace.
- Citizen info-response section in report detail for `provide_info`.

`transitionReport()`:
1. Clone store; locate report and active actor.
2. Resolve action metadata from `WORKFLOW_ACTIONS`.
3. Validate transition: from-status, role, owner for `provide_info`, assigned officer for processing-role actions.
4. Validate action-specific payload.
5. Apply side effects:
   - `assign`: set unit/officer/priority/dueAt.
   - `request_info`: set `infoRequest`.
   - `provide_info`: set `infoRequest.response/respondedAt`.
   - `resolve`: set `resolution` summary/actions/resolved metadata.
   - `approve`: set resolution approval metadata.
   - `return`: set return metadata, clear approval, increment `returnCount`.
   - `reject`: set `rejectionReason`.
6. Update report status/statusUpdatedAt; append timeline event.
7. Append audit log entry.
8. Create notifications for affected users, skipping self-notification.
9. Persist store; return `ActionResult`.

## Notification Flow

Notifications are in-app only (`AppNotification`).

- Created during report creation and transitions in `store.ts`.
- Stored newest-first in `store.notifications`.
- `notificationsFor()` filters by user and sorts by time.
- `unreadNotificationCount()` drives shell badges.
- `NotificationsView` renders, marks read, mark-all-read.
- The actor is skipped when they would otherwise notify themselves.

| Event | Recipients |
|---|---|
| `createReport` | All active intake officers. |
| `accept` | Reporter. |
| `reject` | Reporter. |
| `assign` | Assigned officer + reporter. |
| `start` | Reporter. |
| `request_info` | Reporter. |
| `provide_info` | Assigned officer. |
| `resolve` | All active supervisors + reporter. |
| `approve` | Reporter. |
| `return` | Assigned officer. |

Seed data also creates a few system notifications, including an admin seed notice and a supervisor weekly-performance notice; these are not produced by transitions.

## Audit Flow

Audit is append-only in mock store (`auditLogs`, newest-first).

- Report submit/transition: `transitionReport` / `createReport` add `targetType: report` entries with from/to status and note.
- Admin actions: user activate/deactivate, change unit, add/activate/deactivate unit, category toggle, settings update, reset demo data.
- Seed/reset can add system audit entries.
- `AdminAudit`/`AuditLogTable` read from store and use `lib/audit.ts` labels.

## Read Models / Visibility

`reportsForUser(store, user)` is the primary scope selector:

- citizen: `createdByUserId === user.id`
- processing: `assignedOfficerId === user.id`
- intake/supervisor/admin: all reports

Admin has domain-level access to every report and `/workspace/[id]`, but no dedicated admin report queue in the UI; staff queues live under intake, processing, and supervisor routes.

### Visibility and actions by status

| Status | Citizen (owner) | Intake | Processing (assigned only) | Supervisor | Admin |
|---|---|---|---|---|---|
| `submitted` | View + track | View, `accept`, `reject` | — | View | View |
| `accepted` | View + track | View, `reject`, `assign` | — | View | View |
| `assigned` | View + track | View | View, `start` | View | View |
| `processing` | View + track | View, `request_info` | View, `request_info`, `resolve` | View | View |
| `info_requested` | View, `provide_info` | View | View | View | View |
| `resolved` | View | View | View | View, `approve`, `return` | View |
| `completed` | View | View | View | View | View |
| `rejected` | View | View | View | View | View |

The table describes what the current UI/workflow exposes; it is not the only possible flow. For example, intake may reject an already-accepted report, processing may request information, and supervisor may return a resolved report for more work. `ReportWorkspace` enforces visibility for intake/supervisor/admin and the assigned processing officer. `canViewReport()` in `lib/workflow.ts` expresses the same domain rule, but the workspace currently duplicates the check instead of calling the helper; keep them aligned if either changes.

## SLA and Overdue

- Priority SLA days: low 10, normal 7, high 4, urgent 2 (`REPORT_PRIORITY_META`).
- `derivePriority()` sets initial priority from report details.
- `dueDateFor()` computes due date on assignment/creation defaults.
- `isOverdue()` marks active, non-terminal reports past `dueAt`.
- Queues/dashboards use overdue/due-soon filters and indicators.

## Admin Configuration Flow

Admin mutations are in `lib/mock/store.ts` and require active admin actor.

- **Users**: activate/deactivate, change unit. Cannot self-lock; cannot disable last active admin; citizens cannot be assigned units.
- **Units**: add unit; activate/deactivate. Cannot deactivate unit with active users.
- **Categories**: enable/disable report categories; at least one must remain enabled.
- **Settings**: page size 4-20, default priority.
- **Reset**: `resetStore()` replaces store with fresh seed; can record reset audit.

These changes affect client views through store subscription. Category disable prevents new report creation for that category; existing reports remain in store.
