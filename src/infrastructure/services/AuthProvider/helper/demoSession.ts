export type DemoIdentity = { id: string; email: string; name: string };
export type DemoResult =
  | { ok: true; user?: DemoIdentity | null; expiresAt?: number | null }
  | { ok: false; code: "invalid" | "duplicate" | "try_later" | "unavailable" };

type DemoRequest =
  | { action: "signup"; name: string; email: string; password: string }
  | { action: "login"; email: string; password: string }
  | { action: "sample" | "logout" };

export async function requestDemoSession(
  data?: DemoRequest,
  signal?: AbortSignal
): Promise<DemoResult> {
  const response = await fetch("/api/demo-auth", {
    method: data ? "POST" : "GET",
    credentials: "same-origin",
    cache: "no-store",
    ...(data
      ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }
      : {}),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (response.ok && result?.ok === true) return result;
  const code = result?.code;
  return {
    ok: false,
    code:
      code === "invalid" || code === "duplicate" || code === "try_later"
        ? code
        : "unavailable",
  };
}
