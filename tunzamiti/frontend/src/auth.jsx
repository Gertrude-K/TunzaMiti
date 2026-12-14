import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // If a saved token exists, find out who it belongs to.
  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me/")
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(path, body) {
    const data = await api(path, { method: "POST", body });
    setToken(data.token);
    setUser(data.user);
  }

  const login = (username, password) => authenticate("/auth/login/", { username, password });
  const register = (username, email, password) =>
    authenticate("/auth/register/", { username, email, password });

  async function logout() {
    try {
      await api("/auth/logout/", { method: "POST" });
    } catch {
      /* token already invalid: nothing more to do */
    }
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
