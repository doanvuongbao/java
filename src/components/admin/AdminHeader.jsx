"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/context/AuthContext";

export default function AdminHeader() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  // Lấy chữ cái đầu của tên để hiện trong avatar tròn
  const avatarLetter = user?.name?.charAt(0)?.toUpperCase() || "A";

  return (
    <header className="adm-header">
      <div className="adm-header-left">
        <Link href="/admin" className="adm-logo">
          <span className="adm-logo-icon">⚡</span>
          <span>
            Electro <strong>Admin</strong>
          </span>
        </Link>
      </div>
      <div className="adm-header-right">
        <div className="adm-header-search">
          <span>🔍</span>
          <input type="text" placeholder="Tìm kiếm..." />
        </div>
        <div className="adm-header-user">
          <div className="adm-avatar">{avatarLetter}</div>
          <div className="adm-user-info">
            <span className="adm-user-name">{user?.name || "Admin"}</span>
            <span className="adm-user-role">
              {user?.role === "admin" ? "Quản trị viên" : "Người dùng"}
            </span>
          </div>
        </div>
        <button className="adm-logout-btn" onClick={handleLogout}>
          <span>⏻</span> Đăng xuất
        </button>
      </div>
    </header>
  );
}
