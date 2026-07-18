import Link from "next/link";
import { adminMenu } from "@/data/adminMenu";

const icons = {
  "Bảng điều khiển": "📊",
  "Quản lý thương hiệu": "🏷️",
  "Quản lý danh mục": "🗂️",
  "Quản lý sản phẩm": "📦",
  "Quản lý đơn hàng": "🛒",
};

export default function Sidebar() {
  return (
    <aside className="adm-sidebar">
      <nav className="adm-sidebar-nav">
        <p className="adm-sidebar-group-label">MENU CHÍNH</p>
        {adminMenu.map((item) => (
          <Link key={item.href} href={item.href} className="adm-sidebar-link">
            <span className="adm-sidebar-icon">{icons[item.label] || "•"}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="adm-sidebar-footer">
        <Link href="/" className="adm-sidebar-link" style={{ opacity: 0.6 }}>
          <span className="adm-sidebar-icon">🏪</span>
          <span>Xem cửa hàng</span>
        </Link>
      </div>
    </aside>
  );
}
