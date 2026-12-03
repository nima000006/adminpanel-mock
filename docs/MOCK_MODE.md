# Admin Panel demo mode

The portfolio build uses fictional records and does not send dashboard requests
to a university gateway. Keep `VITE_USE_MOCK=true` on this project. It is
not an administrative system and must not be used with real student data.

## Explore the demo

- Sign in with **ورود با حساب نمونه** to explore the mock staff dashboard without
  creating an account.
- To test sign-up, use a fictional email such as `reviewer@example.org` and a
  fresh test-only password. Then sign in with those details. No email, OTP, or
  recovery message is sent. Your session is valid only for this demo.
- Browse the modules from the sidebar: dropdowns, searches, lists, and actions
  use sample fixtures. Simulated actions do not change institutional records.
- To configure the separately hosted account database or test the auth routes
  locally, see [Isolated demo auth setup](../scripts/demo-db/README.md).

The web app needs access to its same-origin `/api/demo-auth` endpoint. Plain
Vite preview serves the static frontend only and does not run Vercel functions.

## Mock implementation

`customBaseQuery` routes business requests to fixtures in
`src/infrastructure/mock/`. The demo-specific option and record collections are
in `demoLookups.ts` and `demoRecords.ts`; the resolver also retains the generic
fixtures for other mock endpoints. Empty filtered results remain empty on
routes with typed fixtures. No gateway credentials should be configured for this
deployment.

The server-side Postgres database stores demo accounts and attempt windows only.
Panel records remain mocked. Do not copy a live gateway connection or real records
into this workspace.
