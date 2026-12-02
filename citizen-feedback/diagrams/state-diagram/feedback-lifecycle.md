# Feedback lifecycle state diagram

State diagram for citizen feedback lifecycle, aligned to the **current UI prototype** statuses and transitions.

## Mermaid

```mermaid
---
title: Feedback lifecycle state diagram
---
stateDiagram-v2
  [*] --> submitted : createReport

  submitted --> accepted : accept
  submitted --> rejected : reject
  accepted --> assigned : assign
  accepted --> rejected : reject
  assigned --> processing : start
  processing --> info_requested : request_info
  info_requested --> processing : provide_info
  processing --> resolved : resolve
  resolved --> completed : approve
  resolved --> processing : return

  completed --> [*]
  rejected --> [*]

  submitted : Chờ tiếp nhận (submitted)
  accepted : Đã tiếp nhận (accepted)
  assigned : Đã phân công (assigned)
  processing : Đang xử lý (processing)
  info_requested : Chờ bổ sung (info_requested)
  resolved : Chờ phê duyệt (resolved)
  completed : Đã hoàn thành (completed)
  rejected : Không tiếp nhận (rejected)
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#create=%7B%22type%22%3A%22mermaid%22%2C%22compressed%22%3Atrue%2C%22data%22%3A%22hZJvb4MgEMY%2FDUlZYuK0zbaX2j9v9m5foLF4rWxWGWKzfvtxKIgZs0ljj4f7PQfHRVFE4kxxVQNJM5LEB4DyVLAvHdb8DOzO9E4Sd6pQ%2BF%2Fy4iKLq2YiQxp9N4jRLdGKTsLfJn8im52OdFq6R4f%2BdOVKQYm7phSToOEPEK1UDvTTLFowBsInB2GRkfAJzGcGwTGepyvTdfzS%2BGWMsIQ8rDJZWkTIloGWm4uDdBO9DswSLMWbc3uU8N1DNy9nlCNuO4M%2FuQultXTjJcwNgieQ0LX1bVbbCI7yEizD2quoYfZyAisuQoFTSlC9nB7Ct7WUHbjJ2L1MICU0OUOpbUX2zyTPyRsOr%2BJmlZH8IPSyqcZltmv0cuVwGhqSwZBs1%2BRNf1OSpY8dLU5DIxQ0FJUJE8QZhvnadG5lQRp%2BV9%2BsMMrPePMMb14bK4xWE0b%2Fn7FQ9052sTGtHo41J2loEkJe4zVxo%2Bzv487ri0JLi9LghAS7VrUmjLFrqhrjCs0cSkOzNJi9V16jH7yohdHuFw%3D%3D%22%2C%22effect%22%3A%22pop%22%2C%22version%22%3A%2212%22%7D
- XML file: `feedback-lifecycle.drawio.xml`

## Notes

- Uses **current prototype statuses** from `lib/report-status.ts`/`lib/types/report.ts`: `submitted`, `accepted`, `assigned`, `processing`, `info_requested`, `resolved`, `completed`, `rejected`.
- Matches workflow transitions in `lib/workflow.ts` and `lib/mock/store.ts`: `accept`, `reject`, `assign`, `start`, `request_info`, `provide_info`, `resolve`, `approve`, `return`.
- No separate `Đang phân loại` state in code; intake review/classification occurs on `submitted` reports via `accept`/`reject`.
- Label mapping to suggested terms: `Mới tạo=submitted`, `Đã tiếp nhận=accepted`, `Đã phân công=assigned`, `Đang xử lý=processing`, `Chờ bổ sung thông tin=info_requested`, `Đã xử lý/Chờ xác nhận=resolved`, `Hoàn tất=completed`, `Từ chối=rejected`.
- Terminal states in prototype are `completed` and `rejected` (`isTerminalStatus`). `resolved` is not terminal because supervisor can `approve` or `return`.
