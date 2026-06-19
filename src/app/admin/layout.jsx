import AdminHeader from "@/components/admin/AdminHeader";
import Sidebar from "@/components/admin/Sidebar";
import Footer from "@/components/shop/Footer";

export default function AdminLayout({ children }) {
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
