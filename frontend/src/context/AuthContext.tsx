import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AuthUser } from "../types";
import { apiService, registerUnauthorizedHandler } from "../services/api";

export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  oauthConfigured: boolean;
  authError: string | null;
  signInWithGoogle: () => void;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  oauth_not_configured:
    "Google OAuth credentials are not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to backend/.env and restart the backend server.",
  access_denied: "Google sign-in was cancelled. Please try again to continue.",
  invalid_state: "Sign-in session expired or could not be verified. Please try again.",
  missing_id_token: "Google did not return an identity token. Please try again.",
  invalid_profile: "Could not read your Google account email. Please try another account.",
  oauth_failed: "Google sign-in failed. Please verify your OAuth configuration and try again.",
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [oauthConfigured, setOauthConfigured] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errorCode = params.get("authError");
    if (errorCode) {
      setAuthError(AUTH_ERROR_MESSAGES[errorCode] || "Authentication failed. Please try again.");
      params.delete("authError");
      const remaining = params.toString();
      const cleanUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ""}${window.location.hash}`;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, []);

  useEffect(() => {
    const unregister = registerUnauthorizedHandler(() => {
      setUser(null);
    });
    return unregister;
  }, []);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const res = await apiService.getCurrentUser();
        if (active && res.authenticated && res.user) {
          setUser(res.user);
        }
      } catch {
        if (active) {
          setUser(null);
          try {
            const status = await apiService.getAuthStatus();
            if (active) {
              setOauthConfigured(status.configured);
            }
          } catch {
            // Backend may still be starting; leave default
          }
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    checkSession();
    return () => {
      active = false;
    };
  }, []);

  const signInWithGoogle = useCallback(() => {
    setAuthError(null);
    window.location.assign("/api/auth/google");
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiService.logout();
    } catch {
      // Ignore network errors on logout and clear client state regardless
    } finally {
      setUser(null);
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        oauthConfigured,
        authError,
        signInWithGoogle,
        logout,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
