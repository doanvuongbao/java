"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const STATUS_CONFIG = {
  pending: { label: "Chờ xác nhận", bg: "#FFF3CD", color: "#9A7B0A" },
  processing: { label: "Đang xử lý", bg: "#D6E4FF", color: "#2447BD" },
  shipping: { label: "Đang giao", bg: "#E0D6FF", color: "#5B2FBD" },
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

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getToken = () => localStorage.getItem("token");

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = getToken();
        const headers = {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        };

        const [orderRes, itemsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/orders/${id}`, { headers }),
          fetch(`${API_BASE_URL}/getByOrderId/${id}`, { headers }),
        ]);

        if (!orderRes.ok) throw new Error("Không tải được thông tin đơn hàng.");
        if (!itemsRes.ok) throw new Error("Không tải được sản phẩm trong đơn.");

        const orderData = await orderRes.json();
        const itemsData = await itemsRes.json();

        const orderInfo = orderData.data || orderData;

        // BE hiện chưa trả sẵn order.user (chưa with('user')).
        // Nên tự lấy thông tin user qua usersByPageSize rồi lọc theo user_id.
        if (orderInfo?.user_id && !orderInfo.user) {
          try {
            const userListRes = await fetch(
              `${API_BASE_URL}/usersByPageSize?pagination[page]=1&pagination[pageSize]=1000`,
              { headers },
            );
            if (userListRes.ok) {
              const userListData = await userListRes.json();
              const users =
                userListData.data || userListData.users || userListData || [];
              const matchedUser = (Array.isArray(users) ? users : []).find(
                (u) => String(u.id) === String(orderInfo.user_id),
              );
              if (matchedUser) {
                orderInfo.user = matchedUser;
              }
            }
          } catch (e) {
            // Không chặn hiển thị đơn hàng nếu lấy user lỗi
            console.error("Không lấy được thông tin khách hàng:", e);
          }
        }

        setOrder(orderInfo);
        setItems(itemsData.data || itemsData || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetail();
  }, [id]);

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("vi-VN") + " đ";
  const formatDate = (value) =>
    value
      ? new Date(value).toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : "—";

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#999" }}>
        Đang tải...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#D10024" }}>
        {error || "Không tìm thấy đơn hàng."}
      </div>
    );
  }

  // Ưu tiên lấy từ order.user (hồ sơ khách hàng), fallback field trực tiếp trên order nếu có
  const customerName = order.user?.name || order.name || "—";
  const customerPhone = order.user?.phone || order.phone || "—";
  const customerAddress = order.user?.address || order.address || "—";

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <button
        onClick={() => router.push("/admin/orders")}
        style={{
          background: "none",
          border: "none",
          color: "#777",
          fontSize: 14,
          cursor: "pointer",
          marginBottom: 12,
          padding: 0,
        }}
      >
        ← Quay lại
      </button>

      <h2 style={{ fontWeight: 700, fontSize: 20, marginBottom: 20 }}>
        Chi tiết đơn hàng #{order.id}
      </h2>

      {/* THÔNG TIN ĐƠN HÀNG */}
      <div
        style={{
          backgroundColor: "#fff",
          border: "1px solid #eee",
          borderRadius: 10,
          padding: 24,
          marginBottom: 20,
        }}
      >
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>
          Thông tin đơn hàng
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            rowGap: 18,
            columnGap: 20,
          }}
        >
          <div>
            <div style={labelStyle}>Khách hàng</div>
            <div style={valueStyle}>{customerName}</div>
          </div>
          <div>
            <div style={labelStyle}>Số điện thoại</div>
            <div style={valueStyle}>{customerPhone}</div>
          </div>

          <div>
            <div style={labelStyle}>Địa chỉ</div>
            <div style={valueStyle}>{customerAddress}</div>
          </div>
          <div>
            <div style={labelStyle}>Ngày đặt</div>
            <div style={valueStyle}>{formatDate(order.created_at)}</div>
          </div>

          <div>
            <div style={labelStyle}>Trạng thái</div>
            <div style={{ marginTop: 4 }}>
              <StatusBadge status={order.status} />
            </div>
          </div>
          <div>
            <div style={labelStyle}>Tổng tiền</div>
            <div style={{ ...valueStyle, color: "#D10024", fontWeight: 700 }}>
              {formatCurrency(order.total)}
            </div>
          </div>
        </div>
      </div>

      {/* SẢN PHẨM TRONG ĐƠN */}
      <div
        style={{
          backgroundColor: "#fff",
          border: "1px solid #eee",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        <h3 style={{ fontSize: 15, fontWeight: 700, padding: "20px 24px 0" }}>
          Sản phẩm trong đơn
        </h3>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: 14,
            marginTop: 16,
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#F8F9FA", textAlign: "left" }}>
              <th style={thStyle}>Sản phẩm</th>
              <th style={thStyle}>Đơn giá</th>
              <th style={thStyle}>Số lượng</th>
              <th style={thStyle}>Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{ padding: 24, textAlign: "center", color: "#999" }}
                >
                  Không có sản phẩm.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => {
                const productName =
                  item.product?.product_name || item.product_name || "Sản phẩm";
                const productImage = item.product?.image || item.image;
                const price = item.price ?? 0;
                const qty = item.qty ?? 0;
                const lineTotal =
                  item.total ?? price * qty - (item.discount || 0);

                return (
                  <tr
                    key={item.id || idx}
                    style={{ borderTop: "1px solid #f0f0f0" }}
                  >
                    <td
                      style={{
                        ...tdStyle,
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      {productImage ? (
                        <img
                          src={`${process.env.NEXT_PUBLIC_IMAGES_URL}${productImage}`}
                          alt={productName}
                          style={{
                            width: 36,
                            height: 36,
                            objectFit: "cover",
                            borderRadius: 6,
                            border: "1px solid #eee",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            backgroundColor: "#f0f0f0",
                            borderRadius: 6,
                          }}
                        />
                      )}
                      <span>{productName}</span>
                    </td>
                    <td style={tdStyle}>{formatCurrency(price)}</td>
                    <td style={tdStyle}>{qty}</td>
                    <td style={{ ...tdStyle, fontWeight: 700 }}>
                      {formatCurrency(lineTotal)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        <div style={{ height: 16 }} />
      </div>
    </div>
  );
}

const labelStyle = {
  fontSize: 12,
  color: "#999",
  marginBottom: 4,
};

const valueStyle = {
  fontSize: 14,
  fontWeight: 600,
  color: "#222",
};

const thStyle = {
  padding: "12px 24px",
  fontSize: 12,
  fontWeight: 700,
  color: "#666",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
};

const tdStyle = {
  padding: "12px 24px",
  verticalAlign: "middle",
};
