import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";
import process from "node:process";

import { accessAccount, DemoError, demoSecret } from "../server/demo-auth/accounts.js";

const cookieName = "adminpanel_demo_session";
const ttl = 8 * 60 * 60;
const sample = {
  id: "sample-admin-panel",
  email: "admin.mock@example.com",
  name: "کاربر نمونه",
};
const errorStatuses = { invalid: 401, duplicate: 409, try_later: 429, unavailable: 503 };

function reply(status, body, headers = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function signature(payload, secret) {
  return createHmac("sha256", secret).update(`adminpanel-demo/v1:${payload}`).digest();
}

function makeSession(user, secret) {
  const payload = Buffer.from(
    JSON.stringify({ user, exp: Math.floor(Date.now() / 1000) + ttl })
  ).toString("base64url");
  return `${payload}.${signature(payload, secret).toString("base64url")}`;
}

function readSession(request, secret) {
  const value = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  const match = /^([\w-]{8,1536})\.([\w-]{43})$/.exec(value ?? "");
  if (!match) return null;
  try {
    const expected = signature(match[1], secret);
    const received = Buffer.from(match[2], "base64url");
    if (received.length !== expected.length || !timingSafeEqual(received, expected))
      return null;
    const data = JSON.parse(Buffer.from(match[1], "base64url").toString("utf8"));
    return Number.isInteger(data.exp) && data.exp > Math.floor(Date.now() / 1000)
      ? { user: data.user, expiresAt: data.exp * 1000 }
      : null;
  } catch {
    return null;
  }
}

function sessionCookie(url, content, age = ttl) {
  const secure =
    url.protocol === "https:" || process.env.VERCEL === "1" ? "; Secure" : "";
  return `${cookieName}=${content}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${secure}`;
}

async function readJson(request) {
  if (!request.body || Number(request.headers.get("content-length")) > 8192) {
    throw new DemoError("invalid");
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel().catch(() => {});
        throw new DemoError("invalid");
      }
      body += decoder.decode(value, { stream: true });
    }
    const value = JSON.parse(body + decoder.decode());
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw new DemoError("invalid");
    return value;
  } catch {
    throw new DemoError("invalid");
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request) {
    if (process.env.VITE_USE_MOCK !== "true") return reply(404, { ok: false });
    if (request.method !== "GET" && request.method !== "POST") {
      return reply(405, { ok: false }, { Allow: "GET, POST" });
    }
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    if (
      (origin && origin !== url.origin) ||
      request.headers.get("sec-fetch-site") === "cross-site"
    ) {
      return reply(403, { ok: false });
    }
    try {
      const secret = demoSecret();
      if (request.method === "GET") {
        const session = readSession(request, secret);
        return reply(200, {
          ok: true,
          user: session?.user ?? null,
          expiresAt: session?.expiresAt ?? null,
        });
      }
      if (
        request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !==
        "application/json"
      ) {
        return reply(415, { ok: false, code: "invalid" });
      }
      const input = await readJson(request);
      if (input.action === "logout") {
        return reply(200, { ok: true }, { "Set-Cookie": sessionCookie(url, "", 0) });
      }
      if (input.action === "signup") {
        await accessAccount(input, true, request.headers, secret);
        return reply(201, { ok: true });
      }
      if (input.action !== "login" && input.action !== "sample")
        throw new DemoError("invalid");
      const user =
        input.action === "sample"
          ? sample
          : await accessAccount(input, false, request.headers, secret);
      return reply(
        200,
        { ok: true, user },
        { "Set-Cookie": sessionCookie(url, makeSession(user, secret)) }
      );
    } catch (error) {
      const code = error instanceof DemoError ? error.code : "unavailable";
      return reply(errorStatuses[code], { ok: false, code });
    }
  },
};
