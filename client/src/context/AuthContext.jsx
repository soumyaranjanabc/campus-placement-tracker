import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("cpt_token"));
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem("cpt_token");
    if (!storedToken) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch (err) {
      localStorage.removeItem("cpt_token");
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  function persistSession(newToken, newUser) {
    localStorage.setItem("cpt_token", newToken);
    setToken(newToken);
    setUser(newUser);
  }

  async function register(payload) {
    const { data } = await api.post("/auth/register", payload);
    return data;
  }

  async function verifyOtp({ email, code, purpose = "REGISTER" }) {
    const { data } = await api.post("/auth/verify-otp", { email, code, purpose });
    persistSession(data.token, data.user);
    return data;
  }

  async function resendOtp({ email, purpose = "REGISTER" }) {
    const { data } = await api.post("/auth/resend-otp", { email, purpose });
    return data;
  }

  async function login({ email, password }) {
    const { data } = await api.post("/auth/login", { email, password });
    persistSession(data.token, data.user);
    return data;
  }

  function logout() {
    localStorage.removeItem("cpt_token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, loading, register, verifyOtp, resendOtp, login, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
