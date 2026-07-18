"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import AdminHeader from "@/components/admin/AdminHeader";
import Sidebar from "@/components/admin/Sidebar";
import Footer from "@/components/shop/Footer";
import { useAuth } from "@/components/context/AuthContext";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (loading) return; // đợi AuthContext load xong từ localStorage
    if (isLoginPage) return; // trang login admin thì không cần check

    if (!isAuthenticated) {
      router.replace("/admin/login");
      return;
    }

    if (user?.role !== "admin") {
      alert("Bạn không có quyền truy cập trang quản trị!");
      router.replace("/");
    }
  }, [loading, isAuthenticated, user, isLoginPage, pathname]);

  // Trang đăng nhập: không hiện Header/Sidebar admin
  if (isLoginPage) {
    return <div className="adm-root">{children}</div>;
  }

  // Đang kiểm tra quyền hoặc chưa đủ điều kiện -> chưa render nội dung admin
  if (loading || !isAuthenticated || user?.role !== "admin") {
    return (
      <div
        className="adm-root"
        style={{ padding: "40px", textAlign: "center" }}
      >
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  // Các trang admin khác: hiện đầy đủ Header/Sidebar/Footer
  return (
    <div className="adm-root">
      <AdminHeader />
      <div className="adm-body">
        <Sidebar />
        <main className="adm-main">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
