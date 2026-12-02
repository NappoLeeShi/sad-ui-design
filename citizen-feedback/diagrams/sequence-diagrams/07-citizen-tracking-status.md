# 7. Citizen tracking status

Sequence diagram for citizen tracking feedback status in the current UI prototype.

## Mermaid

```mermaid
---
title: 7. Citizen tracking status
---
sequenceDiagram
  autonumber
  participant C as Citizen
  participant SH as Desktop shell
  participant UI as Citizen UI
  participant US as useAppStore
  participant S as Mock store
  participant B as Browser storage
  C->>SH: Open /home
  SH->>UI: CitizenHome recent reports and badges
  C->>UI: Open /reports, history, or /lookup
  UI->>US: Subscribe to store
  US->>B: Read sad:mock-store:v2 after hydration
  B-->>US: AppStore v2
  US->>S: reportsForUser, findReport, notificationsFor
  S-->>UI: Scoped reports and unread count
  UI-->>C: StatusBadge and REPORT_STATUS_PATH
  opt Status is info_requested
    UI-->>C: Show response form for Chờ bổ sung
    C->>S: provide_info via transitionReport
  end
  C->>UI: Mark notification read
  UI->>S: markNotificationRead
  S->>B: Persist store
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#R7Ztdc6M2FIZ%2FDZdlEN9cGmx3O9PtZuLkOiODbGuMESuEk%2FTXVxKCQOQku10TOlNubCQkPo6e90g6xzac5PT0O4Xl4SvJUG7YFsxgyfAZJSQntDKcpWHbsGaEfxnOyrAWhpNQQlhXOD0lKBc9cda0tkRTe%2F12AyAbWCWkqGA%2F2IdhlqOm3xnmNWpqA5OXE8zw36jgR4zC9IiLPT%2BsGGR11XSo2HOuOjD0xO8YH9gp5xWAH8Ic7wt%2BnKOdOHNGlOEU5gtVfcJZJjrHO1KwDb8Pr%2BNPq8rqwkCVpc3kjRwQg7Xt8nr1zPyy6OnN1wfKunI0EDkhRp95E9VBWcd6HhYfccYOqsrzTN9uqg8I7w%2Fquo5qCtVA7rtrt9Z2En6grP2m8RPN8J3NX9m3OsBSHNan%2FE%2B8QzkuhO1KRDG%2FLxK2yVX1zUtd%2FHjADG1KmIquj5zG4RCl3LSQd6GqnFFS3kG6R%2BItLdkgz2FZ4a18DFFDUVrTimN8i6pm0EQtqZm4dUKKAqVt55JQPnBFxeHBcjwQrNgjqgQNBXpcZXvUjrMR8OH0v9eC%2Fhh1J7oqw1m8FCr0vUZFilYX2gmLtoUcb%2BGZ4OyWP51kt3c1a9CSv9IZZe80oKQuMq1FsOydUtDTVLEMhAmUiVzB6w7neY%2Fj1WrtrteiDaPkiHpnomUcru13yO8pBrgXFHMFZXhDZfi6MoBl6bLwo%2FAquth80YSxRNWRkVKo4iAbzwKZBTKdQED0sUJAZFrOeCK5%2F%2BPt2cNqT84KmRUyjULcwDEDZ9Jp5H6jKaSu0KIsN4xQNAtkFsiUAvGBZzrRx7OIZ4ILO5CrLbU0iXwl6VEKY9bIrJGJNRIB33TtjycRYEZgPI3Emka4uR8rzmsjE7ifhTILZdr9iOWFpvPxcssJTTcYTymkZJpWurrL6lhTeEIfo18SziSiqzM3SPUu269FomviUoixHR9HPIoymCcad2aybR2Ktc2hCC5BEYeJlSTvQHGNJfbQM7phpA14FLodFv0BB7Z9rQF%2F4AbP%2BMaTFNrQG168UfFiC8uPYkceqPAHFeMa9JYaGVcJJMtR%2FCXDK2jfDpCFurY83%2FQj3dRXsvSp2gPNwEDE6b%2BVcsvPr3HgV9Ys2jPla9ttCWPkJPDluuMuN1blpT1w685Sd%2BG6u1bqa1yzEmjna0UJFdmC8olT3DgXi0xZtcZ5%2B3i8pAYwvCQpb%2BHb%2FuoH%2FawgIIdblMcwPe7lg7RdCiLn4sZQ4i3flx83Jqlp2oZYmirWzrpGG63UUaEohyLjM7jWJQpkV24a%2BNxrIB1e1bvyjajoefzANQN%2F4ACAG72CqrnoC2Ld0%2F0EdbZGnd3LDn2RyPF3TZF8OorEMkJoHRZ8%2FrW2kBtYzxfNUF4TyjZe3qeyiQB%2BNpVO6HcJs5bKMByBSkej0hn6wg7ERPhjLNbpz02B0KZFTsixLmc0P9tfTkQmAGYYDMi07WAEMl2NTFeQuam3VUrxVnhLkfV%2FI8Ay03dN%2Bto0yAC%2FzRT4eRHfn7lD%2FHx%2FBPw8DT9P4HeLoJiOK%2F7pLE58PH9r%2BHMWZ%2FmeOybDGYfnjMKXtfwM5lhgbnQw4ym4jCzLtIfLSMfyRuDS17j0BZcv2RjrbM%2FQ%2FSB0GawOXQzr3xEY%2F1c84yUCXXcEAgONQPkzN7VQXBN6L0O6Yom4w0V2K%2BubckEY3nH6hGcULWdQP907TsJmaFsmGC4andAZgc1QYzOUi8aUlCKMrW2r64I2E3rKja7HV2ccR%2FObF9CcZkMTuJ7peQM2XRVrvC6bkcZmJNmUkd1YxHc6LG9XN99u7x42d4u7%2B83DzeLuy4zm56F5abeTTIHmhb2264MR0ASWxiawJJwHPrDiNauSz9gC0B2hp%2BaLfyYHYwWMODaipYhRtgVPGLQWqccZ2hlavnN2xwhdggt5HJnIKSk54ww9iCyZOI%2BhIf97UVQyvdYuSGc2Pzm%2FMwWNnuN02cSWxnCMcGX747I%2BjTLB8xXS46utj3xrseycEfyfhsx9d4yYJdCzOUCmc06cwb96AN7O9E0RMp%2FEA17Y3%2FjhGJFJoGdsgEzZ3CBa4YoZc67mU5LYOneTRMSB5Qbdj%2BQUeIH9qwFJkZHu%2F7u36fTyB2Fn9Q8%3D
- XML file: `07-citizen-tracking-status.drawio.xml`

## Notes

- Matches prototype citizen tracking: unified desktop shell, `useAppStore` hydration from `sad:mock-store:v2`, scoped reports/notifications, status badges, lookup/history/detail views, and `provide_info` when status is `info_requested`. Notification read state persists via store.