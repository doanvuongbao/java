"use client";

import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

/**
 * AuthProvider — phải bọc ở src/app/layout.js (layout gốc) để toàn app
 * dùng được useAuth() ở bất kỳ component nào, kể cả Header.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Khi reload trang: kiểm tra token còn tồn tại trong localStorage hay không
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  // Gọi ngay sau khi authServices.login(data) thành công

  const loginSuccess = (token, userData) => {
    localStorage.setItem("token", token);
    // Đảm bảo userData là một object hợp lệ
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
  };
  // Đăng xuất: xoá token + reset trạng thái
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, loading, loginSuccess, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// const { user, isAuthenticated, logout } = useAuth();
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth phải được dùng bên trong <AuthProvider>");
  }
  return ctx;
}
