import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router";
import { toast } from "react-toastify";

import { resetPanelDemo } from "@infra/mock/resolveMockResponse";
import { MOCK_ACCESS_TOKEN, MOCK_USER_INFO } from "@infra/mock/mockAuth";
import { LANDING_PAGE_ROUTE } from "@infra/router/routes/general";
import { SIGN_IN_FIRST_PAGE_ROUTE } from "@infra/router/routes/public";

import { LoginParams } from "./auth-provider.types";
import { setToken } from "./helper/authUtil";
import { requestDemoSession } from "./helper/demoSession";
import { sessionCleanup } from "./helper/sessionCleanup";
import { AuthContext } from "./helper/useAuth";
import { setLocalStorage } from "../UserTokenStorageManager/UserTokenStorageManager";

export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<typeof MOCK_USER_INFO | null>(null);
  const [loading, setLoading] = useState(true);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  const refreshDemoSession = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await requestDemoSession(undefined, signal);
      if (signal?.aborted) return false;
      if (!result.ok || !result.user || !result.expiresAt) {
        setUser(null);
        setExpiresAt(null);
        return false;
      }
      const account = result.user;
      const fields =
        account.id === "sample-admin-panel"
          ? MOCK_USER_INFO
          : {
              ...MOCK_USER_INFO,
              username: account.email,
              email: account.email,
              firstName: account.name,
              lastName: "",
              fatherName: "",
            };
      // The old RTK UI reads these display-only mock fields. Access comes from the signed cookie.
      setToken(MOCK_ACCESS_TOKEN);
      setLocalStorage("meta", JSON.stringify(fields));
      setUser(fields);
      setExpiresAt(result.expiresAt);
      return true;
    } catch {
      if (!signal?.aborted) {
        setUser(null);
        setExpiresAt(null);
      }
      return false;
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refreshDemoSession(controller.signal);
    function onReturn() {
      if (!document.hidden) void refreshDemoSession(controller.signal);
    }
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [refreshDemoSession]);

  useEffect(() => {
    if (!expiresAt) return;
    const timeout = window.setTimeout(
      () => {
        void refreshDemoSession();
      },
      Math.max(0, expiresAt - Date.now() + 100)
    );
    return () => window.clearTimeout(timeout);
  }, [expiresAt, refreshDemoSession]);

  const login = useCallback(
    ({ needNavigate }: LoginParams) => {
      if (user && needNavigate) navigate(LANDING_PAGE_ROUTE, { replace: true });
    },
    [navigate, user]
  );
  const logout = useCallback(() => {
    void (async () => {
      try {
        const response = await requestDemoSession({ action: "logout" });
        if (!response.ok) throw new Error("logout_failed");
        setUser(null);
        setExpiresAt(null);
        resetPanelDemo();
        await sessionCleanup();
        navigate(`${SIGN_IN_FIRST_PAGE_ROUTE}?reason=logout`, { replace: true });
      } catch {
        toast.error("خروج از حساب انجام نشد. دوباره تلاش کنید.", {
          toastId: "demo-logout-failure",
        });
      }
    })();
  }, [navigate]);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      refreshDemoSession,
      isAuthenticated: Boolean(user),
      isFetchingUser: loading,
    }),
    [user, loading, login, logout, refreshDemoSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
