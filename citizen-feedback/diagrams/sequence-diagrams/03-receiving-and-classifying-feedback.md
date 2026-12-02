# 3. Receiving and classifying feedback

Sequence diagram for intake receipt/classification in the current UI prototype.

## Mermaid

```mermaid
---
title: 3. Receiving and classifying feedback
---
sequenceDiagram
  autonumber
  participant I as Intake officer
  participant UI as Intake UI
  participant WF as Workflow rules
  participant S as Mock store
  participant B as Browser storage
  participant C as Citizen
  I->>UI: Open /intake/reports queue
  UI->>S: reportsForUser and status filters
  S-->>UI: Reports waiting in submitted state
  I->>UI: Open report workspace
  UI->>WF: getAvailableActions(report, intake)
  WF-->>UI: accept, reject
  Note over UI,WF: Intake review is classification, no separate state
  alt Accept
    I->>UI: accept with optional note
    UI->>S: transitionReport(accept)
    S->>S: submitted to accepted, timeline and audit
    S->>B: Persist store and emit store-changed
    S->>C: Notify citizen that report was accepted
  else Reject
    I->>UI: reject with required reason
    UI->>S: transitionReport(reject)
    S->>S: submitted to rejected, terminal
    S->>B: Persist store and emit store-changed
    S->>C: Notify citizen that report was not accepted
  end
  UI-->>I: Queue and status badge refresh
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#R7Zzbcts2EIafRjPpRTUEeL7UiZ3MJG0aN5PLDkxCEmqKUEBIsvv0xZIgTQq0rCSi5Y55YwsQwMPi%2B4HdBeyRPdvc%2FybIdv2RJzQdYYskZCvZns54ykU%2BsucjjMlOcvVrZC9G1mRkzwTnsi5s7mc0hZ4sKVtb0BRHTzdARQNrSwTN5Jl9JJMpLfvtSbqjZa09VuXPNKZsz7IVPH2WqJ9xSvKcLR%2FKuiWlyS2J78reuXxIdW9J79Xtp2u5SVUFUh9JylaZ%2BpzSJXyzp0KymKQTXb1hSQKdp0ueyRv2L1xHPbou6wsjXS4MWNzIRlMUYUfV6xdQl6X3T9oCaVMXQ0P5hkrxoJroDtpU1kO7eGCJXGuj%2BOHYcsrqNWWrtb6urZsSPaqr%2BtqV6e2Z%2BqBN%2F%2BRIvDdG4X0myZ0aHIsvlyymwjB0viZb%2BLjbpB%2FYkqYsAyNuqWDqASgYKdXVnx7rpoc1k%2FRmS2LoelCMtscqVjYmqovQ5UTw7V9ErCi8rlU0SFOyzdlt8RhQI2i8E7mC%2BzPNy9GDWr6TcOsZzzIaV523XKgRzHIp1D2gkpJcHmgOWGT0sEhWtBrwka%2FG1fu2A01Maf1FXTWyJ4%2BFnH7b0Symi452ePZYSNkt2XOWfFZPV2DcuJrVaqleaU%2BTEw0E32WJ0cKfN77S9ItYQ43ABNpEDoC7ZGnaAHqxiJwogjZS8Dva%2BCacT4MIn5BAQzrI6ZDOBSTitiXimRJByB2jDomEjncRjXw5IZLqu0Efgz6uow8cumP%2FWYlYVn%2F6%2BBoZ%2BvjKxd0y5QdVK3YpzQeRDCK56iKinMvQeVYlOBjbbn9CuTF08pGDJ6uEwQUdNDJo5Joa8UI8xuHzKwkah6g%2FjUwNjShzH3KIQwqZkNUglEEoVxVKGDpj331WKHYwdvz%2BhDIzhDJjUr14NshjkMc15YGQb4%2BxfdWQhKTSkEdd1y2NSJANfZ77LVdAUrHYK2vkJ8E%2BVogpiK5EYzU4NjyKtpYLjWszYWwSEWFFhN9FxDSYWbPZCSIuMOIObg22g8IO19oOayiaI%2B6i4FIj%2FreyeKLmQJ4ZYz9yp5M4pls5cucGBBfJHBcD9lM21nw%2BHcMEhlW9DglhfDF70jQ3nS29fJSgfdXPUqwAJF%2FXk1mTz4wXPRr2fZrSn7NUlUb37PMBvBx%2BYK7TDH6m%2F8Aa9%2F9lMGgJXYUM5yF5mb2KTb5ChlURbBr9sQW3R90lYjoxGwkKPkSuatWKvzMxblj62LS3XEq%2BAUzVKqBW%2F6kuz3HLw7Dnpjdheg56LSi9BL1c1Ms%2BlGiWTIQKceDGKaQDiqqIpdXjqZIe36BLOu7Ew97izCUfAEnJLU2nJL5bFQ9ypNLSUPCWpxcDZUy%2BE3GVDy%2BrZOUAjqqsuUmSoCmBLcnWtbrIKLoq05CHRoNi%2Bc0bV%2F4EFY1sKPbGXtv3QE54BFp50Ufs6qf7DhKxQSIeF29XYBdx8aWMWcs9zFwSuQMY1byovAczHzrgeEkcv3TweHMNHF3HqYPACscg6AFH28BR76ZXs%2BCBsDKSsRhMlfnudsOkpBWcwwR5LpEtN%2BfH8Lx5LbNlB54Y%2Bz3g6Rh4Oo11u5w0AVIu7vIi9BpofKvLNfa8HgB0DQBdAFC9%2FmRPmLJxSicxuO35u4rGWTFXgjv5y4Djiy%2FX5abyS%2FPoeF69u6F5tC23Bx49g0cPeCRlkqJgT5TB4oDei63L1UGG68%2BLXRw6zqU5zLg0T2HWR5sE3TMKJzgY%2BI%2F6FKbCrUxuAKEZBwNSZdXCgXzCkaxyrMXd6rx2keN%2BJtd6lALRVH8oSnOvK%2FdxlBWNonA%2B7WJvEc7dYNJvVtRGxwdzbL20tc53Wnhc5U9b5ztPIPV9ORPfGGK%2FOdWoh1HPgi2%2BhYElaTGuQzzwhj0wx%2B8jQg0MDAPAUAqS5UXCtIxV35VcDi7X282QuKiPEDQ0%2BAvHR4kQ%2BLsIPS9CGZY4yTblhnmVySO7hA1O2blwnlzBnR%2BmtyOBchV4fdjpbp8Ecd1W%2BHpWlwD3wDuyDOCRBcR%2FoiJnuRzVxw412XTD6spf4zXJViCCAfQeZ%2BEOjqfX4Di07LGHW1B6%2BiYXhrJjA6%2FYwfudS7aER46rQ0yWXBPZSg6SvDU9D2S%2BLJmzq5AZqOny6OC2Z%2FVBprmhh%2FSOXpmGqeIkoRhhovAXBCU5N8%2FbDSS%2BlUjJt3uZJM3NPGR3xkolm0Os9HZjJd%2FvZTI09%2BuQ0xktlQTW0RIVG1bkkAYgh%2FioM9gJrNZpnLO62H3swCBzSxC5Q3z0qmbeVxwfBf7Ft2MASnNfEHnfFR9lXA5R0hAl4VB7kRfm09xMQsVu0p%2FlIdvj4463BCwKr78UNF8POJ6J4wU2s7u81tcSN4X%2Bz2Y84YR38%2F8WlZ0e%2F%2FWRvfgP
- XML file: `03-receiving-and-classifying-feedback.drawio.xml`

## Notes

- Prototype has no separate `Đang phân loại` status; intake review/classification is represented by `submitted` report being `accept`ed to `accepted` or `reject`ed to `rejected` via workflow actions.