import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api from "../api/axios.js";
import getApiErrorMessage from "../utils/getApiErrorMessage.js";

const TOKEN_KEY = "resumeBuilderToken";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState("");

  const clearSession = useCallback(() => {
    let storageError = false;
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      storageError = true;
    }
    setToken(null);
    setUser(null);
    return storageError;
  }, []);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    setAuthError("");

    try {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (!savedToken) {
        setToken(null);
        setUser(null);
        return;
      }

      setToken(savedToken);
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch (error) {
      const status = error.response?.status;
      if (status === 401 || status === 404) {
        const storageError = clearSession();
        if (storageError) {
          setAuthError("Unable to clear the saved session from browser storage.");
        }
      } else if (!error.response) {
        setAuthError(
          "Unable to access the API or browser storage. Check your connection and storage settings."
        );
      } else {
        setAuthError(getApiErrorMessage(error));
      }
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    setIsAuthenticating(true);
    setAuthError("");

    try {
      const { data } = await api.post("/auth/login", credentials);
      try {
        localStorage.setItem(TOKEN_KEY, data.token);
      } catch {
        throw new Error(
          "Sign-in succeeded, but the session could not be saved in browser storage."
        );
      }
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const register = useCallback(async (details) => {
    setIsAuthenticating(true);
    setAuthError("");

    try {
      const { data } = await api.post("/auth/register", details);
      try {
        localStorage.setItem(TOKEN_KEY, data.token);
      } catch {
        throw new Error(
          "Registration succeeded, but the session could not be saved in browser storage."
        );
      }
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const logout = useCallback(() => {
    const storageError = clearSession();
    setAuthError(
      storageError
        ? "Signed out, but the saved browser session could not be cleared."
        : ""
    );
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticating,
      authError,
      login,
      register,
      logout,
      refreshUser,
    }),
    [
      user,
      token,
      loading,
      isAuthenticating,
      authError,
      login,
      register,
      logout,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
