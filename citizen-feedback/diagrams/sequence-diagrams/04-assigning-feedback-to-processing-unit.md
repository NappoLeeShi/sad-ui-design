# 4. Assigning feedback to processing unit

Sequence diagram for intake assigning an accepted report in the current UI prototype.

## Mermaid

```mermaid
---
title: 4. Assigning feedback to processing unit
---
sequenceDiagram
  autonumber
  participant I as Intake officer
  participant UI as Intake UI
  participant WF as Workflow rules
  participant S as Mock store
  participant B as Browser storage
  participant N as Officer and citizen inbox
  I->>UI: Select accepted report
  UI->>WF: getAvailableActions(report, intake)
  WF-->>UI: assign available
  I->>UI: Open ReportActionDialog assign
  UI->>UI: Collect unit, officer, priority, dueAt
  UI->>S: transitionReport(assign)
  S->>S: Validate unit and active officer
  S->>S: accepted to assigned, set assignment and SLA
  S->>B: Persist store, audit, emit store-changed
  S->>N: Notify assigned officer and citizen
  UI-->>I: Status badge becomes assigned
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#R7ZvbbuM2EIafxsD2ogKpsy99LBbYE9bd7jUtjW0itKilqDjp03co0bIVOYdto3iB6iriiKSo4fePyKEz8mb7uz8Uy3cfZQpi5BKWslzzW5hJIVUx8uYj12Wllvhn5C1GZDLyZkpK3RT2dzMQpiVP69rEVHWXj1egVQWSMwWZfmEbzbWAut0tEyXUVt%2FB8qQo%2BDbj2RavNwDpmiU3eGmGTHIlE8D71c0y47ruotD3wnah4Q7HMN3pvUADxUsmsDu8FrAxd25BaZ4wMbHmPU9T03i6kZle8b9NPzh%2BW7YdU1uuvFg9yKNTunR9tNu3wG7h7lGHUOvvan5A7kGre6xiG1h%2Fkft28cBTvbOeocSx3e6Ab3e2W8%2FWZHZmt03XR%2Fd7M7yw7n90Nt53ZuJ9ptkNThCRmw1PQHX8XOxYbi7LvfjANyB4ZnyYg%2BI4ADA%2BEtb85WSbHnZcwypniWl6QE7bU5Wgixk2UbacKpn%2FydQWzOuSqoIQLC%2F4uhqGsShISlUg4F%2BhqCfPWGWpzaNnMssgOTbOpcIJzAqt8BnGCKzQBygMFRkcFukWjvM9inBawx%2Bl0cUUmhuNaeRNToUCfpSQJbC4UM%2BdnQqCr9mt5OlXHF1F8FlvpFUTX%2BkW0icqKFlmaadGND%2B7ZeFXiWWaGhdYF%2FmG2w0X4oznxWLpL5emjlbyBs7ujOfTeOk%2BoYAz5VD%2FgnJeQSF%2BWyFhVyGUBg4%2BvSORYExfRSPfnhDJ8d6gj0Ef19GHG0dOHD6rEUL6E8j3ZUcg36W62Qh5QKsqBRSDSgaVXFMlQeA6%2FvhZlbix4wX9CWXV0clHWS1xCy0VDBoZNHJNjUQucWL%2F%2BS8JdcYXNiSvpZFpRyPo7kNhNiKVTNh2EMoglKsKhZIgcsbPf0282PGj%2FpTyqaOUz8ctO2EZzgdJuEZPZKZNtpZ3g24G3VxVN64XNop4Qjdj4oT9yWZfbGlHOdTkH1cgDGj4hCSBXJupIQoMcR3lnPH%2BMK24llrLvZkDlAgiMrXludvC0Jt3keviZRVTo2TF0rBhSpClE4UfSPNgYRaTlWnJxXF4WLLTGl%2FiIpiEbrh4IReeGSFbg5iy5GZbDeTYJJNV7KgdZd7yaUbQmbJUyTGdUpv0MUo0SZcuSgoEM1ntVl%2BXiKiaomvY%2FVmFXGLQKM56%2FmIMZ5tpGjkRbQFK7bbhBFjd6Qm3ZnQ%2FQaDbIdA1BOLrT24ZRx8LmCSaY6B7dyRwVoVxk3f6bcCxVxy%2FXeCxznG8NY9%2BFDluO7lD47gHHr0Oj55TjdOcyJiLI5UDei9EL2XFrvmC%2FzsOj3m168fFCxzifrEHDv0Oh9XJ4Oe8WsV%2BrUJhHRjnnAm5PWN04PJ%2F%2BoV2w7AHEoMOiYEhEb1pF4n1IfTs%2FKTUFHLFpeL6vi6lJUyG1eNL2XxwYG9d8KEqzf1X%2FZ5fh14v7BzWeCQ4p%2FdFTTzaA%2FBhB%2FjQAI8b7azgJuLW0fddHW%2BHNejbr0FX10A2CHwndtv8RaQH%2FqIOf5Hh7y8MCinT0ERcm9tiSfXOj%2F9OZeDxTYPs6hfhNSbUidq5WZ%2B0tvAvauIFPSAedxCPnXa6qfqtWx1hTdksIQrQjW0P2UkBqw%2BTAfoB%2BscIjvyfhT4gfcT1cQf6sYH%2BC6iCF3rUHH4b1lmZHhfVsOfNzd%2BTHcu2RhAD7j2uOS7QPL0GzWN%2F7ATtPV7g9ZGFpaTDJiUGzk9S8819KxSf1hkPD9cGJt%2BWyU%2FXYJKSAONl3IYy6iMVSy%2BcTtXHU5rpEodI1sw4Ef9Cgt0XLUwHGN8qO3tph%2FarpMRC%2Bl%2BTs2hp%2FXNI3ej0%2FyXe4h8%3D
- XML file: `04-assigning-feedback-to-processing-unit.drawio.xml`

## Notes

- Matches prototype `assign` action: intake selects accepted report, chooses unit/officer/priority/dueAt, `transitionReport(assign)` validates active unit/officer, moves `accepted -> assigned`, persists store/audit, and notifies assigned officer + citizen.