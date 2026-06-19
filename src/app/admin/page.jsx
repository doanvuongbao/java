const stats = [
  { label: "Tổng đơn hàng", value: "1,284", icon: "🛒", color: "#e74c3c" },
  { label: "Doanh thu", value: "$48,295", icon: "💰", color: "#27ae60" },
  { label: "Sản phẩm", value: "342", icon: "📦", color: "#2980b9" },
  { label: "Khách hàng", value: "5,610", icon: "👥", color: "#8e44ad" },
];

export default function AdminDashboard() {
  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <h1 className="adm-page-title">Dashboard</h1>
        <p className="adm-page-sub">Chào mừng trở lại, Admin 👋</p>
      </div>

      <div className="adm-stats-grid">
        {stats.map(s => (
          <div key={s.label} className="adm-stat-card">
            <div className="adm-stat-icon" style={{ background: s.color + "18", color: s.color }}>
              {s.icon}
            </div>
            <div>
              <p className="adm-stat-value">{s.value}</p>
              <p className="adm-stat-label">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="adm-cards-row">
        <div className="adm-card">
          <h3 className="adm-card-title">Đơn hàng gần đây</h3>
          <table className="adm-table">
            <thead>
              <tr>
                <th>#ID</th><th>Khách hàng</th><th>Sản phẩm</th><th>Tổng</th><th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {[
                { id:"#1041", name:"Nguyễn Văn A", product:"iPhone 15 Pro", total:"$980", status:"Hoàn thành", color:"#27ae60" },
                { id:"#1040", name:"Trần Thị B", product:"MacBook Pro", total:"$1,200", status:"Đang xử lý", color:"#f39c12" },
                { id:"#1039", name:"Lê Văn C", product:"Sony Headphones", total:"$250", status:"Chờ xác nhận", color:"#2980b9" },
                { id:"#1038", name:"Phạm Thị D", product:"Canon Camera", total:"$650", status:"Đã hủy", color:"#e74c3c" },
              ].map(r => (
                <tr key={r.id}>
                  <td className="adm-td-id">{r.id}</td>
                  <td>{r.name}</td>
                  <td>{r.product}</td>
                  <td><strong>{r.total}</strong></td>
                  <td><span className="adm-status" style={{ color: r.color, background: r.color+"18" }}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="adm-card adm-card-sm">
          <h3 className="adm-card-title">Sản phẩm bán chạy</h3>
          {[
            { name:"iPhone 15 Pro", sold:128, pct:85, color:"#e74c3c" },
            { name:"MacBook Pro", sold:94, pct:62, color:"#2980b9" },
            { name:"Sony Headphones", sold:76, pct:50, color:"#8e44ad" },
            { name:"Canon Camera", sold:51, pct:34, color:"#27ae60" },
          ].map(p => (
            <div key={p.name} className="adm-top-item">
              <div className="adm-top-item-info">
                <span>{p.name}</span>
                <span className="adm-top-sold">{p.sold} đã bán</span>
              </div>
              <div className="adm-progress-bar">
                <div className="adm-progress-fill" style={{ width: p.pct+"%", background: p.color }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
