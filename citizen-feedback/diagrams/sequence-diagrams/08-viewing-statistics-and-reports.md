# 8. Viewing statistics and reports

Sequence diagram for staff/admin statistics and reporting in the current UI prototype.

## Mermaid

```mermaid
---
title: 8. Viewing statistics and reports
---
sequenceDiagram
  autonumber
  participant U as Staff or admin
  participant SH as Desktop shell
  participant UI as Dashboard UI
  participant US as useAppStore
  participant S as Mock store
  participant B as Browser storage
  U->>SH: Sign in with staff or admin role
  SH->>UI: Open role dashboard or admin page
  UI->>US: Subscribe to store
  US->>B: Read sad:mock-store:v2
  B-->>US: AppStore v2
  US->>S: reportsForUser and selectors
  S-->>UI: Reports scoped by role
  UI->>UI: Compute status counts, overdue, charts, tables
  U->>UI: Filter by status, priority, unit, due date
  UI->>S: Re-run selectors on store changes
  opt Admin configuration
    U->>UI: Edit users, units, settings, categories
    UI->>S: setUserActive, setUnitActive, updateSettings
    S->>B: Persist and append audit log
  end
  UI-->>U: Dashboard, charts, audit table refresh
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#R7Ztbk6MoFMc%2FTR7H4qLGPOa6O1UztVOT7X3dIkoSqo04gH3ZT7%2BAmMTGvsxM7EzV%2BNItCIiH3%2F8ABzPC88PDH4KU%2B888o%2FkIAZKRUrE7Ouc5F3KEFyOESKW4%2FjfCyxGYjvBccK6OicPDnOamJsvq0sAURavnC0BbAJRE0EK9sY5iKqd1vTuSV7TOTQKd%2FofRe1bs9JVURDGpWCrNixSZ%2FitoyYWSdU2pHnNXU9EH%2FejZXh1ynQH1JcnZrtDXOd2aO3dU6IZIPnXZB5ZlpvJsywu1Zv%2BZdnS3Xdo1DF3aGs8%2BCMMZXKFQ57vO62bpw7N2gM7MdlgoP1AlHnURV8GZCTy2k%2FcsU%2Fs6C6MoiOM6e0%2FZbu%2Faxa4ocSO6O7bdmB3P9YUz%2B7OjcOONwFqR7VZn6dc17BxY4Zla7klpLqtD%2Foltac4KY8aSCqa7QI2Zcpf95ZQ3u98zRdclSU3Ve01oe7RSbWWiqwiXzgQv%2FyZiR80LA1sgz0kp2cZ2w%2BQImlZCarS%2FUlmPn8nllTKPnvOioGlT2TCjc6QS%2BhkmkxKp7qk0YBT0fpntaDPko7Ee2fhbZRQxo8cbx6wRnp4Skn6raJHSZUc5ND8lcrYhd5xlX3XvLNpnrYFWSf1KdzR7oYDgVZF5JcaLs1uOf5E6rKExgTNRaNDdsjw%2FQ3q5XIWrlSmjBL%2BlZ3cmi1myQi%2BI4Ew8MOwQzwVEErVFEvsigQgFEPkiGesuXkIl6z89mSyovFW8NMLY28KDRgaNXE8jaAwCiF%2FVCZwEAPenk5uPvk6I3G84EWbqbm4PMhlkcqWpBOEgRG%2BSCexRJmtPJpWk07JcKy7ooJFBI9fUSJLAIIKvayTqd8nlSeQzT2%2BtMAaNDBq5skYgBCCYvKoRAINJj%2FPIzNOINve9pMLJhOwGoQxCua5Q0ESvpeJXlYKTIBz3pxReKk8rx7xudawEOdDX0S%2B5ZpKK5Z02iHyR7aci8TXRFXhsxgebrjiDRabw0UwI%2BVCskIZi3AXFLJmD%2BfwFKC4w6E9W2FEU%2BgMeAhxEHVtRGMNLjfi%2F2uIZU4wX3tiPotm0Dm0CXWjLdpUgtmC08Ji4SGDZjt9Pmdzh%2BvzWJulQFQpgx%2FyD0EVMfJA76FkWmgD%2B2hhCFyxsf3R3bCTfCysDwXN%2Fhjoz9FPLbrhS%2FGCw1nrUrnjm0gvUcvd44bt23407VdYu2wn36INNihbZVOgJ1Tw4N4tPm7ViedM9nXLDm3RJLZrGKF6%2B0f8aPnKyofmMpLc725GmSsHtHF0byrzly7LUxuSVSF0pF%2BBXzWw8aqKZPkiC5sQcFLXa6mLEVtWmIY9nBawjlGctfzEZZxEqBAIctRwDDCdPkKsbPQF47N13MIk8JpFh8q%2BSnpAD2VlYqoVk2bVoGpC8JJJNNP2cyTo0%2BN5MhlEcoKTNZJL0wCT2mMTWT1YbmQq2MUSaA9lnNrcDfhf1iB878FtfA79x3A6z6Jwe2As99kLD3ldKjPOT%2Bi%2BeHvRgfqjhw9M7NBDYL4Frn8DZNQCEMMJB3HaAyH1tcFkIIw%2FCyEB4inmDgbo3U2cWL8dIwY8hOPtVfGAXghhEPSAYewjGwej4PdGKi5s6clZ%2FZiRpTlNlPpgaqHxvX3gdEEEYBWE7UoXDsAcQxx6I43pCdh%2B2AZny0gQJweZx2CS%2Fu2vsAPI6u5MkHge4fciAE9wDkIkHpP0Mc84PZaVoHbxRlbTBssp2eW62zRq8TFewiXRPRHNDkU1OB7%2F5VmSfRBOdCT7Z1CL8ccfatc25CscxRMGk%2FW1S6EKQq%2B%2BoEvaxMZ946E8M%2BhoGZRcD1gM3%2BBu4S8G4YOqxTlUFU%2FWVVQLIiBp89bsHNK%2BDNQ7jYNJ2z2HSxwYeAg9SCOoVwwdRFe3FKuDFKY5k3HKxG3zxFSJKV1nDdqwYItTHdh52HPzYk59lZhwiqPRWSp5cpLuUVBkqXCrVvnKnfemA52%2FsMWPYx4K2%2BTDtHE97CKQJNLv8aWpfsoHyRiN6nlWVZh5fH2kd6PxNnWccoT7o9E%2BDoD0O%2BqKdJpPqGIMiZUnri6p2qznfDTT2SuMvE5lHMQjAuE2j%2B5bwwjT650PQHhCd%2FXLj6Q6%2F4dHu9K0ttoLK%2FcDm%2B0WpOrf3v8ikPo7AT4Kqc1o%2FSa4rnX7VjJf%2FAw%3D%3D
- XML file: `08-viewing-statistics-and-reports.drawio.xml`

## Notes

- Matches prototype staff/admin dashboards: role-scoped reports from mock store selectors, status/overdue/chart aggregates computed in UI, filters, and admin configuration actions (`setUserActive`, `setUnitActive`, `updateSettings`, category management) that persist and append audit log. All data comes from `sad:mock-store:v2` via `useAppStore`.