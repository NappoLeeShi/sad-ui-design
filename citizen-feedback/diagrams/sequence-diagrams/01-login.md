# 1. Login

Sequence diagram for the login flow in the current UI prototype.

## Mermaid

```mermaid
---
title: 1. Login
---
sequenceDiagram
  autonumber
  participant U as User
  participant L as Login UI
  participant A as Auth service
  participant S as Store and browser storage
  participant G as Proxy and app layout
  participant H as Desktop shell
  U->>L: Open /login?next=...
  L-->>U: LoginForm with active demo accounts
  U->>L: Choose account, enter DEMO_PASSWORD
  L->>A: signIn(username, password)
  A->>S: getStore() and check active user
  A->>S: Write sad_session cookie
  A->>S: Write sad:session:v1
  A-->>L: ok, user, session
  L->>G: replace(safeNextPath(role, next)), refresh()
  G->>G: Proxy reads cookie and checks role path
  G->>H: App layout passes session and user to SessionProvider
  H-->>U: Render StaffShell with role nav
```

## Draw.io

- Edit link: https://app.diagrams.net/?pv=0&grid=0#R7Ztdc9soFIZ%2FjWeSG40Qsixfyl9pZ9JtJt5MLztEOrY1wUIFbCf76xcQcqTgNNluVXemuknEESA4PC%2FigDzA0%2B3jFSfl5hPLgA4Cn2SklPkepowyLgZ4NggCspNM%2FRvg%2BcBPBnjKGZPHxPZxClSXzLMqt6%2BzBovXMyCTwS8Jh0K%2Bs4zMJYWq3J7QHdiaPJW%2BZuu8qG4J%2BUTtLQmPqu7JRm6pMiB1SWi%2BLtQ1hZW%2Bswcu85TQxJq3eZbpwpMVK%2BQy%2F0fXo9pl07ZiZNPGO%2BZBGE3QIgiV3bZOVQuPr3YUWT8avwPbguRPKostYP3gP7WThzyTm9pkbRvI1xtbKbY2Ysdrfay4diqeqgvr1Fd9fOf4904AdzwrNqTUl7stvc5XQPNCe60EnquHgvYKteabZ9vksMklLEuS6qIHRVx7cFLlVKKKcJvOOCv%2FJnwNuou%2ByUApKUV%2Bb5qhLRzSHRcK1VsQ1XBpK9tJ%2FegpKwpI68Il42rICiG5eoY2AhHyAEJzUMBhnq2hHuHBSA1k9G2nCZ%2FA8cbRNMDJc0LAtx0UKcxP5Aumzwma35M9y7Nb1bq8WLdq81s5VZf2kH0nA2e7InNyjGaNWxZ3nlqKkXaBdVGoSV3llDYIns8X4WKh80jOHqBxZzybxIvgO8w3tILCE1r5CZoI25qIXE2gU5oYjuKfIoprRxR2vvHvPvbS6KVxTmng0PfG%2BKzySBx5JDv1YKUK4Ps8hV4ivUTOKZFhiD08elMiKPB83J1Klo5KlpJx0BUXajD8e84OZqmllMI4Wfey6WVzVtmMgtgLxm%2FJJvCHHo67k82VI5sbzh6fjrIhZan%2BUvKkRrhXTK%2BYcypmPMJe9PaLJhp7UXeC%2BeAIZgbiQTItE7ExeXuV9Co5n0oQHiEvHL69Hht3uh7bijVypGI2Ez%2BXoGN7VQc1YT5eFGYjceZ5niOeBvIvdxPvmZRsq4dBqURRMrHpWdAiEc9c6lzCrGgqmqxejnjoFBRZwtUaUj%2BYsvShMi1yWjdPpezIxqfQGCZREM3fiQbWLST3QCckfVibhtRFCmamj8pRupffx0Q5k%2B14Wm82ViZZTxT15osLEwdK9B51q6pTSJiiyjPkqZGhZGraEI2ab7ShsQmrouqwPZOjcPyCsKrSZ96OrfsPCAYOgsFxP3vB%2BNZowgTTJDXdDfwMtsykU%2BX2qhM9ke8gMiPq9VdPpj%2BG57WL593vgmccd4AndvDEGs%2FphjEBzxCaF5qvPGfi19n80%2BevN8ly%2BeXz7azH80%2BdMFUE2QGRoUNkqIkUiqCPxcVOAC%2FIFiogSyLEgfHssoewUwhPTIvJOSAMx0MPRW0Io6gDCIcOhEMNoeq92dO7uDxuT6QbUIPaeHvvTh2n9jj%2BTBwTF8flOXAcIYVj3MIR%2B8MOcIwcHCON4xeuInTtG5J9FSBEznRYkzL2kLubyz2CfwqCYdgBgiMHwdELBAc4qSHEyR71AP6xAMa4AwBjB8BYA8geqqVg9drVV8eZsOfvV4XNJ2A8S5ByYn0YBkEHMI4dGMee6V1JSQoXgqzgL3iUN0RuLjijNlzRu4yXl9U1hxUHsbnoQ5dfHrpcnWWeVGFsO3wOI9QBmch30ES%2BZrM%2BVeVAMtFYJjbjGG2vcFVu1ZuSPZrvQvPFV8fWBdcmNQt%2FmN2r34Rd5MexF7bn1aHvN%2Bl9X5mgi1gdnTjlMcc8SevLAbNZBKK5QLDoV0sHX3%2F%2B7i%2Bre0os%2BzzrA%2FmOJ%2BcTgH84C%2BBBqGZn1IY16iKSR%2B55EDIHQrdqvAyGS0lWq2V1jl8fDdk5uSD7Hshft6r94NJ5lsOgUeR7YTvEivz%2FG%2BMrS%2BsXPlWh5x8J4fm%2F
- XML file: `01-login.drawio.xml`
- Source: generated via `drawio.create_diagram` (Mermaid, converted to editable draw.io XML on server) on 2026-12-02.

## Notes

- Aligned to current prototype: `LoginForm` + `signIn()` writes `sad_session` cookie and `sad:session:v1`, then `router.replace(safeNextPath(...))` + `router.refresh()`.
- Server-side guard is represented by proxy/app layout passing session into `SessionProvider`; final UI is unified `StaffShell`.