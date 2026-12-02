# 6. Recording result and notifying citizen

Sequence diagram for officer resolution, supervisor approval/return, and citizen notification in the current UI prototype.

## Mermaid

```mermaid
---
title: 6. Recording result and notifying citizen
---
sequenceDiagram
  autonumber
  participant O as Processing officer
  participant V as Supervisor
  participant UI as Workspace UI
  participant S as Mock store
  participant B as Browser storage
  participant C as Citizen
  O->>UI: Resolve processing report
  UI->>UI: Collect result summary and actions
  UI->>S: transitionReport(resolve)
  S->>S: processing to resolved, save resolution
  S->>B: Persist store, audit, emit store-changed
  S->>V: Notify supervisors for approval
  V->>UI: Open /supervisor/reports
  alt Approve
    V->>UI: approve with optional note
    UI->>S: transitionReport(approve)
    S->>S: resolved to completed, save approval
    S->>C: Notify citizen with final result
  else Return
    V->>UI: return with required reason
    UI->>S: transitionReport(return)
    S->>S: resolved to processing, increment returnCount
    S->>O: Notify officer to rework
  end
  S->>B: Persist and emit store-changed
  UI-->>C: History and detail show current status
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#R7Zxdc%2BMmFIZ%2FjWfai2oE%2BvRl7NhtZ7bdTNLuXnaIhG0mstACcpL%2B%2BgJCsmQUx%2B1acTrRTWIQYHR4XjhwSCbefPv0M0PF5jea4mwCXZSiQpAdntOMMj7xricQolJQ%2BWviLSbu1cSbM0pFk9g%2BzXGmapK0Ku2qonD5cgGgC7gFYjgXJ9YRRGS4qrdDWYmr3NCR6VucUJaSfC0%2FM8zLTKjXyFP5M6eCrJ6rRwkR5G%2BcV21w8ZyZNgR%2Bkp2YbcQ2kxlAfkQZWefyc4ZX6skOM0ESlF2Z7C1JU1V5tqK5uJNtyjz5AiZtGgYmrc2ov8gDM7CEvsw3ryGbxU8vWgQYg%2BsBwnSLBXuWRUwFYzD3uZt8JKnYVFm%2B6zpuXGVvMFlvTLueKYrM2K6btusB8ObygxmAF8fjszUWN4wmmPPK2HS1IglmlrH5BhXqY7nNPpEVzkiuDFlgRmQnsDJUZrJv9nmzxw0R%2BK5Aiar6KGntjlci7YxkFWbSKaPFH4itsXplVxfIMlRwcq%2B7oXIYTkrGJea3mFcjqHJpKdRXz2me46SuXFAmRzHngsnvUJkYcfGIuUIjx4%2BLdI3rQZ9EcmzDb6VSxww3D5qsiXe1T3D8rcR5ghc95eB8n8jIPdpRkt7K3mnjtlpzOyXlK%2B1weqQAo2WeWiWi69YjowCWGLCBMoExka%2FgXZEsa0G9WCz95VKVEYw%2B4NaT6fUsXsIjMmjJB%2Fg98jmDTIKuTEJbJiBwHRDYMpkG4Cw6%2BWLp5K6UuO8Ip6M6RnVcVB1yjWjYP6IQFziyB4Mp5M9fLYl8peyBa6ChWz8eZTLK5DIy8b3I8V%2BXCXSdoMffOpdM7iyV%2FEaTBy0MyvCokVEjl9RI5HlOAE9ZSqZgOI3MLI1Icz9ytQ%2FRMkHrUSijUC4qFOBGUineq0rxYsePhlPK3FLK%2FIXjkVEfoz7eUh%2FwlGXEHU4ZSB0fHmijyevXxZKhLX4d%2BoJKGjFb7KQp%2BFGqD%2BVhq6HvqLEeGU91xVgrUIUbM0Fo47CEEoeoD4dZPHfn8yM4nMO37g62H3o9UyHocat9%2FzznmHJo%2F5LmTuXsR3Nr4CfB7KooGN3hSXBtIXCWk2M9XN9lYUPny4dgsWXTMHDCni09hGezKc647WuZxaMi7avpjp7%2FEd80U1kb0JzqGi0Tv4zp9xmrPkmH%2FokExme11XEIb7EoWf4%2FZjDuyLwJQrSR7JnT4Xk0vuVrYFkVVKEjTrOdOmYq2tELhpULYdm6ZeRDq95TIehW4Smnf9nIzKSvYcev8K5tH8L2F8wiUPkGZp1oFnuVwnl6xeTORn1xpk4BdNaSZHX3ZMoMbdwnmeAqhOHixIVesZGhe5zNUPKw1h05UGdlKPWWx1cBaUxassSUMhEkUbt9k%2Foo0IaI4QypmGSnrT4odFVpGvTcKqDXXd5q%2BUZl7Nn0AHB80AEU%2BNMDxqpG98Q1vfsXEEILQqgglNbMlPPail7ycrtF%2BtWrOCZK1MzARyJPJPJgDjQm%2BKRT1%2F5%2FRrY%2Bi748swGMnMjvMhvHbWZPqQLNuf55MfcszD2FudyN5VyvcLd6ev2BVZPvjyPVg86zfdDeXYLZ0AcO6M6z0JyEnBdA3wLQdw6XeHWhxTUEpnrL7XKkPQGdWe49sRHMS023d%2B8E3Bj4jn%2FgwU7h0cm2p0q9iTgv64HFeqBYv8GMEy4mTXhIAY5KucOoPuItaR7%2BlGxQvlYqGHEfcB7uoXl2CZqnoeeE3WMXL4gGQDO00NTX9X7Xd%2FK0k1tfhJG9dVfqPoyL9GkLykYW35rFLxdxY73ICbsoTsMBUIwsFCOF4udCBTxc2QZvXcpaVtv%2Fcbc1LINf3steypv6DuxG5HwvGIDC2KIwdpo5D%2BvjMLGRv2ihvE81CaoLzPYx6sjhR%2BEwgHAADqcWh9PeDboBc9ygf9wNehCCAQAErkUgcJ3OhrzaoCd0W2RYHOzQRydx3J%2B%2FstkOXbfN7UlV4BCeZ62nNuqgsw1q%2Fi6pXv5XpFr762jACPnb7oTml2AYuL7nwO7xfBgO4YUCOwwFYDX56iBzwyGTkBCmJ2OGER%2FPQz%2BwIxp5g0yOdqgIvBQrUmyOnujH9USjaJDJ0I4VAb%2FPE20Hj5QrSvKE4S3ORTNxzuUwjKv16JK%2B5F%2FG3WD7SVV8dwjm7ZgRCDouafPX23WY9JGyhxHtt3ZEP1%2BCXD%2FwnegAw2iI21DAjg%2BBsBu7rC4%2FjbHK9wDje4lVTr0hwujAjhABHSL6hSju9jfxUiwQUZX5Ro6x3L2XjFVeABdIlGPQ6FQwO1e%2Bz%2BeuXmTzHk%2BnThx1MY2%2BN6SuApHt%2F7NTVdr%2Fqx5v8Q8%3D
- XML file: `06-recording-result-and-notifying-citizen.drawio.xml`

## Notes

- Matches prototype: officer `resolve` moves `processing -> resolved` and notifies supervisors; supervisor `approve` moves `resolved -> completed` and notifies citizen with final result; supervisor `return` moves `resolved -> processing`, increments return count, and notifies officer. All transitions persist store/audit and emit `store-changed`.