import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { authService } from "@/features/auth/api/auth.service";
import type { AuthUser, VerifyOtpPayload } from "@/features/auth/auth.types";
import { setUnauthorizedHandler } from "@/lib/api/authInterceptor";
import { userStorage } from "@/lib/storage/asyncStorage";
import { tokenStorage } from "@/lib/storage/secureStore";
import { stopLocationTracking } from "@/features/driver/services/locationTask";

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (payload: VerifyOtpPayload) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<AuthUser>;
  switchRole: () => Promise<AuthUser>;
  updateUser: (authUser: AuthUser) => Promise<void>;
};

function normalizeAuthUser(authUser: AuthUser): AuthUser {
  return {
    ...authUser,
    contactPhone: authUser.contactPhone ?? null,
    showContactPhone: authUser.showContactPhone ?? false,
  };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });
    void restoreSession();
  }, []);

  async function restoreSession() {
    const [accessToken, storedUser] = await Promise.all([
      tokenStorage.getAccessToken(),
      userStorage.getUser(),
    ]);
    if (accessToken && storedUser) {
      setUser(normalizeAuthUser(storedUser));
    } else {
      await Promise.all([tokenStorage.clearTokens(), userStorage.clearUser()]);
    }
    setIsLoading(false);
  }

  async function updateUser(authUser: AuthUser) {
    const normalized = normalizeAuthUser(authUser);
    await userStorage.setUser(normalized);
    setUser(normalized);
  }

  async function signIn(payload: VerifyOtpPayload) {
    const {
      accessToken,
      refreshToken,
      user: authUser,
    } = await authService.verifyOtp(payload);
    const normalized = normalizeAuthUser(authUser);
    await Promise.all([
      tokenStorage.setTokens(accessToken, refreshToken),
      userStorage.setUser(normalized),
    ]);
    setUser(normalized);
    return normalized;
  }

  async function signOut() {
    await Promise.all([
      tokenStorage.clearTokens(),
      userStorage.clearUser(),
      stopLocationTracking(),
    ]);
    setUser(null);
  }

  async function refreshUser() {
    const { user: authUser } = await authService.getMe();
    const normalized = normalizeAuthUser(authUser);
    await userStorage.setUser(normalized);
    setUser(normalized);
    return normalized;
  }

  async function switchRole() {
    const {
      accessToken,
      refreshToken,
      user: authUser,
    } = await authService.switchRole();
    const normalized = normalizeAuthUser(authUser);
    await Promise.all([
      tokenStorage.setTokens(accessToken, refreshToken),
      userStorage.setUser(normalized),
    ]);
    setUser(normalized);
    return normalized;
  }

  return (
    <AuthContext.Provider
      value={useMemo(
        () => ({
          user,
          isAuthenticated: !!user,
          isLoading,
          signIn,
          signOut,
          refreshUser,
          switchRole,
          updateUser,
        }),
        [user, isLoading],
      )}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
