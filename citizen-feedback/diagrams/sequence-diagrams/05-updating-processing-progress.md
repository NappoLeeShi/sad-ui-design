# 5. Updating processing progress

Sequence diagram for processing officer progress updates in the current UI prototype.

## Mermaid

```mermaid
---
title: 5. Updating processing progress
---
sequenceDiagram
  autonumber
  participant O as Processing officer
  participant UI as Processing UI
  participant WF as Workflow rules
  participant S as Mock store
  participant B as Browser storage
  participant C as Citizen
  O->>UI: Open /processing/reports
  UI->>WF: getAvailableActions(report, officer)
  WF-->>UI: start, request_info, resolve
  O->>UI: Start assigned report
  UI->>S: transitionReport(start)
  S->>S: assigned to processing
  alt Need more information
    O->>UI: request_info with message
    UI->>S: transitionReport(request_info)
    S->>S: processing to info_requested
    S->>C: Notify citizen to provide information
    C->>UI: Provide info in report detail
    UI->>S: transitionReport(provide_info)
    S->>S: info_requested to processing
    S->>O: Notify officer that info arrived
  else Continue handling
    O->>UI: Work in shared ReportWorkspace
    UI->>B: Hydrate store through useAppStore
  end
  S->>B: Persist and emit store-changed
  UI-->>O: Status and timeline update
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#R7ZzRcps4FIafxjPdi2UQAgOXtmPv7ky7zTTb6WVHAdnWREauJNvJPv1KQhCwSOK2Ju5OuLIlJAFH369z0MEewdnm%2Fg%2BOtusPLMd0FPgoR1tJ9njGKONiBK9GQYB2kqmPEZyP%2FMkIzjhjsi5s7meY6p4kL1v7ummweLoBMA38LeK4kCf2kURSXPbbI7rDZW3kqfLnbY4kKVZ6SM4yLERdWHFVKnsJ%2BUBtL4nv1Wmna7mhqgKor4iSVaG%2BU7zUR%2FaYS5IhOrHVG5LnuvN0yQp5Q%2F7V46hLtmU7MLBlYzhzIgimYBGEqt5euBoW3z9pA2BNbKYEsw2W%2FEE1sR2sifyHdvFAcrkuqyAMPFjWrjFZre2w0LZEdjJX9dCVxeFMfbEWf3ICPjrGv24amy2XJMPcsbVYo63%2ButvQ92SJKSm0HbeYE3URWNuJ2urrx7rpYU0kvtmiTHc9KDzb05UpMyPVhdtyztn2H8RXWN%2BybxpQiraC3JrL0DUcZzsuFNefsCgnUNeyndSnnrGiwFnVecu4msRCSK7OoSsxEvKAhSajwId5vsLVnI9iNbXjbzsthymuD9RVIzh5LAj8bYeLDM872gWzxwIlt2jPSP5JXZ0xbmM0v9VS3dIe58804GxX5E6L%2BKpxyAqAZ5ZroE1gTRRqdpeE0gbT8%2FkiXCx0G8nZHW4cSa%2BmySJ4RgUN9YCwQz1nUEnUVsnYVQmIfA9ErkzScXgWnXz%2B63mhVMcHjQwauYxGIAAegC%2FqJAAejPvTyZeFo5MvjN8tKTuoWr6j2HXcg1AGobymM1GuIo5fFkriwR4dyo2jkw8suzPCYBwPGhk0ckmNxCD1QPCiRnzgpaA%2FjUwdjShzH4R%2BHjEyQatBKINQLiqUNEq9MHxRKDDxwh6jrpkjlBmR6saLQR6DPC4pDwBg7KUnOBK%2FP3EgKh151HXd0lhwtMEvc79lCkjM53tlDfEs2McKcQXRtedYTQ7Ul2KtFenGtZmCwCViESgi4i4ipsnMn82eIeIMMx62JxumSUdo7cMaiuaMRyA514x%2FVRbP1RrICmfuR9H0b6xF6G9MpO2TYsn4BpnG0ZXDxVn2lc0c%2FpTZLbJPP9Z0GDp8dE5NOwfB2cyMqXBjMOtVSv6%2B2OsxjgGJdb3GNbEtmOnRsPHT8P6ctSyXoT8%2BncvzUanN9TyaytMpL7PTXK5RkVPtcf6%2FUCatxSCsHilaRg88v%2BMZIjhPfmMjVsAxM9D5pY9bHR6psyya6aUFxzrecDepGpY%2BNu0tk5JtNLPKU6hRprZ8FbSiEHjlRhxudGH9RRlJWJdShwa6hIt8wtVjkD4x1VsGpmpBaHV5qmTnN%2BnSUTQZB%2BP5iWGBBoSiW0ynKLtbmQs5kmxpKH2XzzsMZUy245ltZdNOsgoSR9UOu0sSxxTpzGVrrC4qTFdlGvTQaGBctGiMfK0rGvm3MDmO39WqeQRZOegjcvXVfQeFgUNhoClUtz%2FZI6JsTPEk04uCeFciaALHKgH328BjrzxW6ZsmkOVW9msDGabQg%2B1lEyRJD0BCB0joGcRQxR7XeAj5VcdHVY1gdO86%2FAHGbhhb8c6PkVklVC6%2FVHaQGQRxD2SGDpmhJvOmJFNdr1BomQC%2BWikHHN%2Borw7G4x4AjBwAzRtJkqNCmMD9k%2BHunVkrB9f8%2Bq755hL4RbHvpW38oB%2F1gN%2FYwW%2Fstdc9%2Fd5e6624gcCTCDx6RrYmeG9KV%2BEPI3rzixCa%2BL7ntz00tAvm4ju6xH4PUMcO1LHnxJj%2Bgci13phTXHcl9wau34pjD6M%2BIsvEgTDpdOxNKgf%2F%2Fnb9e5j2EV6mDoWpd%2BTPSw%2Bv8ftqWdR%2Bf%2BBw8PKdLjuCrTj0pC5j0APawHfYBr6G%2B28myVLfZVa9mFAHsXuSH2fhBtL7XHE7QJ5dAuQ0TltIjv0%2BAk%2FQkf8xCaDrFnrmo7Gl5OdYIkIHFHtFcfarhKBxnHrJuI0j7CMPVKVAmzgGnUGoXRqHIPSNB6HjuI%2F0D3DzP8AkgI6DzmGzaQhDT4wpY9B6aD%2BpSwj7gNtNIYGwFYbWP2z15RrJxxgAcU72w7PW60egHy%2FBcBjGXnQEZBL0AaSbUgImp6R%2FHFeFnmKtrKZX3DIA0IeEefd0gLFPGH%2FlbdAk6mV5dDNMwKSY%2FnzIOZJ4VP8KTa2OytArvSe%2FE3iy3d50%2FjptALLvYHR6kYci5a%2BDqA1k2svy6GaHgEkPXWMuiDBvfRR6ZcQbIis6f8%2FWqFgNvvr1ffVFYEzS9Pj1ozTqZQ%2FTzRKBxL6AJHeiZlGSTfn7KbU26v%2BqGZbFV3wtrmuNvEgI2eG00%2FRn9zH1e%2BjNP2MqOz3%2BnxOc%2Fwc%3D
- XML file: `05-updating-processing-progress.drawio.xml`

## Notes

- Matches prototype processing flow: `start` moves `assigned -> processing`; officer may `request_info` (`processing -> info_requested`) and citizen `provide_info` returns to `processing`; officer can continue work in shared workspace and later `resolve`. Status/timeline persist via mock store and `store-changed`.