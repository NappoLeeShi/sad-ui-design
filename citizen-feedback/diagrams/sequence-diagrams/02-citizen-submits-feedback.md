# 2. Citizen submits feedback

Sequence diagram for citizen feedback submission in the current UI prototype.

## Mermaid

```mermaid
---
title: 2. Citizen submits feedback
---
sequenceDiagram
  autonumber
  participant C as Citizen
  participant F as Feedback UI
  participant R as Report form
  participant S as Mock store
  participant B as Browser storage
  participant N as Intake inbox
  C->>F: Open /feedback and choose category
  F->>R: Route to /reports/[category]/new
  R->>R: Read reporterFromUser and validate form
  C->>R: Submit report form
  R->>S: createReport(input, citizenId)
  S->>S: Validate active citizen and enabled category
  S->>S: derivePriority, dueDateFor, status = submitted
  S->>S: Append timeline and audit log
  S->>B: Write sad:mock-store:v2 and emit store-changed
  S->>N: Notify active intake users
  S-->>R: Created record and persisted flag
  R-->>C: Success state with report code
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#R7Ztdk6M2FIZ%2FTVclF2sJqK2X%2FWVqq3Y3WzPZ5JpWuptaFRdweia%2FPoC0raPzlYxxL7wawQPo4XkPeOhZoE1%2B%2FxvH5ekzS0m2gC5OcSnpHdmwjHGxQNsFhLiSTP1ZoN3CXS3QhjMmm0J%2BvyGZbknT2trVpjB%2B2gAYA7fEnBTylW0klRmp293hrCJ1LXRUeUMl%2FZsU6kpU%2B5xKoa4OhKR7nHyvWwj5kNkWktyrIdcnmWeqAqhLnNFjoa4zctB37giXNMHZylbnNE114%2FWBFfJWDaTq1OPasu0Y2LJxmhkIgTWIoafq7UOrbsn9k%2B8PrHvNdBCWE8kflIltYN3jPnSLZ5rKk60KoYPq2hOhx5PtFllLbCfy2HR98TbaqAvr7Sedv%2Bk5vvH5I%2FeKEy71ZZVnn%2BiBZLTQrisJp2pcol2T2eqv17r1%2BUQluS1xopueFY3dGUqUZ7Fqwm055az8A%2FMj0W%2FpGoMsw6Wge%2FMYuoaTpOJCYXxDRD1nupZVUg%2B9YUVBkkvjknE1b4WQXI2hKwkW8kyEhqEg5116JJdpXizVbAY%2FKk3%2FmjQ3mqoFWl0LgvyoSJGQ3YCd9uilkNE9vmM0vVFPR4tjpze3Y6le6Y6kzxhwVhVpz2K5bd2yzPPEogy0C6yLPI3rgWZZC%2BPdLvbiWNtIzr6T1p1ouw5j%2BAz4LcEAb0Aw7yAMryuMoC8M4Lp9WQR%2B8C66iHu6iJu44377OKtjVseU6oCR78DoRYUA1%2FGW44nkpieSG6Kp0qs04%2FksklkkU4rEh74TgZeXkdABYDyR3PZE8pmZVURIxsmskVkjU2ok9D1nGbysEdAoaQyNrHsaUe4%2BC8VrLRN8nIUyC2VSoQAQ%2Bs4SvagUFI665frSU8pHRex3ok2KPbufZTLLZFKZoMBz4MvrSeQE0XgqycUR9IQCdEbx99KkE1Uf1zyiiws1Q25yYkxoISVYkiOzg7a11FLA41zinknJcj0rSjQKmrUtb2EHTLTtQ9gHzmqohsvKp6FFl0iRrrhaIfXAmd5NmqqYZpfHUyU70eEQKf4qgMHulaQg%2FYR4T7K18tbRPMilScFMNKkdpd%2FyeWqUM1nFk0uisa6Sl7hxybr02eIkwzpx3elqCBHTVHkGP7QMSqaiiGj1%2FFVXtL6loevA7hYIeNEj4upOr%2Fw1T%2FcGJGEPSZPk1rOusdOJeA0mN9%2FQQo%2FurxsWfWUfq%2Bg3QzkqlHEfypspoPQC34F%2BF8owHAFK1IMSGSgJTs1LahYJjznLv9X78TpYKnuaYsPtYKpnpnKYykdHUtYFn0xp6%2F1rbG9%2BEmwDtbBH3VgK4bKN7aua%2BGgE0r0e6Z4m%2FdacLDasz0BPtPZPwitCnhOFXfgiOAJ8fg8%2BX8OXcKKCaJ01%2F4UWZSXN54Ob1IewH9NfZxBHBXEgcN5OAeLSg07odUBECIwAYtADMdAg%2Fnldz3FiXrOBsFnzSYHV93w6fyH9NMv%2B7U9Cb4R8Z9k9aUFLt03vq5rYbcD7Ar%2FsAb%2FUwKeEK3d85ZRxKh%2FqqJtWZKvIjtXMmbKQWFb6N0emnf0NktQKmLGfsR9k2EP%2BW7H3gjHifNjDPtTYr8qSmGAuaV4ngy%2FRHVep2QZn7DjzPfP9BKy%2B%2B%2Baw7sMxwnrU4zvSfP%2BlorlmWmBlusoVIh%2Fqc3a0uoPXnUz9xWfufEhOuDjOQX3kjfYA0%2BspmAZu6Dqou9P2A38EQoHbQxS4mtEvTNLDQ3unTS9neJUgXMwk%2Ft8kfpmERBBAB3WTD4HrjUHiwGGYOQ3bmPRDal41YTxtAmSpMKSivnXI8LwjeC2SKRan5lD33ficJDc2kJIIvDESs6B%2FMAZgnZpNEiKE%2FRLT8fFM5WnRStUmLO3%2FMmhmczQ2B9JlmynYHMjbBuF%2Fzdvqs9f2vz%2FVja7%2FQYV2%2FwA%3D
- XML file: `02-citizen-submits-feedback.drawio.xml`

## Notes

- Aligned to prototype: citizen chooses category, form submits via `createReport(...)`, store validates active citizen/enabled category, derives priority/SLA, sets `submitted`, appends timeline/audit, persists `sad:mock-store:v2`, emits `store-changed`, and notifies active intake users.