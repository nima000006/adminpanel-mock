import { Buffer } from "node:buffer";
import {
  createHmac,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import process from "node:process";

import { Pool } from "pg";

const allowedDomains = new Set(["example.com", "example.net", "example.org"]);
const scryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const keySize = 32;
const blankSalt = Buffer.alloc(16);
let activeHashes = 0;
let pool;

export class DemoError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

export function demoSecret() {
  const secret = process.env.DEMO_AUTH_SECRET;
  if (process.env.VITE_USE_MOCK !== "true" || !secret || Buffer.byteLength(secret) < 32) {
    throw new DemoError("unavailable");
  }
  return secret;
}

export function parseAccount(input, signup) {
  if (!input || typeof input.email !== "string" || typeof input.password !== "string") {
    throw new DemoError("invalid");
  }
  const email = input.email.trim().toLowerCase();
  const match = /^[a-z0-9.!_+-]{1,64}@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/.exec(email);
  const password = input.password;
  if (
    !match ||
    email.length > 254 ||
    !password ||
    Buffer.byteLength(password) > 256 ||
    !(allowedDomains.has(match[1]) || match[1].endsWith(".test"))
  ) {
    throw new DemoError("invalid");
  }
  if (!signup) return { email, password };
  const displayName =
    typeof input.name === "string" ? input.name.trim().replace(/\s+/gu, " ") : "";
  if (displayName.length < 2 || displayName.length > 70 || [...password].length < 10) {
    throw new DemoError("invalid");
  }
  if (email === "admin.mock@example.com") throw new DemoError("duplicate");
  return { email, password, displayName };
}

async function derive(password, salt) {
  if (activeHashes >= 4) throw new DemoError("try_later");
  activeHashes += 1;
  try {
    return await new Promise((resolve, reject) => {
      scrypt(password, salt, keySize, scryptOptions, (error, key) =>
        error ? reject(new DemoError("unavailable")) : resolve(key)
      );
    });
  } finally {
    activeHashes -= 1;
  }
}

export async function makeHash(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt1:${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password, hash) {
  const match = /^scrypt1:([a-f0-9]{32}):([a-f0-9]{64})$/.exec(hash ?? "");
  const key = await derive(password, match ? Buffer.from(match[1], "hex") : blankSalt);
  return match !== null && timingSafeEqual(key, Buffer.from(match[2], "hex"));
}

export async function consumeAttempt(db, scope, fingerprint) {
  const result = await db.query(
    `INSERT INTO adminpanel_demo.auth_limits (scope, fingerprint)
      VALUES ($1, $2)
      ON CONFLICT (scope, fingerprint) DO UPDATE SET
        attempts = CASE WHEN auth_limits.window_started < now() - interval '15 minutes'
          THEN 1 ELSE least(auth_limits.attempts + 1, 1000000) END,
        window_started = CASE WHEN auth_limits.window_started < now() - interval '15 minutes'
          THEN now() ELSE auth_limits.window_started END
      RETURNING attempts`,
    [scope, fingerprint]
  );
  if (result.rows[0].attempts > (scope === "signup" ? 8 : 30))
    throw new DemoError("try_later");
}

export async function insertAccount(db, account) {
  const hash = await makeHash(account.password);
  const { rows } = await db.query(
    `INSERT INTO adminpanel_demo.accounts (id, email, display_name, password_hash)
      VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING
      RETURNING id, email, display_name AS name`,
    [randomUUID(), account.email, account.displayName, hash]
  );
  if (!rows[0]) throw new DemoError("duplicate");
  return rows[0];
}

export async function getAccount(db, account) {
  const { rows } = await db.query(
    `SELECT id, email, display_name AS name, password_hash
      FROM adminpanel_demo.accounts WHERE email = $1`,
    [account.email]
  );
  const row = rows[0];
  if (!(await verifyPassword(account.password, row?.password_hash)) || !row) {
    throw new DemoError("invalid");
  }
  return { id: row.id, email: row.email, name: row.name };
}

function getPool() {
  const configured = process.env.DEMO_DATABASE_URL?.trim();
  if (!configured) throw new DemoError("unavailable");
  const url = new URL(configured);
  if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname) {
    throw new DemoError("unavailable");
  }
  if (process.env.VERCEL === "1") {
    if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
      throw new DemoError("unavailable");
    url.searchParams.delete("uselibpqcompat");
    url.searchParams.set("sslmode", "verify-full");
  }
  if (!pool) {
    pool = new Pool({
      connectionString: url.toString(),
      max: 2,
      connectionTimeoutMillis: 3500,
      idleTimeoutMillis: 10000,
      query_timeout: 3500,
    });
    pool.on("error", () => {});
  }
  return pool;
}

export async function accessAccount(input, signup, headers, secret) {
  const account = parseAccount(input, signup);
  const db = getPool();
  const ip =
    process.env.VERCEL === "1"
      ? headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
      : "local";
  const fingerprint = createHmac("sha256", secret)
    .update(ip?.slice(0, 100) || "unknown")
    .digest("hex");
  await consumeAttempt(db, signup ? "signup" : "login", fingerprint);
  return signup ? insertAccount(db, account) : getAccount(db, account);
}
