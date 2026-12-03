# Daneshjouyar Admin Panel demo

A portfolio demonstration of a university operations console, covering dormitory, food, wallet, ticketing and other staff workflows. The records and permissions are fictional; this is not a university administration system.

**Stack:** Vite 8, React 19, TypeScript, Redux Toolkit / RTK Query, Ant Design 6 and Tailwind 4.

## Try the demo

- Choose **ورود با حساب نمونه** (sign in with sample account) to explore without registering. The sample account still requires the demo authentication server and its secret, but no database.
- To test sign-up, use a fictional display name, an address such as `reviewer@example.com` and a made-up password of at least ten characters. The signup form also accepts `example.org`, `example.net` and `.test` addresses. Then sign in with those details.
- Sessions last eight hours and are stored in a signed HttpOnly cookie. No verification email or OTP is sent. Never use real personal information or a password you use elsewhere.

## Run locally

The repository requires **Node.js 24.1.0 or newer** (`engines.node: >=24.1.0`). Install dependencies with `npm ci`. Set `VITE_USE_MOCK=true` before starting or building; the app then uses synthetic fixtures instead of the live gateway.

```bash
npm ci
npm run local
```

The Vite-only server at [http://localhost:3002](http://localhost:3002) does not serve the authentication function. To exercise sign-in end to end, use a local Vercel development setup for this app. Configure a unique, server-only `DEMO_AUTH_SECRET`; for registration and password sign-in, provision a separate PostgreSQL database for this demo, run its migration, and set server-only `DEMO_DATABASE_URL`. See [isolated demo authentication setup](./scripts/demo-db/README.md) for details. Never reuse a real app database or the F-Student demo database.

## Checks and documentation

- `npm run build` type-checks and builds the app. Vercel gives the build a larger Node heap via its repo configuration.
- `npm run type-check` runs TypeScript; `npm run lint` runs ESLint.
- `node --test scripts/demo-db/demo-auth.test.mjs` runs the focused auth tests. Database-backed coverage needs a disposable test database as described in the auth setup.
- [Business overview](./docs/BUSINESS_OVERVIEW.md), [technical overview](./docs/TECHNICAL_OVERVIEW.md) and [fixture details](./docs/MOCK_MODE.md).
