
import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("cc_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("cc_token")
  );

  function saveSession(data) {
    localStorage.setItem("cc_token", data.token);
    localStorage.setItem("cc_user", JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
  }

  // LOGIN
  async function login(emailOrPhone, password, adminCode = "") {
    const res = await api.post("/auth/login", {
      emailOrPhone,
      password,
      adminCode,
    });

    saveSession(res.data);
    return res.data.user;
  }

  // SIGNUP
  async function signup(payload) {
    const res = await api.post("/auth/signup", {
      ...payload,
      adminCode: payload.adminCode || "",
    });

    saveSession(res.data);
    return res.data.user;
  }

  // UPDATE PROFILE
  async function updateProfile(formData) {
    const res = await api.patch("/profile", formData);

    const updatedUser = res.data.user;

    localStorage.setItem("cc_user", JSON.stringify(updatedUser));
    setUser(updatedUser);

    return updatedUser;
  }

  // LOGOUT
  function logout() {
    localStorage.removeItem("cc_token");
    localStorage.removeItem("cc_user");

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        signup,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return ctx;
}
