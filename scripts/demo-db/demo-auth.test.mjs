import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import process from "node:process";
import { test } from "node:test";

import { Pool } from "pg";

import demoAuth from "../../api/demo-auth.js";
import { consumeAttempt } from "../../server/demo-auth/accounts.js";

const endpoint = "https://admin-demo.example.test/api/demo-auth";
const header = { "Content-Type": "application/json", Origin: new URL(endpoint).origin };
const sessionHeader = (cookie) => ({ Cookie: cookie });
const post = (body, extra = {}) =>
  demoAuth.fetch(
    new Request(endpoint, {
      method: "POST",
      headers: { ...header, ...extra },
      body: JSON.stringify(body),
    })
  );
const get = (cookie = "") =>
  demoAuth.fetch(new Request(endpoint, { headers: sessionHeader(cookie) }));
const getCookie = (response) => response.headers.get("set-cookie").split(";")[0];

process.env.VITE_USE_MOCK = "true";
process.env.DEMO_AUTH_SECRET = "local-testing-only-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";
delete process.env.DEMO_DATABASE_URL;
delete process.env.VERCEL;

test("sample session is signed, isolated, and expires on logout without using the DB", async () => {
  const anonymous = await (await get()).json();
  assert.equal(anonymous.user, null);
  const started = await post({ action: "sample" });
  assert.equal(started.status, 200);
  assert.match(
    started.headers.get("set-cookie"),
    /HttpOnly; SameSite=Lax; Path=\/; Max-Age=28800; Secure/
  );
  const cookie = getCookie(started);
  assert.match(cookie, /^adminpanel_demo_session=/);
  const status = await (await get(cookie)).json();
  assert.equal(status.user.id, "sample-admin-panel");
  assert.ok(status.expiresAt > Date.now());
  const tampered = cookie.replace(".", "A.");
  assert.equal((await (await get(tampered)).json()).user, null);
  const unrelatedName = cookie.replace(
    "adminpanel_demo_session=",
    "authjs.session-token="
  );
  assert.equal((await (await get(unrelatedName)).json()).user, null);
  const logout = await post({ action: "logout" });
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get("set-cookie"), /Max-Age=0/);
});

test("rejects foreign requests, actual email domains and missing database without contacting the gateway", async () => {
  assert.equal(
    (await post({ action: "sample" }, { Origin: "https://other.example.test" })).status,
    403
  );
  assert.equal(
    (
      await post({
        action: "signup",
        name: "Test User",
        email: "private@gmail.com",
        password: "LocalTestOnly!42",
      })
    ).status,
    401
  );
  assert.equal(
    (
      await post({
        action: "signup",
        name: "Test User",
        email: "reviewer@example.org",
        password: "short",
      })
    ).status,
    401
  );
  assert.equal(
    (
      await post({
        action: "signup",
        name: "Test User",
        email: "reviewer@example.org",
        password: "LocalTestOnly!42",
      })
    ).status,
    503
  );
  process.env.VITE_USE_MOCK = "false";
  try {
    assert.equal((await post({ action: "sample" })).status, 404);
  } finally {
    process.env.VITE_USE_MOCK = "true";
  }
});

test(
  "signup and sign-in use a disposable PostgreSQL schema with hashed passwords",
  { skip: process.env.ADMIN_TEST_LOOPBACK_DATABASE !== "1" },
  async () => {
    const url = "postgres://postgres@127.0.0.1:55438/postgres?sslmode=disable";
    const pool = new Pool({ connectionString: url, max: 1 });
    process.env.DEMO_DATABASE_URL = url;
    try {
      await pool.query(
        await readFile(new URL("./001-demo-auth.sql", import.meta.url), "utf8")
      );
      const account = {
        name: "Test User",
        email: "reviewer@example.org",
        password: "LocalTestOnly!42",
      };
      const signup = await post({ ...account, action: "signup" });
      assert.equal(signup.status, 201);
      assert.equal(signup.headers.get("set-cookie"), null);
      const reused = await post({
        ...account,
        email: "REVIEWER@EXAMPLE.ORG",
        action: "signup",
      });
      assert.equal(reused.status, 409);
      const wrong = await post({
        ...account,
        password: "NotTheirPassword!",
        action: "login",
      });
      assert.equal(wrong.status, 401);
      assert.equal(wrong.headers.get("set-cookie"), null);
      const login = await post({ ...account, action: "login" });
      assert.equal(login.status, 200);
      const session = await (await get(getCookie(login))).json();
      assert.equal(session.user.email, account.email);
      assert.equal(session.user.name, account.name);
      assert.match(session.user.id, /^[0-9a-f-]{36}$/);
      assert.deepEqual(Object.keys(session.user).sort(), ["email", "id", "name"]);
      const { rows } = await pool.query(
        "SELECT password_hash FROM adminpanel_demo.accounts WHERE email = $1",
        [account.email]
      );
      assert.match(rows[0].password_hash, /^scrypt1:[a-f0-9]{32}:[a-f0-9]{64}$/);
      for (let i = 0; i < 8; i++) await consumeAttempt(pool, "signup", "a".repeat(64));
      await assert.rejects(() => consumeAttempt(pool, "signup", "a".repeat(64)), {
        code: "try_later",
      });
    } finally {
      delete process.env.DEMO_DATABASE_URL;
      await pool.end();
    }
  }
);
