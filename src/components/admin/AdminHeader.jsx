import Link from "next/link";

export default function AdminHeader() {
  return (
    <header className="adm-header">
      <div className="adm-header-left">
        <Link href="/admin" className="adm-logo">
          <span className="adm-logo-icon">⚡</span>
          <span>Electro <strong>Admin</strong></span>
        </Link>
      </div>
      <div className="adm-header-right">
        <div className="adm-header-search">
          <span>🔍</span>
          <input type="text" placeholder="Tìm kiếm..." />
        </div>
        <div className="adm-header-user">
          <div className="adm-avatar">A</div>
          <div className="adm-user-info">
            <span className="adm-user-name">Admin</span>
            <span className="adm-user-role">Quản trị viên</span>
          </div>
        </div>
        <button className="adm-logout-btn">
          <span>⏻</span> Đăng xuất
        </button>
      </div>
    </header>
  );
}
