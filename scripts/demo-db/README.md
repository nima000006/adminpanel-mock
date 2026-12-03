# Isolated admin portfolio demo

The sign-in and signup form is for the portfolio demo only. It never uses the
university gateway and does not send email or OTP. The mock staff view has no
actual administrative privileges. Signup accepts reserved example domains
and .test addresses and does not create a session until the user signs in.

- Apply `001-demo-auth.sql` once to a **new Postgres database used only by this
  Admin Panel demo**. Never connect this demo to the existing Admin Panel
  database, the university gateway, or the F-Student demo database.
- Set `VITE_USE_MOCK=true` before building the Vercel deployment. Set
  `DEMO_DATABASE_URL` to the new database's pooled URL. Set the server-only
  `DEMO_AUTH_SECRET` to a unique random secret of at least 32 bytes. Neither
  server setting belongs in source control or has a `VITE_` prefix.
- The Vercel project uses `api/demo-auth.js`; the SPA rewrite must exclude
  `/api`. Vite's normal preview does not run Vercel functions by itself. Use
  a local Vercel setup or mock/loopback route handler for development.
- Test signup with `somebody@example.com` and a fictional password of at
  least ten characters, sign in, reload a protected page, then sign out.
  Use the sample button for exploration without signup. It still requires
  the server secret, but can work without a database connection.
- Sessions expire after eight hours. Passwords are individually salted and
  hashed using scrypt, not stored directly. Signup and sign-in attempts
  are limited in 15-minute windows per hashed address, with a bound on
  simultaneous hashing. Monitor public usage and periodically remove
  abandoned demo accounts and attempt windows.
