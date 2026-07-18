"use client";

import { useEffect, useState, useCallback } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// Khớp chính xác với Order::statuses() trong app/Models/Order.php
// (chỉ có 4 trạng thái: pending, processing, completed, cancelled)
const STATUS_CONFIG = {
  pending: { label: "Chờ xác nhận", bg: "#FFF3CD", color: "#9A7B0A" },
  processing: { label: "Đang xử lý", bg: "#D6E4FF", color: "#2447BD" },
  completed: { label: "Hoàn thành", bg: "#D6F5DD", color: "#1E7E34" },
  cancelled: { label: "Đã huỷ", bg: "#FBD6D9", color: "#B02A2A" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {
    label: status,
    bg: "#eee",
    color: "#555",
  };
  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 12px",
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 700,
        backgroundColor: cfg.bg,
        color: cfg.color,
      }}
    >
      {cfg.label}
    </span>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    pageCount: 1,
  });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState(null);

  const getToken = () => localStorage.getItem("token");

  const fetchOrders = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError(null);
      try {
        const token = getToken();
        const params = new URLSearchParams({
          "pagination[page]": page,
          "pagination[pageSize]": pagination.pageSize,
          populate: "user",
        });

        const res = await fetch(
          `${API_BASE_URL}/ordersByPageSize?${params.toString()}`,
          {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!res.ok) throw new Error("Không tải được danh sách đơn hàng.");

        const data = await res.json();
        setOrders(data.data || []);
        setPagination(data.pagination || pagination);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [pagination.pageSize],
  );

  useEffect(() => {
    fetchOrders(1);
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/updateStatusOrder/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Cập nhật trạng thái thất bại.");

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatCurrency = (value) =>
    Number(value).toLocaleString("vi-VN") + " đ";
  const formatDate = (value) =>
    value
      ? new Date(value).toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : "—";

  const goToPage = (page) => {
    if (page < 1 || page > pagination.pageCount) return;
    fetchOrders(page);
  };

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h2 style={{ fontWeight: 700, fontSize: 20 }}>Quản lý đơn hàng</h2>
        <span style={{ fontSize: 13, color: "#777" }}>
          Tổng: <strong>{pagination.total}</strong> đơn hàng
        </span>
      </div>

      <div
        style={{
          backgroundColor: "#fff",
          borderRadius: 10,
          border: "1px solid #eee",
          overflow: "hidden",
        }}
      >
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
        >
          <thead>
            <tr style={{ backgroundColor: "#F8F9FA", textAlign: "left" }}>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Khách hàng</th>
              <th style={thStyle}>Tổng tiền</th>
              <th style={thStyle}>Trạng thái</th>
              <th style={thStyle}>Ngày tạo</th>
              <th style={thStyle}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ padding: 30, textAlign: "center", color: "#999" }}
                >
                  Đang tải...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ padding: 30, textAlign: "center", color: "#D10024" }}
                >
                  {error}
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ padding: 30, textAlign: "center", color: "#999" }}
                >
                  Chưa có đơn hàng nào.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} style={{ borderTop: "1px solid #f0f0f0" }}>
                  <td style={tdStyle}>#{order.id}</td>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: 600 }}>
                      {order.user?.name || "—"}
                    </div>
                    <div style={{ fontSize: 12, color: "#999" }}>
                      {order.user?.email || ""}
                    </div>
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 700, color: "#D10024" }}>
                    {formatCurrency(order.total)}
                  </td>
                  <td style={tdStyle}>
                    <StatusBadge status={order.status} />
                  </td>
                  <td style={tdStyle}>{formatDate(order.created_at)}</td>
                  <td style={tdStyle}>
                    <div
                      style={{ display: "flex", gap: 8, alignItems: "center" }}
                    >
                      <select
                        value={order.status}
                        disabled={
                          updatingId === order.id ||
                          order.status === "cancelled"
                        }
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        style={{
                          padding: "6px 10px",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                          fontSize: 13,
                          cursor:
                            order.status === "cancelled"
                              ? "not-allowed"
                              : "pointer",
                          backgroundColor: "#fff",
                        }}
                      >
                        {Object.keys(STATUS_CONFIG).map((key) => (
                          <option key={key} value={key}>
                            {STATUS_CONFIG[key].label}
                          </option>
                        ))}
                      </select>

                      <a
                        href={`/admin/orders/${order.id}`}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 6,
                          border: "1px solid #D10024",
                          color: "#D10024",
                          fontSize: 13,
                          fontWeight: 600,
                          textDecoration: "none",
                          whiteSpace: "nowrap",
                        }}
                      >
                        Xem chi tiết
                      </a>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PHÂN TRANG */}
      {!loading && pagination.pageCount > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 8,
            marginTop: 20,
          }}
        >
          <button
            onClick={() => goToPage(pagination.page - 1)}
            disabled={pagination.page <= 1}
            style={pageBtnStyle(pagination.page <= 1)}
          >
            ← Trước
          </button>

          {Array.from({ length: pagination.pageCount }, (_, i) => i + 1).map(
            (p) => (
              <button
                key={p}
                onClick={() => goToPage(p)}
                style={{
                  ...pageBtnStyle(false),
                  backgroundColor: p === pagination.page ? "#D10024" : "#fff",
                  color: p === pagination.page ? "#fff" : "#333",
                  borderColor: p === pagination.page ? "#D10024" : "#ddd",
                }}
              >
                {p}
              </button>
            ),
          )}

          <button
            onClick={() => goToPage(pagination.page + 1)}
            disabled={pagination.page >= pagination.pageCount}
            style={pageBtnStyle(pagination.page >= pagination.pageCount)}
          >
            Sau →
          </button>
        </div>
      )}
    </div>
  );
}

const thStyle = {
  padding: "14px 16px",
  fontSize: 12,
  fontWeight: 700,
  color: "#666",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
};

const tdStyle = {
  padding: "14px 16px",
  verticalAlign: "middle",
};

const pageBtnStyle = (disabled) => ({
  padding: "6px 12px",
  borderRadius: 6,
  border: "1px solid #ddd",
  backgroundColor: "#fff",
  cursor: disabled ? "not-allowed" : "pointer",
  opacity: disabled ? 0.5 : 1,
  fontSize: 13,
});
